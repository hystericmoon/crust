// The end-to-end bench: the built admin (apps/admin/dist) with its real server functions, in front of a make-believe
// GitHub and Cloudflare Access held in memory. Saves are real commits in that memory; Publish renders the site for
// real when asked. Nothing reaches the live site, GitHub or the repository's own content/ folder.
// Usage in a script: const bench = await startBench({ content: "content" }); … await bench.close();
// By hand: npx tsx scripts/e2e/bench.ts   (prints the address)
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import type { Env } from "../../apps/admin/server/api";
import { LocalStore, memoryFolder } from "../../apps/admin/server/local-store";
import type { FileChange } from "../../apps/admin/server/store";

const run = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIST = join(ROOT, "apps/admin/dist");
const FUNCTIONS = join(ROOT, "apps/admin/functions");
const TEAM = "bench.cloudflareaccess.com";
const AUD = "bench";
const REPO = "bench/site";
export const OWNER = "owner@example.com";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".woff2": "font/woff2",
};

async function filesUnder(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const at = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await filesUnder(at)));
    else out.push(at);
  }
  return out;
}

export interface BenchOptions {
  /** A content/ folder to copy in (it is never written to). */
  content?: string;
  /** Render the site on Publish into this folder (slow: runs the real renderer and crust-publish). */
  publishTo?: string;
  /** How long a publish looks busy when it isn't rendered, in ms. */
  publishMs?: number;
  /** Client mode's settings (F141). */
  clientMode?: boolean;
}

export async function startBench(options: BenchOptions = {}) {
  const store = new LocalStore(memoryFolder());
  const source = resolve(ROOT, options.content ?? "content");
  const seed: FileChange[] = [];
  for (const file of await filesUnder(source)) {
    const bytes = await readFile(file);
    seed.push({ path: `content/${relative(source, file)}`, content: "", base64: bytes.toString("base64") });
  }
  await store.commitFiles(seed, "Start the test site");
  await store.markPublished();

  const log: { method: string; path: string; status: number }[] = [];
  const state = { email: OWNER as string | null, github: "ok" as "ok" | "down", failPublish: false };
  const commitUrl = (sha: string) => `https://github.com/${REPO}/commit/${sha}`;

  // --- Cloudflare Access: our own signing key ---
  const pair = (await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "bench" };
  const b64url = (b: string | Uint8Array) => Buffer.from(b).toString("base64url");
  const token = async (email: string) => {
    const now = Math.floor(Date.now() / 1000);
    const body = `${b64url(JSON.stringify({ alg: "RS256", kid: "bench" }))}.${b64url(JSON.stringify({ iss: `https://${TEAM}`, aud: [AUD], email, exp: now + 3600 }))}`;
    return `${body}.${b64url(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(body))))}`;
  };

  // --- GitHub ---
  interface Run { id: number; status: string; conclusion: string | null; created_at: string; html_url: string; head_sha: string }
  const runs: Run[] = [{ id: 1, status: "completed", conclusion: "success", created_at: new Date(Date.now() - 86_400_000).toISOString(), html_url: "https://github.com/bench/site/actions/runs/1", head_sha: (await store.head())! }];
  const publishes: { ok: boolean; error?: string }[] = [];
  const blobs = new Map<string, string>();
  const trees = new Map<string, FileChange[]>();
  let n = 1;
  const reply = (status: number, body: unknown = {}) => new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

  async function publish(r: Run) {
    try {
      if (options.publishTo) {
        const work = await mkdtemp(join(tmpdir(), "crust-bench-"));
        for (const [path] of await store.filesAt(r.head_sha, "content")) {
          const bytes = await store.readRaw(path);
          if (!bytes) continue;
          await mkdir(dirname(join(work, path)), { recursive: true });
          await writeFile(join(work, path), new Uint8Array(bytes));
        }
        const content = join(work, "content");
        const out = resolve(options.publishTo);
        await rm(out, { recursive: true, force: true });
        const opts = { cwd: ROOT, maxBuffer: 1 << 26 };
        await run("npx", ["tsx", "packages/render/src/cli.ts", content, out], opts);
        await run("cargo", ["run", "-q", "-p", "crust-publish", "--", out, "--base-url", "https://example.pages.dev", "--redirects", join(content, "redirects.json"), "--media", join(content, "media"), "--photo-cache", ".crust-cache/photos", "--fonts", "packages/blocks/fonts"], opts);
        await rm(work, { recursive: true, force: true });
      } else await new Promise((ok) => setTimeout(ok, options.publishMs ?? 1500));
      if (state.failPublish) throw new Error("the bench was told to fail");
      r.conclusion = "success";
      publishes.push({ ok: true });
    } catch (e) {
      r.conclusion = "failure";
      publishes.push({ ok: false, error: String((e as { stderr?: string }).stderr || e).slice(-2000) });
    }
    r.status = "completed";
  }

  async function github(url: URL, init: RequestInit, method: string): Promise<Response> {
    if (state.github === "down") return reply(502);
    const path = decodeURIComponent(url.pathname).replace(`/repos/${REPO}/`, "");
    const body = init.body ? (JSON.parse(String(init.body)) as Record<string, any>) : ({} as Record<string, any>);
    const q = url.searchParams;
    const at = (ref: string | null) => (ref && /^[0-9a-f]{40}$/.test(ref) ? ref : undefined);
    if (path.startsWith("contents/")) {
      const file = path.slice("contents/".length);
      if (method === "PUT") {
        const done = await store.commitFiles([{ path: file, content: "", base64: body.content }], body.message);
        return reply(200, { commit: { sha: done.commit, html_url: commitUrl(done.commit) } });
      }
      const ref = at(q.get("ref")) ?? (await store.head())!;
      const sha = (await store.filesAt(ref, "content")).get(file);
      if (sha) {
        const bytes = (await store.folder.read(`.crust/objects/${sha}`))!;
        const raw = new Headers(init.headers).get("Accept")?.includes("raw");
        return raw ? new Response(bytes as BodyInit) : reply(200, { sha, content: Buffer.from(bytes).toString("base64") });
      }
      const list = await store.listFolder(file);
      return list.length ? reply(200, list.map((f) => ({ ...f, type: "file" }))) : reply(404);
    }
    if (path === "commits") {
      const list = await store.recentCommits(q.get("path") ?? "", Number(q.get("per_page") ?? 30), at(q.get("sha")));
      return reply(200, list.map((c) => ({ sha: c.sha, parents: c.parent ? [{ sha: c.parent }] : [], commit: { message: c.message, committer: { date: c.date } } })));
    }
    if (path.startsWith("commits/")) {
      const { parent, files } = await store.commitChanges(path.slice(8));
      return reply(200, { parents: parent ? [{ sha: parent }] : [], files: files.map((f) => ({ filename: f.path, status: f.status })) });
    }
    if (path.startsWith("compare/")) {
      const files = await store.changedFiles(path.slice(8).split("...")[0]!);
      return reply(200, { files: files.map((f) => ({ filename: f.path, status: f.status })) });
    }
    if (path.startsWith("git/ref/heads/")) return reply(200, { object: { sha: await store.head() } });
    if (path === "git/blobs") {
      const sha = `b${n++}`;
      blobs.set(sha, body.content);
      return reply(201, { sha });
    }
    if (path === "git/trees") {
      const sha = `t${n++}`;
      trees.set(sha, (body.tree as { path: string; sha?: string | null; content?: string }[]).map((e) =>
        e.content !== undefined ? { path: e.path, content: e.content } : e.sha == null ? { path: e.path, content: null } : blobs.has(e.sha) ? { path: e.path, content: "", base64: blobs.get(e.sha)! } : { path: e.path, content: null, sha: e.sha }));
      return reply(201, { sha });
    }
    if (path.startsWith("git/trees/")) return reply(200, { tree: [...(await store.filesAt(path.slice(10), "content"))].map(([p, sha]) => ({ path: p, sha, type: "blob" })) });
    if (path === "git/commits") {
      const done = await store.commitFiles(trees.get(body.tree)!, body.message);
      return reply(201, { sha: done.commit, html_url: commitUrl(done.commit) });
    }
    if (path.startsWith("git/commits/")) return reply(200, { tree: { sha: path.slice(12) } });
    if (path.startsWith("git/refs/heads/")) return reply(200);
    if (path.endsWith("/dispatches")) {
      const r: Run = { id: runs.length + 1, status: "in_progress", conclusion: null, created_at: new Date().toISOString(), html_url: "https://github.com/bench/site/actions", head_sha: (await store.head())! };
      runs.unshift(r);
      void publish(r);
      return reply(204);
    }
    if (/^actions\/workflows\/.*\/runs$/.test(path)) return reply(200, { workflow_runs: runs.filter((r) => q.get("status") !== "success" || r.conclusion === "success").slice(0, Number(q.get("per_page") ?? 5)) });
    if (/^actions\/runs\/\d+\/jobs$/.test(path)) return reply(200, { jobs: [{ steps: [{ name: "Live at https://example.pages.dev", conclusion: "success" }] }] });
    log.push({ method, path: `UNKNOWN ${path}`, status: 501 });
    return reply(501);
  }

  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (url.hostname === TEAM) return reply(200, { keys: [jwk] });
    if (url.hostname === "api.github.com") return github(url, init, (init.method ?? "GET").toUpperCase());
    return realFetch(input, init);
  }) as typeof fetch;

  const env: Env = {
    ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, GITHUB_TOKEN: "bench", GITHUB_REPO: REPO, CONTENT_BRANCH: "main",
    ...(options.clientMode ? { OWNER_EMAIL: OWNER, PEOPLE_KEY: "a long password only for this bench 1234567890" } : {}),
  };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
    // Access guards every file, not only the API: a request without its cookie is sent to the sign-in page.
    if (url.pathname === "/") res.setHeader("Set-Cookie", "CF_Authorization=bench; Path=/; HttpOnly; SameSite=Lax");
    else if (!req.headers.cookie?.includes("CF_Authorization=")) {
      log.push({ method: "GET", path: `NO-COOKIE ${url.pathname}`, status: 302 });
      res.writeHead(302, { Location: `https://${TEAM}/cdn-cgi/access/login` });
      return void res.end();
    }
    const send = async (r: Response) => {
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
    };
    try {
      const api = /^\/api\/([a-z]+)$/.exec(url.pathname);
      const media = /^\/media\/([^/]+)$/.exec(url.pathname);
      if (api || media) {
        // Signed out: Access answers 401 to the app's own requests, and sends anything else (a photo) to its sign-in page.
        if (!state.email && req.headers["x-requested-with"]) return send(new Response(null, { status: 401 }));
        if (!state.email) return send(new Response(null, { status: 302, headers: { Location: `https://${TEAM}/cdn-cgi/access/login` } }));
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const headers = new Headers(req.headers as Record<string, string>);
        headers.set("Cf-Access-Jwt-Assertion", await token(state.email));
        const method = req.method ?? "GET";
        const request = new Request(url, { method, headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) });
        const mod = (await import(pathToFileURL(join(FUNCTIONS, media ? "media/[file].ts" : `api/${api![1]}.ts`)).href)) as Record<string, (c: unknown) => Promise<Response>>;
        const handler = mod[`onRequest${method[0]}${method.slice(1).toLowerCase()}`];
        const answer = handler ? await handler({ request, env, params: { file: media ? decodeURIComponent(media[1]!) : "" } }) : new Response(null, { status: 405 });
        log.push({ method, path: url.pathname + url.search, status: answer.status });
        return await send(answer);
      }
      let file = normalize(join(DIST, decodeURIComponent(url.pathname)));
      if (!file.startsWith(DIST)) throw new Error("outside");
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      // Cloudflare Pages lets any page load its files, which the sandboxed previews need for fonts.
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Access-Control-Allow-Origin": "*" });
      res.end(await readFile(file));
    } catch (e) {
      if (url.pathname.startsWith("/api/")) console.error(url.pathname, e);
      res.writeHead(url.pathname.startsWith("/api/") ? 500 : 404);
      res.end("Not found");
    }
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const { port } = server.address() as { port: number };
  return {
    url: `http://127.0.0.1:${port}`,
    store,
    /** Every request the admin made to its server, and any GitHub call the bench doesn't know (UNKNOWN). */
    log,
    /** Change while it runs: who is signed in (null = signed out), GitHub "down", the next publish failing. */
    state,
    publishes,
    readJson: async (path: string) => {
      const text = await store.readFile(path);
      return text === null ? null : JSON.parse(text);
    },
    messages: async () => (await store.recentCommits("content", 50)).map((c) => c.message),
    close: async () => {
      globalThis.fetch = realFetch;
      server.closeAllConnections();
      await new Promise((ok) => server.close(ok));
    },
  };
}

export type Bench = Awaited<ReturnType<typeof startBench>>;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log((await startBench()).url);
}

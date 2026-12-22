/*
 * A very small still-life renderer for the Portfolio template's packaging
 * pictures: rounded boxes, cylinders and turned shapes on a plain sweep,
 * one soft key light from the upper left, labels drawn on canvases and
 * wrapped on. Runs inside Chromium (see render.ts). Units are centimetres.
 */
/* global window, document */
(() => {
  const toLin = (v) => Math.pow(v / 255, 2.2);
  const LUT = new Float32Array(256).map((_, i) => toLin(i));
  const hex = (h) => [1, 3, 5].map((i) => toLin(parseInt(h.slice(i, i + 2), 16)));
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // A seeded random, so a picture renders the same every time.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /** A canvas texture. `draw(ctx, w, h)`; `grain` adds paper tooth. */
  function tex(w, h, draw, grain = 5) {
    const c = document.createElement("canvas");
    c.width = Math.round(w); c.height = Math.round(h);
    const x = c.getContext("2d", { willReadFrequently: true });
    draw(x, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height);
    if (grain) for (let i = 0; i < d.data.length; i += 4) {
      const n = (rnd() - 0.5) * grain;
      d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n;
    }
    return { w: c.width, h: c.height, data: d.data };
  }
  function sample(t, u, v, out) {
    const x = Math.min(t.w - 1.001, Math.max(0, u * t.w - 0.5)), y = Math.min(t.h - 1.001, Math.max(0, v * t.h - 0.5));
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
    const i = (yi * t.w + xi) * 4, j = i + t.w * 4, d = t.data;
    let a = 0;
    for (let k = 0; k < 4; k++) {
      const top = d[i + k] + (d[i + 4 + k] - d[i + k]) * fx, bot = d[j + k] + (d[j + 4 + k] - d[j + k]) * fx;
      const val = top + (bot - top) * fy;
      if (k < 3) out[k] = LUT[Math.max(0, Math.min(255, val | 0))]; else a = val / 255;
    }
    return a;
  }

  // ---- shapes -------------------------------------------------------------
  function place(o, def) {
    const [rx, ry, rz] = [(def.tilt || 0), (def.yaw || 0), (def.roll || 0)].map((d) => (d * Math.PI) / 180);
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    // R = Ry * Rx * Rz (rows).
    o.m = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
    o.p = def.at;
    o.mat = { color: "#cccccc", spec: 0.04, shine: 20, env: 0, metal: false, ...def };
    o.base = hex(o.mat.color);
    return o;
  }

  /** size [w, h, d]; faces: { front, back, left, right, top, bottom } textures. `at` is the centre. */
  function box(def) {
    const [w, h, d] = def.size, r = def.round ?? 0.08;
    const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    const faces = def.faces || {};
    return place({
      R: Math.hypot(w, h, d) / 2,
      sdf(x, y, z) {
        const qx = Math.abs(x) - hx, qy = Math.abs(y) - hy, qz = Math.abs(z) - hz;
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
      },
      uv(x, y, z, n) {
        const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
        if (az >= ax && az >= ay) return n[2] > 0 ? [faces.front, x / w + 0.5, 0.5 - y / h] : [faces.back, 0.5 - x / w, 0.5 - y / h];
        if (ax >= ay) return n[0] > 0 ? [faces.right, 0.5 - z / d, 0.5 - y / h] : [faces.left, z / d + 0.5, 0.5 - y / h];
        return n[1] > 0 ? [faces.top, x / w + 0.5, z / d + 0.5] : [faces.bottom, x / w + 0.5, 0.5 - z / d];
      },
    }, def);
  }

  /** radius r, height h; `side` wraps round (its middle faces front), `top` is the lid face. */
  function cyl(def) {
    const { r, h } = def, k = def.round ?? 0.15, hy = h / 2;
    return place({
      R: Math.hypot(r, hy),
      sdf(x, y, z) {
        const a = Math.hypot(x, z) - r + k, b = Math.abs(y) - hy + k;
        return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - k;
      },
      uv(x, y, z, n) {
        if (Math.abs(n[1]) > 0.8) return [def.top, x / (2 * r) + 0.5, z / (2 * r) + 0.5];
        return [def.side, Math.atan2(x, z) / (2 * Math.PI) + 0.5, 0.5 - y / h];
      },
    }, def);
  }

  /** A turned shape: `profile` is a closed outline of [radius, height] points. */
  function lathe(def) {
    const P = def.profile;
    const ys = P.map((p) => p[1]), rs = P.map((p) => p[0]);
    const lo = Math.min(...ys), hi = Math.max(...ys), rm = Math.max(...rs), k = def.round ?? 0.1;
    return place({
      R: Math.hypot(rm, Math.max(Math.abs(lo), Math.abs(hi))) + k,
      sdf(x, y, z) {
        const px = Math.hypot(x, z);
        let d = Infinity, s = 1;
        for (let i = 0, j = P.length - 1; i < P.length; j = i, i++) {
          const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = px - P[i][0], wy = y - P[i][1];
          const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
          d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
          const c1 = y >= P[i][1], c2 = y < P[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - k;
      },
      uv(x, y, z) { return [def.side, Math.atan2(x, z) / (2 * Math.PI) + 0.5, 1 - (y - lo) / (hi - lo)]; },
      tint: def.tint,
    }, def);
  }

  // ---- the render ---------------------------------------------------------
  function render(canvas, scene) {
    const W = canvas.width, H = canvas.height, objs = scene.objects;
    const L = norm(scene.light || [-0.55, 0.78, 0.42]);
    const AMB = scene.ambient ?? 0.52, KEY = scene.key ?? 0.66;
    const NORM = AMB + KEY * L[1];
    const bg = hex(scene.bg), wall = scene.wall ? { z: scene.wall.z, c: hex(scene.wall.color) } : null;
    const eye = scene.camera.pos, at = scene.camera.target;
    const fw = norm([at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]]);
    const rt = norm(cross(fw, scene.camera.up || [0, 1, 0]));
    const up = cross(rt, fw);
    const th = Math.tan(((scene.camera.fov || 24) * Math.PI) / 360);
    const loc = [0, 0, 0];
    const local = (o, x, y, z) => {
      const m = o.m, a = x - o.p[0], b = y - o.p[1], c = z - o.p[2];
      loc[0] = m[0] * a + m[3] * b + m[6] * c; loc[1] = m[1] * a + m[4] * b + m[7] * c; loc[2] = m[2] * a + m[5] * b + m[8] * c;
    };
    const dist = (o, x, y, z) => {
      const s = Math.hypot(x - o.p[0], y - o.p[1], z - o.p[2]) - o.R;
      // Far away, the bounding sphere is enough; near, shadows need the true distance.
      if (s > 9) return s;
      local(o, x, y, z);
      return o.sdf(loc[0], loc[1], loc[2]);
    };
    const scenedist = (list, x, y, z) => {
      let d = 1e9;
      for (let i = 0; i < list.length; i++) d = Math.min(d, dist(list[i], x, y, z));
      return d;
    };
    const near = (ox, oy, oz, dx, dy, dz, pad) => objs.filter((o) => {
      const a = o.p[0] - ox, b = o.p[1] - oy, c = o.p[2] - oz, t = Math.max(0, a * dx + b * dy + c * dz);
      return Math.hypot(a - dx * t, b - dy * t, c - dz * t) < o.R + pad;
    });
    const shadow = (x, y, z) => {
      const list = near(x, y, z, L[0], L[1], L[2], 4);
      if (!list.length) return 1;
      let res = 1, t = 0.06;
      for (let i = 0; i < 90 && t < 80; i++) {
        const d = scenedist(list, x + L[0] * t, y + L[1] * t, z + L[2] * t);
        res = Math.min(res, ((scene.softness ?? 7) * d) / t);
        if (res < 0.002) return 0;
        t += Math.max(0.05, Math.min(d, 2.5));
      }
      return res * res * (3 - 2 * res);
    };
    const occlusion = (x, y, z, n) => {
      const list = objs.filter((o) => Math.hypot(x - o.p[0], y - o.p[1], z - o.p[2]) < o.R + 4.5);
      let occ = 0, w = 1;
      for (const h of [0.15, 0.45, 1.0, 2.0, 3.4]) {
        const px = x + n[0] * h, py = y + n[1] * h, pz = z + n[2] * h;
        let d = scenedist(list, px, py, pz);
        d = Math.min(d, py, wall ? pz - wall.z : 1e9);
        occ += (w * Math.max(0, h - d)) / h;
        w *= 0.72;
      }
      return Math.max(0.25, 1 - 0.27 * occ);
    };
    // A studio: a large soft box on the left, a narrow strip on the right.
    const envAt = (r) => 0.22 + 0.2 * Math.max(0, r[1]) + 1.1 * smooth(0.55, 0.9, dot(r, [-0.62, 0.45, 0.64])) + 0.5 * smooth(0.93, 0.985, dot(r, [0.82, 0.25, 0.51]));

    const tc = [0, 0, 0];
    function shade(o, p, n, d) {
      let c = o.base, a = 0;
      local(o, p[0], p[1], p[2]);
      const lp = [loc[0], loc[1], loc[2]];
      const m = o.m;
      const ln = [m[0] * n[0] + m[3] * n[1] + m[6] * n[2], m[1] * n[0] + m[4] * n[1] + m[7] * n[2], m[2] * n[0] + m[5] * n[1] + m[8] * n[2]];
      const [t, u, v] = o.uv(lp[0], lp[1], lp[2], ln);
      let spec = o.mat.spec, env = o.mat.env, metal = o.mat.metal, shine = o.mat.shine;
      if (t) a = sample(t, u, v, tc);
      if (a > 0.01) {
        c = [o.base[0] + (tc[0] - o.base[0]) * a, o.base[1] + (tc[1] - o.base[1]) * a, o.base[2] + (tc[2] - o.base[2]) * a];
        if (metal && a > 0.9) { metal = false; spec = 0.05; env = 0; shine = 16; }
      }
      if (o.tint) c = o.tint(lp, ln, c);
      const ndl = dot(n, L), sh = ndl > 0 ? shadow(p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03) : 0;
      const ao = occlusion(p[0], p[1], p[2], n);
      const dif = (AMB * (0.82 + 0.18 * n[1]) * ao + KEY * Math.max(0, ndl) * sh + 0.1 * Math.max(0, n[0] * 0.7 + n[2] * 0.7) * ao) / NORM;
      const half = norm([L[0] - d[0], L[1] - d[1], L[2] - d[2]]);
      const s = spec * Math.pow(Math.max(0, dot(n, half)), shine) * sh;
      const nd = dot(n, d), r = [d[0] - 2 * nd * n[0], d[1] - 2 * nd * n[1], d[2] - 2 * nd * n[2]];
      const fres = 0.04 + 0.96 * Math.pow(1 - Math.min(1, -nd), 5);
      if (metal) { const e = envAt(r); return [0, 1, 2].map((i) => c[i] * (0.35 * dif + 0.85 * e * ao) + s); }
      const e = env ? env * envAt(r) * (0.35 + 3 * fres) * ao : 0;
      return [c[0] * dif + s + e * 0.35, c[1] * dif + s + e * 0.35, c[2] * dif + s + e * 0.35];
    }

    const fade = scene.fade ?? 0.1, fc = scene.focus || [at[0], at[2]];
    function sweep(base, p, n) {
      const sh = shadow(p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03), ao = occlusion(p[0], p[1], p[2], n);
      const ndl = Math.max(0, dot(n, L));
      const lit = (AMB * ao + KEY * ndl * sh + (n[2] ? 0.06 : 0)) / NORM;
      // Light falls off away from the subject, and pools a little to the upper left.
      const dx = p[0] - fc[0] + 6, dz = p[2] - fc[1] + 4;
      const pool = 1.035 - fade * smooth(8, 75, Math.hypot(dx, dz));
      // Shadows lean slightly towards the ground's own colour, so they never turn grey.
      return [0, 1, 2].map((i) => base[i] * pool * Math.pow(lit, 1.22 - base[i] * 0.22));
    }

    function trace(sx, sy) {
      const x = ((sx / W) * 2 - 1) * th * (W / H), y = (1 - (sy / H) * 2) * th;
      const d = norm([fw[0] + rt[0] * x + up[0] * y, fw[1] + rt[1] * x + up[1] * y, fw[2] + rt[2] * x + up[2] * y]);
      let tg = d[1] < -1e-4 ? -eye[1] / d[1] : 1e9, plane = 0;
      if (wall && d[2] < 0) { const tw = (wall.z - eye[2]) / d[2]; if (tw < tg) { tg = tw; plane = 1; } }
      const list = near(eye[0], eye[1], eye[2], d[0], d[1], d[2], 0.2);
      if (list.length) {
        let t = 1e9;
        for (const o of list) t = Math.min(t, Math.max(0, Math.hypot(o.p[0] - eye[0], o.p[1] - eye[1], o.p[2] - eye[2]) - o.R));
        let tmax = 0;
        for (const o of list) tmax = Math.max(tmax, Math.hypot(o.p[0] - eye[0], o.p[1] - eye[1], o.p[2] - eye[2]) + o.R);
        tmax = Math.min(tmax, tg);
        for (let i = 0; i < 220 && t < tmax; i++) {
          const px = eye[0] + d[0] * t, py = eye[1] + d[1] * t, pz = eye[2] + d[2] * t;
          let best = 1e9, obj = null;
          for (let k = 0; k < list.length; k++) { const v = dist(list[k], px, py, pz); if (v < best) { best = v; obj = list[k]; } }
          if (best < 0.0015 * Math.max(1, t / 40)) {
            const e = 0.004;
            const n = norm([
              dist(obj, px + e, py, pz) - dist(obj, px - e, py, pz),
              dist(obj, px, py + e, pz) - dist(obj, px, py - e, pz),
              dist(obj, px, py, pz + e) - dist(obj, px, py, pz - e),
            ]);
            return shade(obj, [px, py, pz], n, d);
          }
          t += best;
        }
      }
      if (tg >= 1e8) return bg;
      const p = [eye[0] + d[0] * tg, eye[1] + d[1] * tg, eye[2] + d[2] * tg];
      return plane ? sweep(wall.c, p, [0, 0, 1]) : sweep(bg, p, [0, 1, 0]);
    }

    const enc = (v) => Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2) * 255;
    const buf = new Float32Array(W * H * 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const c = trace(i + 0.5, j + 0.5), k = (j * W + i) * 3;
      buf[k] = enc(c[0]); buf[k + 1] = enc(c[1]); buf[k + 2] = enc(c[2]);
    }
    // Smooth the edges and the lettering: more samples where neighbours differ.
    const out = new Float32Array(buf);
    const off = [[0.17, 0.17], [0.83, 0.17], [0.5, 0.5], [0.17, 0.83], [0.83, 0.83], [0.5, 0.17], [0.17, 0.5], [0.83, 0.5], [0.5, 0.83]];
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = (j * W + i) * 3;
      let diff = 0;
      for (const n of [-3, 3, -W * 3, W * 3]) diff = Math.max(diff, Math.abs(buf[k] - buf[k + n]) + Math.abs(buf[k + 1] - buf[k + n + 1]) + Math.abs(buf[k + 2] - buf[k + n + 2]));
      if (diff < 18) continue;
      const sum = [0, 0, 0];
      for (const [a, b] of off) { const c = trace(i + a, j + b); for (let q = 0; q < 3; q++) sum[q] += enc(c[q]); }
      for (let q = 0; q < 3; q++) out[k + q] = sum[q] / off.length;
    }
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(W, H);
    for (let j = 0; j < W * H; j++) {
      const n = (rnd() - 0.5) * 1.6;
      img.data[j * 4] = out[j * 3] + n; img.data[j * 4 + 1] = out[j * 3 + 1] + n; img.data[j * 4 + 2] = out[j * 3 + 2] + n; img.data[j * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  window.studioHex = hex;
  window.studio = { tex, box, cyl, lathe, render, rnd, reseed: (s) => (seed = s) };
})();

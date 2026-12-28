// What the three public cRust sites (home, store, downloads) share: their addresses, the security headers
// Cloudflare Pages sends with every file (`_headers`), and the block that tells search engines whose site it is.
export const HOME_URL = "https://crust.hahostudio.id";
export const STORE_URL = "https://crust-store.hahostudio.id";
export const DOWNLOADS_URL = "https://crust-dl.hahostudio.id";

export const SECURITY_HEADERS = [
  "X-Content-Type-Options: nosniff",
  "X-Frame-Options: DENY",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()",
];

/** A `_headers` file: the security headers (and `extra`) for every address, then `rest` for particular folders. */
export const headersFile = (extra = [], rest = "") => `/*\n${[...SECURITY_HEADERS, ...extra].map((h) => `  ${h}\n`).join("")}${rest}`;

/**
 * Rules for every page (addresses that end in "/"), not for files. "no-transform" stops Cloudflare adding its visitor counter
 * (Web Analytics is on for the whole of hahostudio.id): cRust collects no visitor numbers. The rest is what Pages sends anyway.
 */
export const PAGES_AS_THEY_ARE = ["/", "/*/"].map((path) => `${path}\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n`).join("");

/** The WebSite block for a site's first page. */
export const websiteJsonLd = (name, address) =>
  `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: `${address}/`,
    publisher: { "@type": "Organization", name: "Haho Studio", url: "https://hahostudio.id/" },
  }).replace(/</g, "\\u003c")}</script>`;

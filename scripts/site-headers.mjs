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

/** The WebSite block for a site's first page. */
export const websiteJsonLd = (name, address) =>
  `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: `${address}/`,
    publisher: { "@type": "Organization", name: "Haho Studio", url: "https://hahostudio.id/" },
  }).replace(/</g, "\\u003c")}</script>`;

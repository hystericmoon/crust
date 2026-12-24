// Runs before the page shows: keep the look the visitor picked last, so pages don't flash.
(() => {
  let n = new URLSearchParams(location.search).get("look");
  try { n ??= localStorage.getItem("crust-look"); } catch { /* private window */ }
  if (/^[0-5]$/.test(n ?? "")) document.documentElement.dataset.look = n;
})();

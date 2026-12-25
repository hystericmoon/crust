import { makeWorld } from "./worlds.js";
import { followMotion } from "./motion.js";

const canvas = document.querySelector("#world");
const { world: kind, colours } = canvas.dataset;
const world = makeWorld(canvas, Number(kind ?? document.documentElement.dataset.look), colours?.split(","));
followMotion(world).begin();

// The background rests while the page covers it.
const sheet = document.querySelector(".sheet");
const onScroll = () => { if (!sheet) return; const s = sheet.getBoundingClientRect(); world.show(s.top > 0 || s.bottom < innerHeight); };
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Download page: the visitor's own kind of computer first.
const list = document.querySelector("[data-systems]");
if (list) {
  const agent = navigator.userAgent;
  const mine = /Mac/.test(agent) && !/iPhone|iPad/.test(agent) && navigator.maxTouchPoints < 2 ? "mac" : /Windows/.test(agent) ? "windows" : /Linux/.test(agent) && !/Android/.test(agent) ? "linux" : null;
  const card = mine && list.querySelector(`[data-system="${mine}"]`);
  if (card) { list.prepend(card); card.classList.add("mine"); card.querySelector(".for").textContent = "For this computer"; }
}

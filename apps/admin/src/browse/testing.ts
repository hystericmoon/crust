/** Shared by the tests of the Pages and Posts lists (F151): a row's button, its name, choosing it, and its More menu. */
import { act, screen } from "@testing-library/react";

export const pickButton = (id: string) => document.querySelector<HTMLElement>(`[data-pick="${id}"]`)!;
export const rowName = (el: Element) => el.querySelector("[data-pick] > span")!.textContent;
export const rowNames = (within: ParentNode = document) => Array.from(within.querySelectorAll("[data-item]")).map(rowName);
export const pick = (name: string) => {
  const row = Array.from(document.querySelectorAll("[data-item]")).find((el) => rowName(el) === name)!;
  act(() => row.querySelector<HTMLElement>("[data-pick]")!.click());
};
export const moreButton = (name: string) => screen.getByRole("button", { name: `More for ${name}` });
/** Chooses the page or post, opens its More menu, and gives the menu. */
export const openMore = (name: string) => {
  pick(name);
  act(() => moreButton(name).click());
  return screen.getByRole("dialog", { name });
};

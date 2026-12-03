/** F109: the box to put the keyboard on when the page drawing comes back after a block's settings (no imports, so the
 * keyboard module and the drawing can both use it without an import cycle). */
let returning: string | null = null;
export function returnToBox(id: string | null) {
  returning = id;
}
export function takeReturn(): string | null {
  return returning;
}
export function clearReturn() {
  returning = null;
}

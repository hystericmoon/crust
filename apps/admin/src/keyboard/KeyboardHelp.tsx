/** The keyboard shortcuts dialog: from Help in the left menu (F142), Help in Your site, and the "?" key. */
import { useEffect, useId, useRef } from "react";

/** The builder and the left menu each have the dialog; the one added last opens. */
const openers: (() => void)[] = [];
export const openKeyboardHelp = () => openers.at(-1)?.();

const shortcuts: [string, string][] = [
  ["Tab", "Move between blocks on the page"],
  ["Enter", "Select the block and edit it in the panel on the right; on a heading or text, type right on the page (Escape to finish)"],
  ["Alt + ↑ / ↓", "Move the block up or down"],
  ["Alt + ←", "Move the block out of its section or column"],
  ["Alt + →", "Move the block into the section or columns above it"],
  ["Alt + Shift + ← / →", "Move the block to the previous or next column"],
  ["Enter", "In the block list: add that block after the selected one (or at the end of the last section)"],
  ["Layouts", "Top-bar button: add a designed section or a whole page after the selected section (or at the end)"],
  ["Ctrl or ⌘ + Z", "Undo the last change, on the page or in Styles, Header and Footer (add Shift to redo)"],
  ["Escape", "Deselect"],
  ["?", "Show these shortcuts"],
];

export function KeyboardHelp() {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const open = () => ref.current?.showModal();
    openers.push(open);
    return () => void openers.splice(openers.indexOf(open), 1);
  }, []);
  return (
    <dialog ref={ref} className="kb-help" aria-labelledby={titleId}>
      <h2 id={titleId}>Keyboard shortcuts</h2>
      <p>On a Mac, Alt is the Option key. The same moves are buttons on the selected block.</p>
      <table>
        <tbody>
          {shortcuts.map(([keys, what]) => (
            <tr key={keys + what}>
              <th scope="row">
                <kbd>{keys}</kbd>
              </th>
              <td>{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <form method="dialog">
        <button className="kb-help-close" autoFocus>
          Close
        </button>
      </form>
    </dialog>
  );
}

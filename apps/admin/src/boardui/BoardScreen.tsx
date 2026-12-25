/**
 * F150: the box a BoardUI screen is drawn in. Its stylesheet is on the page only while the box is: Puck copies every
 * page style into the editor's canvas, and these would change the site there.
 */
import { useInsertionEffect, useState, type ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria";
import css from "./board.css?inline";
import { cx } from "./cx";
import { DirectionProvider } from "./direction";

let users = 0;
let sheet: HTMLStyleElement | null = null;

export function BoardScreen({ className, children }: { className?: string; children: ReactNode }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  useInsertionEffect(() => {
    if (!users++) {
      sheet = document.createElement("style");
      sheet.dataset.boardui = "";
      sheet.textContent = css;
      document.head.appendChild(sheet);
    }
    return () => {
      if (--users) return;
      sheet?.remove();
      sheet = null;
    };
  }, []);
  return (
    <DirectionProvider locale="en-GB">
      <UNSAFE_PortalProvider getContainer={() => box}>
        <div ref={setBox} className={cx("bui", className)}>
          {children}
        </div>
      </UNSAFE_PortalProvider>
    </DirectionProvider>
  );
}

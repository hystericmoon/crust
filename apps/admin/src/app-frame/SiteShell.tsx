/**
 * F100: the screen with the site menu beside it (a wide or folded menu; a bottom bar on phones).
 * F146: an editor fills the window; its Back leads to the menu's screens.
 */
import { useEffect, type ReactNode } from "react";
import { desktopContent } from "../desktop/content";
import { useMenuFolded } from "./menu-size";
import { isEditorHash, noteRoom } from "./came-from";
import { AllSitesNav, focusScreenHeading, navMode, SiteNav, takeFocusHeading, useHash } from "./SiteNav";

export function SiteShell({ children }: { children: ReactNode }) {
  const hash = useHash();
  const mode = navMode(hash, desktopContent() !== null);
  const folded = useMenuFolded();
  const alone = isEditorHash(hash);
  // While drawing, not after: the editor's Back is drawn in the same pass.
  noteRoom(hash);
  // After using the menu, focus goes to the new screen's heading (it may load a moment later).
  useEffect(() => {
    if (!takeFocusHeading()) return;
    let tries = 0;
    const id = window.setInterval(() => {
      if (focusScreenHeading() || ++tries > 20) window.clearInterval(id);
    }, 100);
    return () => window.clearInterval(id);
  }, [hash]);
  return (
    <div className={`sn-shell${alone ? " sn-shell-alone" : folded ? " sn-shell-folded" : ""}`}>
      {alone ? null : mode === "all" ? <AllSitesNav /> : <SiteNav />}
      <div className="sn-main">{children}</div>
    </div>
  );
}

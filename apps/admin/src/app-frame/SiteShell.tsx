/** F100: the screen with the site menu beside it (a wide or folded menu, the same on every screen; a bottom bar on phones). */
import { useEffect, type ReactNode } from "react";
import { desktopContent } from "../desktop/content";
import { useMenuFolded } from "./menu-size";
import { AllSitesNav, focusScreenHeading, navMode, SiteNav, takeFocusHeading, useHash } from "./SiteNav";

export function SiteShell({ children }: { children: ReactNode }) {
  const hash = useHash();
  const mode = navMode(hash, desktopContent() !== null);
  const folded = useMenuFolded();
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
    <div className={folded ? "sn-shell sn-shell-folded" : "sn-shell"}>
      {mode === "all" ? <AllSitesNav /> : <SiteNav />}
      <div className="sn-main">{children}</div>
    </div>
  );
}

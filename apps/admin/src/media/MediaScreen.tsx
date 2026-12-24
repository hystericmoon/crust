/** F100: Media from the site menu: all the site's photos on a screen of their own (F146: the only place for them). */
import { AppTopBar } from "../app-frame/AppTopBar";
import { MediaPanel } from "./MediaPanel";

export function MediaScreen() {
  return (
    <div className="st">
      <AppTopBar where={<h1 className="af-title">Photos</h1>} />
      <main className="pg" style={{ maxWidth: 720 }}>
        <MediaPanel />
      </main>
    </div>
  );
}

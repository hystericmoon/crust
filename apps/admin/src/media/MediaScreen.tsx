/** F100, F152: Photos from the site menu: all the site's photos, with the details of one beside them. */
import { useRef } from "react";
import { AppTopBar } from "../app-frame/AppTopBar";
import { FrameIcon } from "../app-frame/icons";
import { BoardScreen } from "../boardui/BoardScreen";
import { screenBox } from "../browse/parts";
import { MediaPanel, type AddPhotos } from "./MediaPanel";
import { useMedia } from "./store";

export function MediaScreen() {
  const add = useRef<AddPhotos>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const off = useMedia().status === "off";
  return (
    <div className="st">
      <AppTopBar
        where={
          <h1 ref={heading} tabIndex={-1} className="af-title">Photos</h1>
        }
        tools={
          <button type="button" className="st-button" disabled={off} onClick={() => add.current?.()}>
            <FrameIcon name="add" />
            Add photos
          </button>
        }
      />
      <main>
        <BoardScreen className={screenBox}>
          <MediaPanel addRef={add} headingRef={heading} />
        </BoardScreen>
      </main>
    </div>
  );
}

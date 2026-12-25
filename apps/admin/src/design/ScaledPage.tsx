/** A page exactly as the publish step renders it, in a sandboxed iframe scaled to the width of the box around it. No scripts run inside it. */
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

export const SCREENS = {
  desktop: { width: 1280, screen: 800 },
  tablet: { width: 768, screen: 1024 },
  mobile: { width: 375, screen: 812 },
} as const;
export type ScreenId = keyof typeof SCREENS;

/**
 * The frame is as tall as the page, so a section "as tall as the screen" would grow with it at every measure. In here
 * a screen has a fixed height.
 */
const screenHeights = (screen: number) =>
  `<style>${[["medium", 0.5], ["large", 0.75], ["full", 1]].map(([name, part]) => `.cr-height-${name}{min-height:${screen * (part as number)}px!important}`).join("")}</style>`;

export function ScaledPage({ html, size, title, onPick }: { html: string; size: ScreenId; title: string; onPick?: (el: Element) => void }) {
  const { width, screen } = SCREENS[size];
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(800);
  const doc = useMemo(() => html.replace("</head>", `${screenHeights(screen)}</head>`), [html, screen]);

  useEffect(() => {
    const box = stageRef.current?.parentElement;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry?.contentRect.width ?? 0));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const measure = () => {
    const d = frameRef.current?.contentDocument;
    // The body, not <html>: <html> is never shorter than the iframe itself.
    if (d?.body) setContentHeight(Math.max(200, Math.ceil(d.body.getBoundingClientRect().height)));
  };

  // Re-measure when the width changes: text reflows, so the height does too.
  useEffect(() => {
    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, [width, doc]);

  const scale = boxWidth > 0 ? Math.min(1, boxWidth / width) : 1;

  // The iframe ignores the pointer (no scripts run in it); map the click on
  // the stage back into the page's own coordinates instead.
  const pick = (e: MouseEvent<HTMLDivElement>) => {
    const d = frameRef.current?.contentDocument;
    if (!onPick || !d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const el = d.elementFromPoint((e.clientX - rect.left) / scale, (e.clientY - rect.top) / scale);
    if (el) onPick(el);
  };

  return (
    <div
      ref={stageRef}
      className={onPick ? "st-preview-stage is-pickable" : "st-preview-stage"}
      style={{ width: width * scale, height: contentHeight * scale }}
      onClick={pick}
      title={onPick ? "Click part of the page to find its settings" : undefined}
    >
      <iframe
        ref={frameRef}
        title={title}
        sandbox="allow-same-origin"
        tabIndex={-1}
        srcDoc={doc}
        onLoad={measure}
        style={{ width, height: contentHeight, transform: `scale(${scale})` }}
      />
    </div>
  );
}

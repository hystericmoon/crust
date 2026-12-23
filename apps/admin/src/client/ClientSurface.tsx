/**
 * F141 option A: the client types straight on their page. The page is drawn by the publish renderer in a frame of its
 * own; parts they may change have a dashed line, and pressing (or Tab, then Enter) any other part says who looks after it.
 */
import { isRichText, toRichText } from "@crust/blocks";
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import richCss from "../rich-text/rich-text.css?raw";
import { RichTextEditor } from "../rich-text/RichTextEditor";
import { drawPills, FIELD, LISTED, LOCKED, lockedText, nextPart, partName, PHOTO, PILL, RICH, showValue } from "./surface";
import surfaceCss from "./surface.css?raw";
import type { ClientField, ClientValue } from "./edits";

export interface SurfaceHandle {
  /** Puts the keyboard on the next part that can be changed; false when there is none. */
  next: () => boolean;
}

interface Props {
  html: string;
  title: string;
  fields: ClientField[];
  valueOf: (id: string) => ClientValue;
  onChange: (field: ClientField, value: ClientValue) => void;
  onPhoto: (field: ClientField, from: HTMLElement) => void;
  onList: (id: string) => void;
  onSay: (text: string) => void;
}

const isElement = (t: EventTarget | null): t is HTMLElement => !!t && typeof (t as Element).closest === "function";

/** The app's colours, for the lines and the small text bar drawn inside the page. */
function appColours(): string {
  const names = new Set(`${richCss}${surfaceCss}`.match(/--app-[a-z-]+/g) ?? []);
  const now = getComputedStyle(document.documentElement);
  return `:root{${[...names].map((n) => `${n}:${now.getPropertyValue(n).trim()}`).join(";")}}`;
}

export const ClientSurface = forwardRef<SurfaceHandle, Props>(function ClientSurface(props, ref) {
  const { html, title, fields } = props;
  const frame = useRef<HTMLIFrameElement>(null);
  // Pressing a button outside the frame makes the browser forget where the keyboard was in it.
  const last = useRef<Element | null>(null);
  const [doc, setDoc] = useState<Document | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const byId = useMemo(() => new Map(fields.map((f) => [f.id, f])), [fields]);
  const styled = useMemo(() => html.replace("</head>", () => `<style>${appColours()}\n${richCss}\n${surfaceCss}</style></head>`), [html]);

  useImperativeHandle(ref, () => ({
    next: () => {
      const el = doc ? nextPart(doc, last.current) : null;
      if (!el) return false;
      frame.current?.contentWindow?.focus();
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center" });
      return true;
    },
  }), [doc]);

  // The drawing's own words make room for the text editors, once.
  const slots = useMemo(() => {
    if (!doc) return [];
    return [...doc.querySelectorAll<HTMLElement>(`[${RICH}]`)].flatMap((el) => {
      const field = byId.get(el.getAttribute(RICH)!);
      if (!field) return [];
      el.replaceChildren();
      return [{ el, field }];
    });
  }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!doc) return;
    const fieldAt = (t: EventTarget | null, attr: string) => {
      const el = isElement(t) ? t.closest<HTMLElement>(`[${attr}]`) : null;
      const field = el ? latest.current.fields.find((f) => f.id === el.getAttribute(attr)) : undefined;
      return el && field ? { el, field } : null;
    };
    const press = (target: EventTarget | null, point?: { x: number; y: number }) => {
      if (!isElement(target) || target.closest(`[${FIELD}],[${RICH}]`)) return;
      // Words can lie over a photo: a press beside them is meant for the photo.
      const under = point ? doc.elementsFromPoint?.(point.x, point.y).find((el) => el.matches(`[${PHOTO}]`)) : undefined;
      const pill = target.closest(`[${PILL}]`)?.getAttribute(PILL);
      const photo = fieldAt(pill ? doc.querySelector(`[${PHOTO}="${CSS.escape(pill)}"]`) : target, PHOTO) ?? (target.closest(`[${LOCKED}]`) ? null : fieldAt(under ?? null, PHOTO));
      if (photo) return latest.current.onPhoto(photo.field, photo.el);
      const listed = target.closest(`[${LISTED}]`)?.getAttribute(LISTED);
      if (listed) return latest.current.onList(listed);
      latest.current.onSay(lockedText(target.closest(`[${LOCKED}]`)?.getAttribute(LOCKED) ?? "The layout here"));
    };
    const onClick = (e: MouseEvent) => {
      if (isElement(e.target) && e.target.closest(".rt")) return;
      e.preventDefault();
      press(e.target, { x: e.clientX, y: e.clientY });
    };
    const onKey = (e: KeyboardEvent) => {
      if (fieldAt(e.target, FIELD)) {
        // One line of words: Enter would split a heading in two.
        if (e.key === "Enter") e.preventDefault();
        if (e.key === "Escape") (e.target as HTMLElement).blur();
      } else if ((e.key === "Enter" || e.key === " ") && isElement(e.target) && e.target.matches(`[${PHOTO}],[${LISTED}],[${LOCKED}]`)) {
        e.preventDefault();
        press(e.target);
      }
    };
    const onInput = (e: Event) => {
      const at = fieldAt(e.target, FIELD);
      if (at) latest.current.onChange(at.field, (at.el.textContent ?? "").replace(/\s+/g, " ").trim());
    };
    const plain = (e: Event, text: string | undefined) => {
      if (!fieldAt(e.target, FIELD)) return;
      e.preventDefault();
      if (text) doc.execCommand("insertText", false, text.replace(/\s+/g, " "));
    };
    const onPaste = (e: ClipboardEvent) => plain(e, e.clipboardData?.getData("text/plain"));
    const onDrop = (e: DragEvent) => plain(e, undefined);
    const onBefore = (e: InputEvent) => {
      if (fieldAt(e.target, FIELD) && (e.inputType.startsWith("format") || e.inputType === "insertParagraph" || e.inputType === "insertLineBreak")) e.preventDefault();
    };
    const onFocus = (e: FocusEvent) => {
      last.current = e.target as Element;
      const at = fieldAt(e.target, FIELD) ?? fieldAt(e.target, RICH);
      if (at) latest.current.onSay(`You’re changing: ${partName(at.field)}.`);
    };
    const keepOpen = (e: Event) => {
      if ((e.target as HTMLDetailsElement).localName === "details") (e.target as HTMLDetailsElement).open = true;
    };
    const stop = (e: Event) => e.preventDefault();
    doc.addEventListener("click", onClick, true);
    doc.addEventListener("keydown", onKey, true);
    doc.addEventListener("input", onInput);
    doc.addEventListener("paste", onPaste, true);
    doc.addEventListener("drop", onDrop, true);
    doc.addEventListener("beforeinput", onBefore, true);
    doc.addEventListener("focusin", onFocus);
    doc.addEventListener("toggle", keepOpen, true);
    doc.addEventListener("submit", stop, true);
    return () => {
      doc.removeEventListener("click", onClick, true);
      doc.removeEventListener("keydown", onKey, true);
      doc.removeEventListener("input", onInput);
      doc.removeEventListener("paste", onPaste, true);
      doc.removeEventListener("drop", onDrop, true);
      doc.removeEventListener("beforeinput", onBefore, true);
      doc.removeEventListener("focusin", onFocus);
      doc.removeEventListener("toggle", keepOpen, true);
      doc.removeEventListener("submit", stop, true);
    };
  }, [doc]);

  // A small "Change photo" label on every photo: a line round a photo doesn't show on all of them, and one behind words is hard to press.
  useEffect(() => {
    if (!doc?.body) return;
    const draw = () => drawPills(doc);
    draw();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(draw);
    watch.observe(doc.body);
    return () => watch.disconnect();
  }, [doc]);

  // What was typed before, put back, or chosen in the list: shown where it belongs, without drawing the page again.
  useLayoutEffect(() => {
    if (!doc) return;
    for (const f of fields) {
      const value = props.valueOf(f.id);
      if (f.kind !== "rich" && f.kind !== "alt" && typeof value === "string") showValue(doc, f, value, f.altId ? String(props.valueOf(f.altId)) : undefined);
    }
  });

  return (
    <>
      {/* No sandbox: Safari then stops listening inside the frame. The page's own policy (surface.ts) keeps scripts from running. */}
      <iframe
        ref={frame}
        className="cm-frame"
        title={title}
        srcDoc={styled}
        onLoad={() => setDoc(frame.current?.contentDocument ?? null)}
      />
      {slots.map(({ el, field }) =>
        createPortal(
          <RichTextEditor
            floating
            links={false}
            label={partName(field)}
            value={props.valueOf(field.id)}
            onChange={(v) => props.onChange(field, isRichText(v) ? withoutNewLinks(v, field) : v)}
          />,
          el,
          field.id,
        ),
      )}
    </>
  );
});

/** Links pasted in with other words lose their address: where links go is the designer's (the server refuses them too). */
export function withoutNewLinks(value: ReturnType<typeof toRichText>, field: ClientField) {
  type Span = { text: string; href?: string };
  const spans = (v: ClientValue): Span[] => toRichText(v).blocks.flatMap((b) => (b.type === "p" ? b.children : b.items.flat()));
  const known = new Set(spans(field.value).flatMap((s) => (s.href ? [s.href] : [])));
  const clean = <T extends Span>(list: T[]) =>
    list.map((s) => {
      if (!s.href || known.has(s.href)) return s;
      const { href: _gone, ...rest } = s;
      return rest as T;
    });
  return { ...value, blocks: value.blocks.map((b) => (b.type === "p" ? { ...b, children: clean(b.children) } : { ...b, items: b.items.map(clean) })) };
}

/** F151: what the Pages and Posts screens are drawn with: rows on the left, the chosen one large on the right. */
import { RiArrowLeftLine, RiComputerLine, RiEditLine, RiMore2Fill, RiSmartphoneLine } from "@remixicon/react";
import { useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Button, ButtonLink } from "../boardui/button";
import { Chip, type ChipColor } from "../boardui/chip";
import { cx } from "../boardui/cx";
import { Dropdown, DropdownPopover, DropdownTrigger } from "../boardui/dropdown";
import { MENU_ITEM, MENU_ITEM_INTERACTIVE } from "../boardui/menu-styles";
import { SegmentedControl, SegmentedControlItem } from "../boardui/segmented-control";
import { ScaledPage, type ScreenId } from "../design/ScaledPage";
import type { Drawing } from "../thumbs/Thumb";
import type { Kind } from "./browse";

export const inner = "rounded-xl bg-background-inner-default shadow-card";
export const panel = "rounded-2xl bg-background-secondary-default p-2";
export const screenBox = "mx-auto flex w-full max-w-[1360px] flex-col gap-4 p-3 pb-10 sm:p-5 bg-background-full";
const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
export const link = cx("rounded underline underline-offset-4", focusRing);

/** How wide a form's fields get. */
export const field = "max-w-lg";
/** The fixed start of an address, inside its field. */
export const Before = ({ children }: { children: string }) => <span aria-hidden className="ps-2 text-body-regular text-text-secondary">{children}</span>;

export interface Tag {
  text: string;
  color: ChipColor;
}

export function Problem({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <div role="alert" className={cx(inner, "flex flex-wrap items-center justify-between gap-3 p-4 text-body-medium text-text-primary")}>
      <p className="min-w-0 flex-1 basis-60">{children}</p>
      {onRetry ? <Button variant="secondary" onClick={onRetry}>Try again</Button> : null}
    </div>
  );
}

/** What was just done. Always there, so screen readers hear it when it fills. */
export const Said = ({ children }: { children: string }) => (
  <p role="status" className={children ? cx(inner, "p-4 text-body-medium text-text-primary") : "pg-sr"}>{children}</p>
);

/** The two halves. Below 1024px only one of them is on the screen. */
export function Beside({ open, list, label, detail }: { open: boolean; label: string; list: ReactNode; detail: ReactNode }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div role="region" aria-label={label} className={cx(panel, "min-w-0 flex-col gap-3", open ? "hidden lg:flex" : "flex")}>{list}</div>
      <div className={cx("min-w-0 lg:sticky lg:top-4", !open && "max-lg:hidden")}>{detail}</div>
    </div>
  );
}

export function Row({ id, name, sub, tags, thumb, on, onPick, onOpen, trailing, item, drag }: {
  id: string;
  name: string;
  sub: ReactNode;
  tags: Tag[];
  thumb: ReactNode;
  on: boolean;
  onPick: () => void;
  /** A double click goes straight to the editor. */
  onOpen: () => void;
  trailing?: ReactNode;
  item?: HTMLAttributes<HTMLLIElement> & { over?: boolean };
  drag?: HTMLAttributes<HTMLDivElement>;
}) {
  const { over, ...li } = item ?? {};
  return (
    <li {...li} data-item={id} className={cx("rounded-xl", "hover:bg-background-secondary-hover", on && "lg:bg-background-inner-default lg:shadow-card", over && "ring-2 ring-border-focus-ring")}>
      <div {...drag} data-row className={cx("flex items-center gap-1 pe-1", drag?.draggable && "cursor-grab")} onDoubleClick={onOpen}>
        {/* The picture is for the mouse; the button beside it is the way in for everyone. */}
        <span className="w-20 shrink-0 cursor-pointer py-2 ps-2" onClick={onPick}>
          <span className="block overflow-hidden rounded-lg">{thumb}</span>
        </span>
        <button type="button" data-pick={id} aria-current={on || undefined} onClick={onPick} className={cx("flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5 rounded-lg px-2 py-2 text-start", focusRing)}>
          <span className="max-w-full text-body-medium text-text-primary wrap-anywhere">{name}</span>
          <span className="max-w-full text-body-2-medium text-text-secondary wrap-anywhere">{sub}</span>
          {tags.length ? (
            <span className="flex flex-wrap gap-1 pt-1">{tags.map((t) => <Chip key={t.text} data-tag color={t.color} variant="caption">{t.text}</Chip>)}</span>
          ) : null}
        </button>
        {trailing}
      </div>
    </li>
  );
}

const itemClass = cx(MENU_ITEM, MENU_ITEM_INTERACTIVE, "text-body-medium");
export const MenuLinkItem = ({ href, children }: { href: string; children: ReactNode }) => (
  <a data-press href={href} className={itemClass}>{children}</a>
);
export const MenuItem = ({ onSelect, busy, danger, children }: { onSelect: () => void; busy?: boolean; danger?: boolean; children: ReactNode }) => (
  <button type="button" aria-disabled={busy || undefined} onClick={onSelect} className={cx(itemClass, danger && "text-text-error-primary", busy && "opacity-60")}>{children}</button>
);

/** The chosen page or post: its name, what can be done with it, how it looks, and the facts. */
export function Detail({ id, kind, name, sub, editHref, drawing, facts, more, back, heading }: {
  id: string;
  kind: Kind;
  name: string;
  sub: ReactNode;
  editHref: string;
  drawing: Drawing;
  facts: [string, ReactNode][];
  /** The rows of the More menu; `run` closes it first. */
  more: (run: (what: () => void) => () => void) => ReactNode;
  /** Narrow screens: back to the list. */
  back: () => void;
  heading: Ref<HTMLHeadingElement>;
}) {
  const [size, setSize] = useState<ScreenId>(() => (typeof matchMedia === "function" && matchMedia("(max-width: 639px)").matches ? "mobile" : "desktop"));
  const [open, setOpen] = useState(false);
  const run = (what: () => void) => () => {
    setOpen(false);
    what();
  };
  return (
    <section aria-label={`Chosen ${kind}`} data-detail={id} className={cx(panel, "flex flex-col gap-2")}>
      <Button variant="ghost" leadingIcon={RiArrowLeftLine} className="self-start lg:hidden" onClick={back}>{`All ${kind}s`}</Button>
      <div className="flex flex-wrap items-center gap-2 p-2">
        <div className="me-auto min-w-0 basis-40 grow">
          <h2 ref={heading} tabIndex={-1} className={cx("rounded text-title-3-semibold text-text-primary wrap-anywhere", focusRing)}>{name}</h2>
          <p className="text-body-regular text-text-secondary wrap-anywhere">{sub}</p>
        </div>
        <SegmentedControl aria-label="Preview size" selectedKeys={[size]} onSelectionChange={(k) => setSize([...k][0] as ScreenId)}>
          <SegmentedControlItem id="desktop" aria-label="Desktop"><RiComputerLine className="size-5" aria-hidden /></SegmentedControlItem>
          <SegmentedControlItem id="mobile" aria-label="Phone"><RiSmartphoneLine className="size-5" aria-hidden /></SegmentedControlItem>
        </SegmentedControl>
        <Dropdown isOpen={open} onOpenChange={setOpen}>
          <DropdownTrigger data-more={id} aria-label={`More for ${name}`} className="inline-flex size-9 items-center justify-center rounded-2lg text-text-primary hover:bg-button-ghost-hover">
            <RiMore2Fill className="size-5" aria-hidden />
          </DropdownTrigger>
          <DropdownPopover aria-label={name} placement="bottom end">{more(run)}</DropdownPopover>
        </Dropdown>
        <ButtonLink data-press leadingIcon={RiEditLine} href={editHref} aria-label={`Edit ${kind}: ${name}`}>{`Edit ${kind}`}</ButtonLink>
      </div>
      {/* It scrolls and holds nothing to focus, so it takes the focus itself (WCAG 2.1.1). */}
      <div
        role="group"
        aria-label={`How ${name} looks`}
        tabIndex={0}
        className={cx("h-[clamp(320px,calc(100dvh-330px),860px)] overflow-auto rounded-xl bg-background-inner-default shadow-card", focusRing)}
      >
        <div className={cx("mx-auto h-full", size === "mobile" && "max-w-[375px]")}>
          {drawing.html ? (
            <ScaledPage key={id} html={drawing.html} size={size} title={`${name}, as visitors see it`} />
          ) : (
            <p className="flex h-full items-center justify-center p-6 text-center text-body-regular text-text-secondary">
              {drawing.failed ? `This ${kind} couldn’t be shown here. You can still edit it.` : `Drawing the ${kind}…`}
            </p>
          )}
        </div>
      </div>
      <dl className={cx(inner, "grid grid-cols-2 gap-4 p-4 xl:grid-cols-4")}>
        {facts.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-body-2-medium text-text-secondary">{k}</dt>
            <dd className="pt-1 text-body-medium text-text-primary">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

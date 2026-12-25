/** F152: the chosen photo: how it looks, what it shows, where it is used, what must stay in view, and Delete. */
import { formatBytes, mediaSrc, type MediaItem } from "@crust/blocks";
import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightSLine, RiDeleteBinLine } from "@remixicon/react";
import type { ReactNode, Ref } from "react";
import type { MediaUse } from "../api-client";
import { Button } from "../boardui/button";
import { cx } from "../boardui/cx";
import { Textarea } from "../boardui/textarea";
import { inner, panel } from "../browse/parts";
import { isLogo } from "./filters";
import { FocusPicker, type Focus } from "./FocusPicker";
import { isLogoShaped } from "./PhotoGrid";
import { whereHref } from "./where-used";

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
/** Logos are shown whole on a light ground, in the dark look too: most are dark and see-through around the letters. */
export const whole = (p: MediaItem) => isLogo(p) || isLogoShaped(p);
const ground = "bg-neutral-200";

const Title = ({ children }: { children: ReactNode }) => <h3 className="text-body-medium text-text-primary">{children}</h3>;
const Quiet = ({ children }: { children: ReactNode }) => <p className="text-body-regular text-text-secondary">{children}</p>;

export function PhotoDetail({ item, uses, alt, focus, changed, emptied, goesOn, said, error, heading, field, onAlt, onFocus, onSave, onDelete, onBack, onEscape }: {
  item: MediaItem;
  uses: MediaUse[];
  alt: string;
  focus: Focus;
  /** Something to save. */
  changed: boolean;
  /** Save was pressed with an emptied description. */
  emptied: boolean;
  /** Saving opens the next photo without a description. */
  goesOn: boolean;
  said: string;
  error: string;
  heading: Ref<HTMLHeadingElement>;
  field: Ref<HTMLTextAreaElement>;
  onAlt: (text: string) => void;
  onFocus: (f: Focus) => void;
  onSave: () => void;
  onDelete: () => void;
  onBack: () => void;
  onEscape: () => void;
}) {
  const logo = whole(item);
  return (
    <section
      aria-label="Photo details"
      data-detail={item.file}
      className={cx(panel, "flex flex-col gap-2")}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        onEscape();
      }}
    >
      <Button variant="ghost" leadingIcon={RiArrowLeftLine} className="self-start lg:hidden" onClick={onBack}>All photos</Button>
      <img data-large src={mediaSrc(item.file)} alt="" className={cx("max-h-72 w-full rounded-xl object-contain", logo ? cx(ground, "aspect-video p-10") : "bg-background-inner-default")} />
      <div className={cx(inner, "flex flex-col gap-5 p-4")}>
        <div>
          <h2 ref={heading} tabIndex={-1} className={cx("rounded text-headline-medium text-text-primary wrap-anywhere", focusRing)}>{item.file}</h2>
          <Quiet>{`${item.width} × ${item.height} px, ${formatBytes(item.bytes)}`}</Quiet>
        </div>
        <Textarea
          ref={field}
          label="Description"
          rows={3}
          maxLength={250}
          validationBehavior="aria"
          value={alt}
          isInvalid={emptied}
          hint={emptied ? "Write a few words about what the photo shows." : "Read aloud to people who can’t see the photo. One short sentence is enough."}
          onChange={onAlt}
        />
        <details className="group">
          <summary className={cx("flex min-h-9 cursor-pointer list-none items-center gap-1 rounded text-body-medium text-text-primary pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden", focusRing)}>
            <RiArrowRightSLine className="size-5 shrink-0 group-open:rotate-90" aria-hidden />
            Choose what stays in view
          </summary>
          <div className={cx("pt-2 [&_.mp-label]:hidden", logo && "[&_img]:bg-neutral-200!")}>
            <FocusPicker key={item.file} item={item} focus={focus} onChange={onFocus} />
          </div>
        </details>
        <div className="flex flex-col gap-2">
          <Button className="self-start" aria-disabled={!changed || undefined} onClick={() => changed && onSave()}>{goesOn ? "Save and next" : "Save"}</Button>
          {/* Always there, so screen readers hear it when it fills. */}
          <p role="status" className="text-body-medium text-text-primary empty:hidden">{said}</p>
          {error ? <p role="alert" className="text-body-medium text-text-error-primary">{error}</p> : null}
        </div>
        <div className="flex flex-col gap-1">
          <Title>Where it’s used</Title>
          {uses.length ? (
            <ul>
              {uses.map((u) => {
                const href = whereHref(u);
                return (
                  <li key={`${u.path} ${u.title}`} className="text-body-medium text-text-primary">
                    {href ? (
                      <a data-press href={href} className={cx("flex min-h-8 items-center justify-between gap-2 rounded underline underline-offset-4", focusRing)}>
                        <span className="min-w-0 wrap-anywhere">{u.title}</span>
                        <RiArrowRightLine className="size-4 shrink-0" aria-hidden />
                      </a>
                    ) : (
                      <span className="flex min-h-8 items-center wrap-anywhere">{u.title}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <Quiet>Not used yet. To put it on a page, select a photo there and press Choose photo.</Quiet>
          )}
        </div>
        {uses.length ? (
          <Quiet>{`You can delete this photo once it’s no longer used. Choose another one in the ${uses.length === 1 ? "place" : "places"} above first.`}</Quiet>
        ) : (
          <Button data-delete variant="secondary" leadingIcon={RiDeleteBinLine} className="self-start" onClick={onDelete}>Delete photo</Button>
        )}
      </div>
    </section>
  );
}

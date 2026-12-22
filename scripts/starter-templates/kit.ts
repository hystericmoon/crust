/**
 * F084: the block helpers the rebuilt starter templates are written with.
 * Every page gets its own `kit`, whose ids count up (`home-heading-3`), so a
 * rebuilt template file is byte-for-byte the same.
 *
 * Marks (F046): everything that describes the made-up business (words,
 * figures, names, prices, photos) is marked "to replace"; wording that
 * suits any business of the kind (button labels, "How we work") isn't.
 */
import { richParagraphs, type Page, type RichText } from "@crust/blocks";
import { allPhotos } from "./photo-sets";

export type Block = Page["puck"]["content"][number];
type Props = Record<string, unknown>;
type Align = "left" | "center" | "right";
type Level = "h1" | "h2" | "h3" | "h4";
type Step = "xs" | "sm" | "md" | "lg" | "xl";
type Style = "background" | "surface" | "primary" | "dark";

export const img = (file: string) => `/media/${file}`;
/** F106: photos that aren't in a starter template (the hosted showcase site's), so the helpers can describe them too. */
const extraPhotos: { file: string; alt: string }[] = [];
export function addPhotos(list: readonly { file: string; alt: string }[]): void {
  for (const p of list) if (!extraPhotos.some((x) => x.file === p.file)) extraPhotos.push({ file: p.file, alt: p.alt });
}
export function altOf(file: string): string {
  const p = allPhotos.find((x) => x.file === file) ?? extraPhotos.find((x) => x.file === file);
  if (!p) throw new Error(`No photo called ${file}`);
  return p.alt;
}

export interface SectionOptions {
  paddingY?: Step;
  height?: "auto" | "medium" | "large" | "full";
  valign?: "top" | "center" | "bottom";
  width?: "narrow" | "normal" | "wide" | "full" | "left" | "right";
  photo?: string;
  tint?: "light" | "medium" | "strong";
  focus?: { x: number; y: number };
  gradient?: { to: "background" | "surface" | "text" | "muted" | "primary" | "onPrimary"; direction: "down" | "diagonal" | "across" | "glow" };
  overlap?: "sm" | "md" | "lg";
  entrance?: "rise" | "zoom" | "slide" | "none";
  parallax?: boolean;
  anchor?: string;
}

export interface HeadingOptions {
  level?: Level;
  align?: Align;
  eyebrow?: string;
  display?: boolean;
  /** Mark the words "to replace" (default true). */
  mark?: boolean;
}

export interface ColumnOptions {
  gap?: Step;
  valign?: "top" | "middle" | "bottom";
  widths?: string;
  box?: { style: Style | "none"; padding: "sm" | "md" | "lg"; rounded: boolean };
  highlight?: { column: number; style: Style };
  dividers?: boolean;
  sticky?: number;
  phoneOrder?: "normal" | "reverse";
  rowGap?: Step;
}

export interface CardItem {
  title: string;
  text: string;
  photo?: string;
  link?: [string, string];
}

/** One rich-text paragraph with a link inside it: "words [label](href) more words". */
export function linked(before: string, label: string, href: string, after = ""): RichText {
  return { rich: 1, blocks: [{ type: "p", children: [...(before ? [{ text: before }] : []), { text: label, href }, ...(after ? [{ text: after }] : [])] }] } as RichText;
}

/** F130: hides a block on the named screen sizes. */
export const only = (b: Block, hideOn: ("phone" | "tablet" | "desktop")[]): Block => ({ ...b, props: { ...b.props, hideOn } }) as Block;

export function kit(prefix: string) {
  let n = 0;
  const id = (kind: string) => `${prefix}-${kind}-${++n}`;
  const block = (type: string, props: Props): Block => ({ type, props: { id: id(type.toLowerCase()), ...props } }) as Block;

  const section = (background: Style, content: Block[], o: SectionOptions = {}): Block =>
    block("Section", {
      background,
      paddingY: o.paddingY ?? "lg",
      height: o.height ?? "auto",
      valign: o.valign ?? "center",
      imageSrc: o.photo ? img(o.photo) : "",
      tint: o.tint ?? "medium",
      ...(o.width && o.width !== "normal" ? { width: o.width } : {}),
      ...(o.photo ? { bgKind: "photo", placeholder: ["imageSrc"] } : o.gradient ? { bgKind: "gradient", gradient: o.gradient } : {}),
      ...(o.focus ? { focus: o.focus } : {}),
      ...(o.overlap ? { overlap: o.overlap } : {}),
      ...(o.entrance ? { entrance: o.entrance } : {}),
      ...(o.parallax ? { parallax: true } : {}),
      ...(o.anchor ? { anchor: o.anchor } : {}),
      content,
    });

  const heading = (text: string, o: HeadingOptions = {}): Block => {
    const mark = o.mark ?? true;
    const marked = [...(mark ? ["text"] : []), ...(mark && o.eyebrow ? ["eyebrow"] : [])];
    return block("Heading", {
      text,
      level: o.level ?? "h2",
      align: o.align ?? "left",
      size: o.display ? "display" : "normal",
      eyebrow: o.eyebrow ?? "",
      ...(marked.length ? { placeholder: marked } : {}),
    });
  };
  const h1 = (text: string, o: Omit<HeadingOptions, "level"> = {}) => heading(text, { display: true, ...o, level: "h1" });

  /** Paragraphs of sample words, marked to replace. */
  const text = (paragraphs: string | string[] | RichText, o: { align?: Align; tone?: "default" | "muted" } = {}): Block =>
    block("Text", {
      text: typeof paragraphs === "string" ? richParagraphs(paragraphs) : Array.isArray(paragraphs) ? richParagraphs(...paragraphs) : paragraphs,
      align: o.align ?? "left",
      tone: o.tone ?? "muted",
      placeholder: ["text"],
    });
  /** A quiet link that says where it goes: not sample content (F052). */
  const link = (label: string, href: string, align: Align = "left"): Block =>
    block("Text", { text: { rich: 1, blocks: [{ type: "p", children: [{ text: label, href }] }] }, align, tone: "default" });
  const button = (label: string, href: string, variant: "primary" | "secondary" | "soft" | "arrow" = "primary", o: { align?: Align; icon?: string } = {}): Block =>
    block("Button", { label, href, variant, align: o.align ?? "left", ...(o.icon ? { icon: o.icon, iconAt: "after" } : {}) });
  const spacer = (size: Step = "sm"): Block => block("Spacer", { size });
  /** F123: `shape` frames the photo (cropped around its focal point from the photo set). */
  const image = (file: string, caption = "", shape?: "tall" | "portrait" | "square" | "wide", focus?: { x: number; y: number }): Block =>
    block("Image", { src: img(file), alt: altOf(file), caption, ...(shape ? { shape } : {}), ...(focus ? { focus } : {}), placeholder: ["src"] });
  const divider = (kind: "line" | "accent" | "label" | "dots" = "line", o: { label?: string; width?: "short" | "medium" | "full"; align?: Align; space?: Step } = {}): Block =>
    block("Divider", { kind, label: o.label ?? "", width: o.width ?? "full", space: o.space ?? "sm", align: o.align ?? "left" });
  const icon = (name: string, look: "plain" | "circle" | "square" = "circle", o: { size?: "sm" | "md" | "lg"; align?: Align } = {}): Block =>
    block("Icon", { icon: name, look, size: o.size ?? "md", colour: "primary", label: "", href: "", align: o.align ?? "left" });

  const columns = (cols: Block[][], o: ColumnOptions = {}): Block =>
    block("Columns", {
      count: String(cols.length),
      gap: o.gap ?? "lg",
      column1: cols[0] ?? [],
      column2: cols[1] ?? [],
      column3: cols[2] ?? [],
      column4: cols[3] ?? [],
      widths: { desktop: o.widths ?? "equal", tablet: cols.length === 2 ? (o.widths ?? "equal") : "wrap", phone: "stack" },
      ...(o.valign ? { valign: o.valign } : {}),
      ...(o.box ? { box: o.box } : {}),
      ...(o.highlight ? { highlight: o.highlight } : {}),
      ...(o.dividers ? { dividers: true } : {}),
      ...(o.sticky ? { sticky: o.sticky } : {}),
      ...(o.phoneOrder ? { phoneOrder: o.phoneOrder } : {}),
      ...(o.rowGap ? { rowGap: o.rowGap } : {}),
    });

  const cardItems = (items: CardItem[]) =>
    items.map((i) => ({
      title: i.title,
      text: i.text,
      imageSrc: i.photo ? img(i.photo) : "",
      imageAlt: i.photo ? altOf(i.photo) : "",
      linkLabel: i.link?.[0] ?? "",
      linkHref: i.link?.[1] ?? "",
    }));
  const grid = (items: CardItem[], o: { columns?: "2" | "3" | "4"; background?: Style; level?: Level } = {}): Block =>
    block("Grid", { columns: o.columns ?? "3", titleLevel: o.level ?? "h3", background: o.background ?? "surface", items: cardItems(items), placeholder: ["items"] });
  const cardSlider = (name: string, items: CardItem[], o: { visible?: "2" | "3" | "4"; background?: Style; level?: Level } = {}): Block =>
    block("CardSlider", { name, items: cardItems(items), visible: o.visible ?? "3", titleLevel: o.level ?? "h3", background: o.background ?? "surface", placeholder: ["items"] });
  const slideshow = (name: string, slides: { photo: string; title: string; text: string; link?: [string, string] }[], o: { ratio?: "16:9" | "3:2" | "4:3" | "21:9"; level?: Level } = {}): Block =>
    block("Slideshow", {
      name,
      ratio: o.ratio ?? "16:9",
      autoplay: "no",
      speed: "8",
      titleLevel: o.level ?? "h3",
      slides: slides.map((s) => ({ imageSrc: img(s.photo), imageAlt: altOf(s.photo), title: s.title, text: s.text, linkLabel: s.link?.[0] ?? "", linkHref: s.link?.[1] ?? "" })),
      placeholder: ["slides"],
    });
  const gallery = (files: { file: string; caption?: string }[], o: { columns?: "2" | "3" | "4"; shape?: "square" | "wide" | "original"; lightbox?: boolean } = {}): Block =>
    block("Gallery", {
      columns: o.columns ?? "3",
      shape: o.shape ?? "wide",
      ...(o.lightbox ? { lightbox: "yes" } : {}),
      images: files.map((f) => ({ src: img(f.file), alt: altOf(f.file), caption: f.caption ?? "" })),
      placeholder: ["images"],
    });
  const overlay = (file: string, title: string, body: string, o: { link?: [string, string]; height?: "medium" | "large"; style?: Style; position?: string; level?: Level } = {}): Block =>
    block("ImageOverlay", {
      imageSrc: img(file),
      imageAlt: altOf(file),
      title,
      titleLevel: o.level ?? "h3",
      text: body,
      linkLabel: o.link?.[0] ?? "",
      linkHref: o.link?.[1] ?? "",
      background: o.style ?? "dark",
      tint: "medium",
      position: o.position ?? "bottom-left",
      height: o.height ?? "medium",
      placeholder: ["imageSrc", "title", "text"],
    });
  const quote = (words: string, name: string, role: string, o: { align?: Align; size?: "normal" | "large" } = {}): Block =>
    block("Quote", { text: words, name, role, imageSrc: "", align: o.align ?? "left", size: o.size ?? "large", placeholder: ["text", "name", "role"] });
  const stats = (items: [string, string, string?][], o: { look?: "plain" | "lines" | "boxes"; size?: "md" | "lg"; colour?: "text" | "primary"; align?: Align } = {}): Block =>
    block("Stats", {
      look: o.look ?? "lines",
      size: o.size ?? "lg",
      colour: o.colour ?? "text",
      align: o.align ?? "left",
      items: items.map(([value, label, detail]) => ({ value, label, detail: detail ?? "" })),
      placeholder: ["items"],
    });
  const iconList = (items: (string | [string, string])[], iconName = "check"): Block =>
    block("IconList", {
      icon: iconName,
      iconColor: "primary",
      items: items.map((i) => (typeof i === "string" ? { text: i } : { text: i[0], icon: i[1] })),
      placeholder: ["items"],
    });
  const steps = (items: string[], numberStyle: "circle" | "large" | "plain" = "large"): Block =>
    block("IconList", { icon: "numbers", numberStyle, iconColor: "primary", items: items.map((t) => ({ text: t })), placeholder: ["items"] });
  const accordion = (items: [string, string][]): Block =>
    block("Accordion", { firstOpen: "yes", oneAtATime: "no", items: items.map(([question, answer]) => ({ question, answer })), placeholder: ["items"] });
  const tabs = (items: [string, string][], look: "underline" | "pills" | "side" = "underline", level: Level = "h3"): Block =>
    block("Tabs", { tabs: items.map(([label, t]) => ({ label, text: t })), look, titleLevel: level, placeholder: ["tabs"] });
  const table = (caption: string, rows: string[][], o: { headers?: "top" | "both" | "none"; look?: "lines" | "stripes" } = {}): Block =>
    block("Table", { caption, rows, headers: o.headers ?? "top", look: o.look ?? "lines", placeholder: ["caption", "rows"] });
  const pricing = (
    plans: { name: string; price: string; period: string; description: string; features: string[]; button: [string, string] }[],
    o: { highlight?: "none" | "1" | "2" | "3" | "4"; badge?: string; planStyle?: Style; highlightStyle?: Style; level?: Level } = {},
  ): Block =>
    block("Pricing", {
      plans: plans.map((p) => ({ name: p.name, price: p.price, period: p.period, description: p.description, features: p.features.join("\n"), buttonLabel: p.button[0], buttonHref: p.button[1] })),
      highlight: o.highlight ?? "none",
      badge: o.badge ?? "",
      planStyle: o.planStyle ?? "surface",
      highlightStyle: o.highlightStyle ?? "primary",
      titleLevel: o.level ?? "h3",
      placeholder: ["plans"],
    });
  const logos = (items: { file: string; alt: string; width: number; height: number }[], o: { moving?: boolean } = {}): Block =>
    block("LogoRow", {
      logoSize: "medium",
      grayscale: "yes",
      align: "center",
      ...(o.moving ? { moving: "yes" } : {}),
      logos: items.map((l) => ({ src: img(l.file), alt: l.alt, href: "" })),
      placeholder: ["logos"],
    });
  const form = (message: string, submit: string, success: string): Block =>
    block("ContactForm", { nameLabel: "Your name", emailLabel: "Email", messageLabel: message, fields: [], submitLabel: submit, successMessage: success });
  const linkedSection = (section: string): Block => block("LinkedSection", { section });
  const raw = block;

  /**
   * F123, Direction B "Framed": the opening. A big headline, one line and two
   * buttons beside one framed photo, then three hard facts on a hairline row
   * under both. On phones the photo so comes right after the headline block,
   * before the facts (F130, D-01). Text never sits on the photo.
   */
  const framedHero = (o: {
    eyebrow: string;
    title: string;
    line: string;
    buttons: [[string, string], [string, string]];
    facts: [string, string][];
    photo: string;
    shape?: "tall" | "portrait" | "square";
    widths?: "two-one" | "equal";
    background?: Style;
  }): Block =>
    section(o.background ?? "background", [
      columns([
        [
          h1(o.title, { eyebrow: o.eyebrow }),
          text(o.line, { tone: "default" }),
          spacer("xs"),
          columns([[button(o.buttons[0][0], o.buttons[0][1])], [button(o.buttons[1][0], o.buttons[1][1], "secondary")]], { gap: "sm", widths: "fit", valign: "middle" }),
        ],
        [image(o.photo, "", o.shape ?? "tall")],
      ], { widths: o.widths ?? "two-one", valign: "middle", gap: "xl" }),
      spacer("sm"),
      stats(o.facts, { look: "lines", size: "md", align: "left" }),
    ], { paddingY: "xl", entrance: "rise" });

  /**
   * F130 (D-01), photo first: one wide photo across the whole width, then the
   * headline, one line and the main button beneath it. The photo is a wide
   * crop of its own, because the Image block has no frame wider than 3:2.
   * `split` puts the line and button beside the headline, `centred` stacks and
   * centres all three, `stacked` keeps them in a narrow column.
   */
  const photoHero = (o: { photo: string; phonePhoto: string; title: string; line: string; button: [string, string]; eyebrow?: string; layout: "split" | "centred" | "stacked"; display?: boolean; widths?: "two-one" | "equal" }): Block[] => {
    const align: Align = o.layout === "centred" ? "center" : "left";
    const title = h1(o.title, { align, ...(o.eyebrow ? { eyebrow: o.eyebrow } : {}), display: o.display ?? true });
    const rest = [text(o.line, { align, tone: "default" }), button(o.button[0], o.button[1], "primary", { align })];
    return [
      // A wide crop is only a strip on a phone, so phones get the photo at 3:2 and larger screens the wide one.
      section("background", [only(image(o.phonePhoto, "", "wide"), ["tablet", "desktop"]), only(image(o.photo), ["phone"])], { width: "full", paddingY: "xs" }),
      section(
        "background",
        o.layout === "split" ? [columns([[title], rest], { widths: o.widths ?? "two-one", valign: "top", gap: "md" })] : [title, ...rest],
        { paddingY: "md", entrance: "rise", ...(o.layout === "stacked" ? { width: "narrow" as const } : {}) },
      ),
    ];
  };

  /**
   * F130 (D-01), words first: a large statement across the width, one line and
   * the main button, no picture in the first screen. `split` sets the line and
   * button side by side under the statement.
   */
  const wordsHero = (o: { eyebrow: string; title: string; line: string; button: [string, string]; layout: "left" | "centred" | "split" }): Block => {
    const align: Align = o.layout === "centred" ? "center" : "left";
    const title = h1(o.title, { align, eyebrow: o.eyebrow });
    const line = text(o.line, { align, tone: "default" });
    const main = button(o.button[0], o.button[1], "primary", { align });
    return section(
      "background",
      o.layout === "split" ? [title, divider("line", { space: "md" }), columns([[line], [main]], { widths: "two-one", valign: "middle", gap: "xl" })] : [title, spacer("xs"), line, main],
      { paddingY: "xl", height: "medium", valign: o.layout === "left" ? "bottom" : "center", entrance: "rise" },
    );
  };

  /**
   * F130 (D-01), facts first: headline and main button beside a short table of
   * real facts from elsewhere on the site.
   */
  const factsHero = (o: { eyebrow?: string; title: string; line: string; button: [string, string]; caption: string; rows: string[][]; widths?: "equal" | "two-one"; style?: "background" | "dark" }): Block =>
    section(o.style ?? "background", [
      columns([
        [h1(o.title, o.eyebrow ? { eyebrow: o.eyebrow } : {}), text(o.line, { tone: "default" }), spacer("xs"), button(o.button[0], o.button[1])],
        [table(o.caption, o.rows, { look: "lines" })],
      ], { widths: o.widths ?? "equal", valign: "middle", gap: "xl" }),
    ], { paddingY: "xl", height: "medium", entrance: "rise" });

  /** F123: "one large photo and two smaller ones" (Columns 2/3 + 1/3), each with a visible text link. */
  const largeAndTwo = (items: { title: string; line: string; photo: string; link: [string, string] }[], level: Level = "h3"): Block => {
    const [a, b, c] = items as [typeof items[0], typeof items[0], typeof items[0]];
    const card = (x: typeof a, shape: "wide" | "square") => [image(x.photo, "", shape), heading(x.title, { level }), text(x.line), link(x.link[0], x.link[1])];
    return columns([card(a, "wide"), [...card(b, "wide"), spacer("sm"), ...card(c, "wide")]], { widths: "two-one", gap: "lg", valign: "top" });
  };

  return { id, section, framedHero, photoHero, wordsHero, factsHero, largeAndTwo, heading, h1, text, link, button, spacer, image, divider, icon, columns, grid, cardSlider, slideshow, gallery, overlay, quote, stats, iconList, steps, accordion, tabs, table, pricing, logos, form, linkedSection, raw };
}
export type Kit = ReturnType<typeof kit>;

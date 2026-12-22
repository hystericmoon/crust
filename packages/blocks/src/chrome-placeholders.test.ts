import { describe, expect, it } from "vitest";
import { chromePlaceholderLabel, findChromePlaceholders, keepChromePlaceholder, markChromeSamples } from "./chrome-placeholders";
import { defaultFooter, defaultHeader, defaultTopBar, type SiteChrome } from "./chrome-model";

const sample = (): SiteChrome => ({
  header: { ...defaultHeader("Corner", [{ path: "/", title: "Home" }]), topBar: { ...defaultTopBar, show: true, text: "Fresh bread from 7:00", contact: "hello@corner.example" } },
  footer: {
    ...defaultFooter,
    text: "Bakery at Mill Lane",
    columns: [
      { title: "Pages", links: [{ label: "Menu", href: "/menu" }] },
      { title: "Contact", links: [{ label: "01632 960 418", href: "tel:01632960418" }, { label: "hello@corner.example", href: "mailto:hello@corner.example" }] },
    ],
  },
});
const paths = (c: SiteChrome) => findChromePlaceholders(c).map((p) => p.path);

describe("header and footer placeholders (F137)", () => {
  it("finds nothing in a site without marks", () => expect(findChromePlaceholders(sample())).toEqual([]));

  it("marks what is about one business, not menus and buttons", () => {
    expect(findChromePlaceholders(markChromeSamples(sample())).map(chromePlaceholderLabel)).toEqual([
      "Top bar message “Fresh bread from 7:00”",
      "Top bar email “hello@corner.example”",
      "Header name “Corner”",
      "Footer text “Bakery at Mill Lane”",
      "Footer phone number “01632 960 418”",
      "Footer email “hello@corner.example”",
    ]);
  });

  it("is done once the words change, and follows a column that moved", () => {
    const c = markChromeSamples(sample());
    c.header.topBar!.contact = "hi@bunhouse.example";
    c.footer.columns.reverse();
    expect(paths(c)).toEqual(["header.topBar.text", "header.logo.text", "footer.text", "footer.columns.0.links.0.label", "footer.columns.0.links.1.label"]);
  });

  it("still lists a link that says your number but rings the sample one", () => {
    const c = markChromeSamples(sample());
    c.footer.columns[1]!.links[0]!.label = "020 7946 0000";
    expect(findChromePlaceholders(c).find((p) => p.what === "phone link")).toMatchObject({ path: "footer.columns.1.links.0.href", value: "01632960418" });
  });

  it("skips what visitors don't see", () => {
    const c = markChromeSamples(sample());
    expect(paths({ header: { ...c.header, topBar: { ...c.header.topBar!, show: false } }, footer: { ...c.footer, kind: "blocks", section: "f" } })).toEqual(["header.logo.text"]);
    expect(paths({ header: { ...c.header, show: false }, footer: { ...c.footer, show: false } })).toEqual([]);
  });

  it("keeps words as they are, and leaves no empty list behind", () => {
    let c = markChromeSamples(sample());
    const email = findChromePlaceholders(c).find((p) => p.path === "footer.columns.1.links.1.label")!;
    c = keepChromePlaceholder(c, email);
    expect(paths(c)).not.toContain("footer.columns.1.links.1.label");
    // The same email in the top bar is its own thing to decide.
    expect(paths(c)).toContain("header.topBar.contact");
    for (const p of findChromePlaceholders(c)) c = keepChromePlaceholder(c, p);
    expect(c.header).not.toHaveProperty("placeholder");
    expect(c.footer).not.toHaveProperty("placeholder");
  });

  it("survives a damaged list", () => {
    const c = sample();
    c.footer.placeholder = [3, null, "Bakery at Mill Lane"] as never;
    c.header.placeholder = "x" as never;
    expect(paths(c)).toEqual(["footer.text"]);
  });
});

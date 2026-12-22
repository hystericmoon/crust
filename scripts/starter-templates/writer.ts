/**
 * Writer and newsletter (F129): a weekly letter by a made-up essayist, in
 * Direction B "Framed" (F123): a big headline and three short facts on a plain
 * ground, one photo in a tall frame beside them, text never on a photo. Posts
 * come first: the Latest posts block (F119) sits right under the opening.
 * Look: Heritage · Parchment from the Style library (Cormorant Garamond over
 * Lora, warm paper, a deep brown): a reading look. Subscribing uses the form
 * block, which already says "not connected yet" until the owner connects it.
 * Every made-up word, name and photo is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@slowletter.example";

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "The Slow Letter by Tessa Marlowe: one short essay a week about books, walks and paying attention. Free, every Thursday.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "A weekly letter",
          title: "Notes on paying attention, every Thursday.",
          line: "One short essay a week about books, walks and the small ordinary things that deserve a second look. Free, with no ads.",
          buttons: [["Subscribe, it's free", "/subscribe"], ["Read the latest", "/blog"]],
          facts: [["Weekly", "every Thursday morning"], ["6 min", "an average read"], ["Free", "no ads, ever"]],
          photo: "books-plant-tall.jpg",
        }),
        k.raw("LatestPosts", { heading: "Latest posts", headingLevel: "h2", count: 3, cover: "yes", linkLabel: "All posts" }),
        k.section("surface", [
          k.columns([
            [k.image("pen-notebook.jpg", "", "wide")],
            [
              k.heading("Written slowly, by one person", { eyebrow: "About", mark: false }),
              k.text("Hello, I'm Tessa. I've been a newspaper features writer for twelve years, and this letter is the thing I write when nobody has given me a word count.", { tone: "default" }),
              k.link("More about me", "/about"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("What lands in your inbox", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["mail", "One essay, Thursdays", "About a thousand words. Read it over coffee; it won't need a second sitting."],
              ["book-open", "Three things I read", "A short list at the end: a book, an article, and something odd I found."],
              ["coffee", "A reply, if you write", "I read every answer, and I write back to most of them."],
            ].map(([ic, title, body]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!)]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.stats([["212", "letters sent so far"], ["9,400", "people read it each week"], ["1,000", "words, more or less"], ["1", "email a week, no more"]], { look: "lines", size: "lg" }),
        ], { paddingY: "lg" }),
        k.section("background", [
          k.quote("The only newsletter I read the moment it arrives, and then again on Sunday.", "Priya N.", "Reader since 2023", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Before you subscribe", { mark: false }), k.text(`Another question? Write to ${EMAIL} and I'll answer in plain words.`)],
            [
              k.accordion([
                ["Is it really free?", "Yes. If you'd like to support the writing, there will be a paid option one day. The letter stays free."],
                ["When does it arrive?", "Thursday mornings, around 7:00."],
                ["Can I read it online instead?", "Of course. Every letter is a post on this site."],
                ["Can I unsubscribe?", "Any time, with one click at the bottom of each email."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("subscribe-strip"),
      ],
    },
  };
}

function about(): Page {
  const k = kit("about");
  return {
    path: "/about",
    title: "About",
    description: "About Tessa Marlowe, who writes The Slow Letter: what it is, how she works and where to find more of her writing.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("A letter about looking twice", { eyebrow: "About" }),
              k.text(["I'm Tessa Marlowe. For twelve years I wrote features for a regional newspaper, and I learned to love the smallest stories: a bus route, a baker's first shift, a field path no one mapped.", "The Slow Letter began in 2022 as a way to keep that habit once the newsroom shrank. It has stayed small on purpose."], { tone: "default" }),
            ],
            [k.image("pen-notebook.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("How I work", { mark: false }),
          k.spacer("xs"),
          k.iconList(["I write by hand first, then type it up on Tuesday.", "I check every fact I can, and say so when I can't.", "I don't sell your address or pass it on.", "I'd rather send nothing than send something rushed."]),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("Elsewhere", { mark: false }),
          k.table("Where to find more of my writing", [["Where", "What"], ["The Regional Courier", "Weekend column, monthly"], ["Slow Reads, a podcast", "Guest, now and then"], ["A book, in progress", "About walking, due 2028"]], { look: "lines" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.heading("Read one, then decide.", { display: true, align: "center", mark: false, level: "h2" }),
          k.button("Browse the posts", "/blog", "secondary", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("subscribe-strip"),
      ],
    },
  };
}

function subscribe(): Page {
  const k = kit("subscribe");
  return {
    path: "/subscribe",
    title: "Subscribe",
    description: "Subscribe to The Slow Letter: one short essay a week, every Thursday, free.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Get the letter", { eyebrow: "Subscribe" }),
              k.text("One essay every Thursday morning. Leave your name, email and a line or two, and I'll add you to the list. You can leave with one click."),
              k.spacer("xs"),
              k.iconList(["Free, with no ads.", "Your address is never sold or shared.", "One email a week, no more."]),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "Say hello, or tell me what you'd like to read about",
                fields: [],
                submitLabel: "Subscribe",
                successMessage: "Thank you. You're on the list: the next letter arrives on Thursday.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Want a taste first?", { mark: false }),
          k.text("Every letter is also a post on this site, with no sign-up. Start with the newest."),
          k.raw("LatestPosts", { heading: "", headingLevel: "h3", count: 2, cover: "yes", linkLabel: "All posts" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Good to know", { mark: false }),
          k.accordion([
            ["What happens after I subscribe?", "You'll get the next letter on Thursday. There is no welcome sequence."],
            ["I'd rather use my feed reader.", "The Posts page has an RSS feed at /blog/feed.xml. Add that address to your reader."],
          ]),
        ], { width: "narrow", paddingY: "xl" }),
      ],
    },
  };
}

function subscribeStrip() {
  const k = kit("strip");
  return {
    id: "subscribe-strip",
    name: "Subscribe strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("One letter, every Thursday", { eyebrow: "Free" })],
          [k.text("Short, unhurried and yours to read when you like. Leave whenever you want.", { tone: "default" }), k.button("Subscribe", "/subscribe")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const post = (prefix: string, o: Omit<Post, "puck" | "cover" | "coverAlt"> & { photo: string }, body: (k: ReturnType<typeof kit>) => Block[]): Post => {
    const k = kit(prefix);
    const { photo, ...rest } = o;
    return {
      ...rest,
      cover: img(photo),
      coverAlt: altOf(photo),
      puck: { root: { props: {} }, content: [k.section("background", body(k), { width: "narrow", paddingY: "md" })] },
    };
  };
  return [
    post(
      "post-window",
      { slug: "the-window-seat-test", title: "The window seat test", description: "Why I choose a café by its window, and what two glasses of iced coffee taught me about looking.", date: "2026-11-26", photo: "window-iced-coffee.jpg" },
      (k) => [
        k.text([
          "I choose cafés by their windows. Not the coffee, not the chairs: the window. If I can sit with a drink and watch a street do its ordinary business, I'll stay for two hours and leave with a page of notes.",
          "Last month I sat above a lake in a city I'd never visited, two small glasses of iced coffee on the ledge, and watched a line of little white buses wait for their passengers. Nothing happened. I wrote more than I had all week.",
        ], { tone: "default" }),
        k.heading("A test you can run", { mark: false }),
        k.text("Next time you're out, take the seat that faces something. Give yourself twenty minutes and no phone. Write down only what you can see, in plain nouns. Most of my best paragraphs started as that list.", { tone: "default" }),
      ],
    ),
    post(
      "post-books",
      { slug: "why-i-stopped-finishing-every-book", title: "Why I stopped finishing every book", description: "A stack of half-read books taught me that quitting is a way of choosing.", date: "2026-11-19", photo: "books-plant.jpg" },
      (k) => [
        k.text([
          "For most of my life I finished every book I started. It felt like good manners, as though the author were waiting politely at the other end.",
          "Then I counted the stack by my bed: eleven books, each a hundred pages in, none finished, all glaring at me. I was reading less because I was reading out of duty.",
          "So I made a rule. Fifty pages to earn my attention, and then I'm allowed to stop, without guilt and without a note. I now finish fewer books and read more of them.",
        ], { tone: "default" }),
      ],
    ),
    post(
      "post-view",
      { slug: "a-coffee-and-a-view", title: "A coffee and a view", description: "Notes from a trip: two cups on a window ledge, and the afternoon that followed.", date: "2026-11-12", photo: "window-cappuccino.jpg" },
      (k) => [
        k.text([
          "The café had one table by the window and I was lucky to get it. Two cups arrived, each with a small leaf drawn in the foam, and beyond the open shutter a white dome and a thousand tiny flags moved in the wind.",
          "Travel writing often tries to explain a place. I've started to prefer the opposite: sit, drink the coffee while it's hot, and report only what the window shows you.",
        ], { tone: "default" }),
        k.heading("What I wrote down", { mark: false }),
        k.iconList(["A man sweeping the same stone step twice.", "Flags in four colours, all of them fading.", "A cup that was cold by the time I finished the page."]),
      ],
    ),
    post(
      "post-field",
      { slug: "the-path-through-the-field", title: "The path through the field", description: "A walk down a path someone else made, and what it says about how we follow each other.", date: "2026-11-05", photo: "post-cover-alt.jpg" },
      (k) => [
        k.text([
          "There's a path through the wheat behind my sister's house, and no one can tell me who made it. It's the width of one person. It leads to a shed that has been falling down for as long as I've known it.",
          "I walked it twice this summer. The second time, I noticed I was stepping where other feet had stepped, not because I had to but because it felt rude not to.",
          "Most things we call habits begin like this: someone goes first, and the rest of us make it a road.",
        ], { tone: "default" }),
      ],
    ),
  ];
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: "The Slow Letter", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Posts", href: "/blog" },
        { label: "About", href: "/about" },
        { label: "Subscribe", href: "/subscribe" },
      ],
      cta: { label: "Subscribe", href: "/subscribe" },
      sticky: true,
      style: "surface",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "A weekly letter by Tessa Marlowe, about reading, walking and paying attention.",
      columns: [
        { title: "Read", links: [{ label: "Posts", href: "/blog" }, { label: "About", href: "/about" }, { label: "Subscribe", href: "/subscribe" }] },
        { title: "Contact", links: [{ label: EMAIL, href: `mailto:${EMAIL}` }] },
      ],
      copyright: "© {year} {name}",
      style: "surface",
    },
  };
}

function designs(): TemplateDesign[] {
  const k = kit("design");
  return [
    {
      kind: "post",
      content: [
        k.section("background", [
          k.raw("PostDetails", { show: "both", align: "left" }),
          k.raw("PostTitle", { size: "display", align: "left" }),
          k.raw("PostSummary", { align: "left" }),
        ], { width: "narrow", paddingY: "lg" }),
        k.section("background", [k.raw("PostCover", { ratio: "wide" })], { paddingY: "xs" }),
        k.raw("PostContent", {}),
        k.linkedSection("subscribe-strip"),
      ],
    },
    {
      kind: "blog",
      content: [
        k.section("background", [
          k.raw("BlogTitle", { size: "display", align: "left" }),
          k.raw("BlogIntro", { align: "left" }),
          k.raw("PostList", { look: "list", columns: "auto", count: "all", photo: "yes", date: "yes", summary: "yes", titleLevel: "h2" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("subscribe-strip"),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("This page has moved, or was never here", { level: "h1", display: true, eyebrow: "Page not found", mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the post has moved. The latest letters and the sign-up are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("Read the posts", "/blog", "arrow"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const writerParts: StarterParts = {
  pages: () => [home(), about(), subscribe()],
  sections: () => [subscribeStrip()],
  posts,
  blog: { title: "Posts", intro: "Every letter, newest first. Each one takes about six minutes." },
  chrome,
  designs,
};

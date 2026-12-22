# Writer template: content plan (F129)

> First draft, kept for history. The template has changed since: `scripts/starter-templates/writer.ts` is what is published.

Blocks used: Section, Heading, Text, Button, Image, Columns, Grid, Quote, IconList, Divider, Accordion, ContactForm, LinkedSection, and **LatestPosts** (F119, newest 3 posts: title, date, cover). Blog and post designs use PostList, PostHero, PostContent.

## The made-up writer

**Nora Lindqvist**, essayist, Gothenburg, Sweden. Writes *The Slow Shelf*, a fortnightly newsletter about books, reading habits and small things that last (4,200 subscribers, free; paid supporters optional, sample).
Voice: quiet, curious, first person. Short sentences. Admits doubt. Never lectures.

## Pages

Home `/`, Posts `/blog` (blog page), About `/about`, Subscribe `/subscribe`. Sample posts: 4 (below).

Menu: Posts, About, Subscribe. Header button: "Subscribe" -> /subscribe. No top bar.
Footer (LinkedSection "site-footer"): heading "The Slow Shelf"; text "A fortnightly letter about books and slow reading."; links Posts, About, Subscribe; "nora@slowshelf.example"; copyright "© {year} {name}".

## Home

1. **Section** (background, wide). **Columns** two, valign middle:
   - Left: Heading h1 (eyebrow "A fortnightly newsletter"): "Books, slowly" / Text "I'm Nora. Every second Thursday I write about one book, one habit and one small thing worth keeping. It takes six minutes to read." / Buttons "Subscribe, it's free" (primary) -> /subscribe; "Read the latest" (arrow) -> /blog
   - Right: **Image** writer/window-cappuccino.jpg, alt "A cappuccino on a windowsill next to an open book."
2. **Section** (background). Heading h2 "Latest" (mark false). **LatestPosts** (3 newest). Link "All posts" -> /blog.
3. **Section** (surface, narrow). **Quote** (large): "The only newsletter I read the day it arrives. Nora writes like someone who's actually thinking." Name "Anders Holm", role "Reader since 2023".
4. **Section** (background). **Columns** two: left Heading h2 "Who writes this" Text "Nora Lindqvist is a translator and essayist in Gothenburg. She's been reading slowly since 2015." Button "More about Nora" (arrow) -> /about. Right: **Image** writer/bookshelf.jpg alt "A tall wooden bookshelf filled with paperbacks."
5. LinkedSection "subscribe-strip": Section (primary, photo writer/pen-notebook.jpg tint strong) Heading "One letter, every second Thursday" Text "Free. Unsubscribe in one click." Button "Subscribe" -> /subscribe. Photo alt "A fountain pen resting on an open notebook."

## Posts

Blog page design: BlogTitle "Posts", BlogIntro "Everything I've written, newest first.", PostList look featured (first large), 3 columns, photo yes, date yes, summary yes.

## Sample posts

Each is Section narrow with Text (tone default), occasionally Heading h2 and Quote.

1. `the-book-i-finished-twice` "The book I finished twice", 2026-12-04. Summary: "I read it in a week, then again the next month. What changed was me." Body: "In March I raced through a novel on a train. In April I read it again, with a pencil. The second time it was a different book. It was slower and sadder, and I noticed the weather in every chapter." h2 "What the pencil did" "It made me stop. A line I'd skimmed turned out to hold the whole plot." Quote "A book is the same. You aren't." Cover writer/pen-notebook.jpg, alt "A fountain pen resting on an open notebook."
2. `small-library-big-shelf` "How to keep a small library", 2026-11-20. Summary: "Forty books is plenty if you choose them well. Here's how I choose." Body: three short paragraphs and an IconList (icon "check"): "Keep books you'd lend.", "Pass on books you'd only keep for show.", "Leave one shelf empty on purpose." Cover writer/bookshelf.jpg, alt "A tall wooden bookshelf filled with paperbacks."
3. `reading-at-a-window` "Reading at a window", 2026-11-06. Summary: "Where I read matters more than I thought. My best spot is a cold windowsill." Body: "There's a café two streets from me with one seat at the window. I go on Tuesdays, order one coffee and read until it's cold." Cover writer/window-cappuccino.jpg, alt "A cappuccino on a windowsill next to an open book."
4. `the-case-for-slow-reading` "The case for reading slowly", 2026-10-23. Summary: "Not speed, not goals. Just paying attention." Body: "I used to count books. Forty a year. Then I realised I couldn't remember half of them. Now I count pages I'd read again." Cover writer/window-iced-coffee.jpg, alt "An iced coffee on a windowsill in strong sunlight."
(Spare photo: writer/books-plant.jpg, alt "A potted plant beside a stack of books.", for the About page.) Pending PENDING.md picks: "Coffee Cup on Modern Table" as alternate cover for post 4.

Post design: PostHero (large, strong tint, summary yes), PostContent, LinkedSection "subscribe-strip".

## About

1. **Section**. **Columns** two, valign middle: left Heading h1 (eyebrow "About") "Hello, I'm Nora" / Text "I'm a translator and essayist in Gothenburg. I translate Swedish and Norwegian novels for a living, and I read everything else for pleasure." Right: **Image** writer/books-plant.jpg alt "A potted plant beside a stack of books."
   (No portrait: needs photo: author portrait only if the owner of the site supplies one.)
2. **Section** (surface, narrow). Heading h2 "Why this newsletter". Text paras: "I started The Slow Shelf in 2022 because I wanted to remember what I read. Writing it down made me read better." "It's free, and it will stay free. If you want to support it, you can buy me a coffee. Never required."
3. **Section**. Heading "What you'll get" **Columns** x3 (Icon + Heading h3 + Text): icon "book-open" "One book" "A book I've finished, with one thing I noticed." / icon "coffee" "One habit" "A small way of reading that worked, or didn't." / icon "bookmark" "One link" "Something good I found online this fortnight."
4. **Section**. Heading "Elsewhere" **IconList**: "My translations: slowshelf.example/translations" (book), "Interviews and talks" (mic), "Press: nora@slowshelf.example" (mail).
5. LinkedSection "subscribe-strip".

## Subscribe

1. **Section** (background). **Columns** two: left Heading h1 (eyebrow "Subscribe") "A letter every second Thursday" / Text "Six minutes to read. Free. No tracking pixels. Unsubscribe whenever you like." / **IconList** (check): "One book, one habit, one link", "No ads, no sponsors", "Archive of 60+ letters", Image writer/window-iced-coffee.jpg alt "An iced coffee on a windowsill in strong sunlight." Right: **ContactForm** used as the signup (see Gaps): name label "First name"; email label "Email"; message label "Anything you'd like me to write about?"; button "Subscribe"; success "Thanks. A welcome note is on its way. Check your spam folder if it doesn't show up."
2. **Section** (surface). Heading "Questions" **Accordion**: "How often?" "Every second Thursday, around 8am." / "What does it cost?" "Nothing. Supporters can chip in, but it's optional." / "Can I read without subscribing?" "Yes. Every letter is on the Posts page." / "How do I leave?" "One click at the bottom of any letter."

## Gaps

- No dedicated newsletter signup block (email-only, hooked to a mailing service). ContactForm collects name, email and a message, but name and email are always required and it posts to the site owner, not a list. Proposal: Subscribe block.
- LatestPosts depends on F119 (not yet built); it shows the newest 3 only.
- Needs an author portrait (faces not allowed in stock); About uses a still life instead.
- Photos: writer/ has five (books-plant, bookshelf, pen-notebook, window-cappuccino, window-iced-coffee). One alternate cover pending (PENDING.md).

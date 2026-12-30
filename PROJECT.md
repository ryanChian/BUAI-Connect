# BUAI Connect: project handoff

BUAI Connect is a big-little matching and coffee chat site for USC's Artificial Intelligence for Business (BUAI) program. This folder holds a clickable prototype with invented students. Read this file before changing anything.

## Goals

- Nobody ends up without a big or a little.
- The same well-known students don't get picked by everyone.
- The four cohorts get to know each other.
- It feels simple and professional, and people actually use it. It should not feel like LinkedIn.

## How it works

1. A student fills out one profile form and picks their own tags. There is no AI question flow.
2. The Meet page opens. Students browse, message and book coffee chats while matching waits for enough profiles.
3. Once enough profiles are in, the director runs matching, changes any match they want to and sends the match reveal.
4. Students open their match in the reveal. After that they can explore the family map.

## Decisions so far

- Any older student can be a big for any younger one. Everyone except seniors gets a big. Everyone except freshmen gets at least one little.
- Nobody requests a person by name.
- Profiles show a photo, name, year, 3 or 4 tags and a LinkedIn link. No hobbies, no "ask me about", no job descriptions.
- A USC email ending in @usc.edu is required. Only the director's pages show it. Student cards, search and other students never do.
- Students can pick up to 3 choices in each group: industries, roles, USC paths, what they want and what they can help with. Without a limit, someone who picked everything would match with everyone. The limit is `PICKS` in `site/core.js`.
- The profile form starts empty. Students enter a first name, last name, optional preferred name, USC email and year. Cards show the preferred name when there is one. Someone joins the roster when they save their profile.
- Freshmen and sophomores must answer "What do you want from a Big?" Sophomores, juniors and seniors get "What can you help a Little with?", and it is optional. Sophomores see both, because they can be a big and a little. Both use the same 9 choices in `site/core.js`, so a want can match an offer. The two answers are saved apart. Only their matches and the director see them.
- Industries are limited to ones that suit AI for Business careers.
- Search suggestions start with "Someone who".
- Only students with a finished profile get matched. Everyone else gets reminders. Someone who finishes after matching shows "Needs a big" until the director picks one.
- The director has two pages: All matches and Family map. A bar on top of All matches shows how many signed up, emails a reminder to the rest, uploads a roster, and runs matching. After matching, that button becomes "Send match reveal".
- If a change leaves someone without a big or a little, a short note appears beside their name. Matches show a score but are never called weak or poor.
- How it works has three parts: how pairs are scored, how everyone is matched at once, and four common questions. Ryan wrote the text, so don't reword it. `tests/how.test.js` checks it word for word. The line under the heading names the algorithm. In the Emily example, the bigs are juniors and seniors, and each pair is joined by one line for everything they share. These four students are made up for this page and aren't in the sample roster. The page doesn't list the tags or mention the director.
- "Ryan Chian ’30" appears in small text at the bottom of every page.
- Coffee chats: the site suggests a time and place (or Zoom), and both people confirm.
- Mostly used on laptops, promoted through the BUAI newsletter.
- A place for incoming freshmen to ask questions is a later idea, not part of this version.

## Family map

- A family is one senior and everyone below them, named after the senior ("Mei’s family"). If the person at the top isn't a senior, it is named after them.
- Each student is in one family. With two bigs, they stay with the first big's family. The second big is a dashed line, or a dashed line to a small label when that big is in another family.
- Three levels: all families (name, number of students and a small outline), one family (a row for each class), and one student (their bigs and littles stand out, and a card opens beside the map).
- A line from a big to a little never passes through a student or a name. If it skips a class, it gets its own empty column.
- Shared interests is off by default. It only draws lines from the chosen student to students in view who share an industry or role, never for everyone at once.
- No ratings, rankings or rivals.
- The director sees the map once matching has run. Students see it after match day, once they've opened their invitations, and start on their own family.
- Students get "Set up a coffee chat" and "Message" on the card. Only the director sees an email address or an Email button.
- Links: `#families`, `#family-mei` and `#student-arjun`. Two students with the same first name get a last initial, like `#student-ana-p`.
- Families and positions are worked out from the people and their pairs, so adding a student never means editing the layout.
- The movement is modeled on Ryan's tech atlas: https://trojanhorse.blog/tech-atlas.html
- With 40 families, names stay readable, so the overview may be taller than the screen. People drag to see the rest, or use full screen.

## Look

It should feel like USC Marshall: classic, calm and carefully made.

**Color**
- Cardinal #990000, gold #ffcc00, black, white and grays. The page background is light gray.
- Cardinal goes in the header, one main section and the key buttons. Gold is only for thin lines and small accents. No large yellow blocks, no pink, no brown.
- The 45 tags are the only other colors on the site. The site has a light mode only.

**Type**
- Two fonts only. EB Garamond is for the site name, menu, headings, step titles, student names, initials and large numbers. Source Sans 3 is for everything else, including body text, buttons, forms, tags and small notes.
- EB Garamond is always medium (500) with one letter spacing. Show importance with size. The sizes for the main heading, page heading, step title, student name and menu are set once, at the top of `site/style.css`.
- The home page heading's two lines flip into place once when the page opens, unless the device is set to reduce motion.
- Don't switch fonts or colors inside a heading. Only use real bold fonts, never ones the browser makes up. Use italics only for suggestions, such as placeholder text, in the gray `--mid`. Typed text is regular and dark. A suggestion is never a prefilled value.

**Drawings and photos**
- The top of the home page is one wide sunset image of brick campus buildings and a clock tower. Don't stretch, recolor, redraw or tint it. The text sits in the open sky, or above the image on phones.
- Everything else uses thin, even line drawings of arches: the footer strip, the sign-up arch and the match invitations.
- No drawn people and no other photos. Students can upload their own photo. Photos are circles everywhere. Until a student adds one, their initials sit in the same circle.
- Thin double lines open the main sections. The footer has one unbroken double line under the centered USC and Marshall logos. The small gold ornament appears on match cards and in the invitations.
- The reveal is a set of invitations that open like doors. The slanted cuts and the lightning are gone.
- Don't redraw, recolor or crop the USC, Marshall, BUAI or LinkedIn logos.

**Layout**
- Page content is centered, with equal space on the left and right. The logo, headings, buttons and sections start on the same left edge. My matches is one centered column when a student has a single match.

**Tags and cards**
- Each tag has its own color and icon. A light fill means an industry, an outline means a role, and an underline means a USC path. They look the same on every page and are all defined in `site/tags.js`.
- Brandon Lee and Kyle Williams are examples on the home page only. They are not in the sample roster.
- The student card is the same everywhere: photo circle, name, class line, then Industry, Role and USC path. The LinkedIn button is at the top right.

**Writing**
- Short, plain sentences a freshman can follow. Say "sign up" and "match", and avoid program jargon.

## Matching

The code is in `site/match.js`. It is maximum weight bipartite matching, solved with the Hungarian algorithm.

- Score out of 100: career interests 45, what the little wants and the big can help with 35, USC path 20. These weights are a first guess.
- Juniors aren't asked what they want, so a junior and a senior are compared on what they can both help with.
- Every big gets a first little before anyone gets a second.
- Very poor pairs cost extra, so one person isn't given a bad match to raise the total.
- Matching opens at about 85% of the roster (28 of 33 in the sample, counting the person using it).

Run the checks with `node tests/matching.test.js`. They compare the solver with brute force on 300 small cases and check that nobody is left out in 2,000 random cohort mixes. They also run `tests/needs.test.js`, which checks what littles want against what bigs can help with, `tests/how.test.js`, which checks the How it works page, and `tests/families.test.js`, which checks that every student is in exactly one family and that nothing on the map overlaps, with 33 students, 160 students and 300 random cases.

To see the site with 160 made-up students, run `node tests/serve-160.js` and open http://localhost:8160.

## Files

- `README.md`: short intro for GitHub
- `CLAUDE.md`: working rules Claude reads in this repo
- `site/index.html`: page shell
- `site/style.css`: all styles
- `site/core.js`: saved state and small helpers
- `site/views.js`: what each page and dialog looks like, and most of the text
- `site/app.js`: what buttons and forms do, and the AI calls
- `site/tags.js`: the 45 tags (16 industries, 16 roles, 13 USC paths), their colors and icons
- `site/arcade.js`: the line drawings
- `site/match.js`: matching
- `site/students.js`: 32 invented students, all with full profiles. The person using the site is the 33rd.
- `site/families.js`: works out the families and where everything sits on the map
- `site/mapscene.js`: draws the map
- `site/mapcamera.js`: dragging, zooming and flights
- `site/map.js`: the map's controls, links, card, search and list
- `site/d3.min.js`: a saved copy of d3 7.9.0, for zooming and the tree layout
- `site/hero.png`: the original home page image. `site/hero.webp` is the smaller copy the page uses.
- `site/fonts/`: font files
- `tests/matching.test.js`: matching checks, which also run the family checks
- `tests/needs.test.js`: what a little wants against what a big can help with
- `tests/how.test.js`: the How it works text, and that its example scores match `site/match.js`
- `tests/families.test.js`: family and layout checks
- `tests/students-160.js`: 160 made-up students, never loaded by the site
- `tests/serve-160.js`: opens the site with those 160 students
- `licenses/`: licenses for the fonts, the Phosphor icons and d3

It is plain HTML, CSS and JavaScript, with no build step. Open `site/index.html` in a browser to run it.

## What is simulated or missing

- The sample students have invented emails with `.sample` in them. Nothing is sent to them.
- No logins, database, emails, Zoom links or real replies. Changes save only in one browser.
- AI features need the site to run as a Claude artifact with the `sample` capability. Elsewhere they fall back to keywords. The live AI answers have not been tested.
- There is no Viterbi logo yet.
- Never put real student data in this prototype.

## Open questions

- Families across four cohorts, or single pairs? (professor)
- Do new matches replace the fall retreat families? (professor)
- Will the program sponsor this, provide a roster, and approve use of the USC, Marshall and Viterbi logos? (professor)
- Start matching at 85% of profiles, on a fixed date, or whichever comes first?

## Design skills used

- Impeccable: https://github.com/pbakaus/impeccable
- UI UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Taste skill: https://github.com/Leonxlnx/taste-skill
- Humanizer, for all the text except How it works
- React Bits (a component library) inspired the moving line in the score demo. The code was written from scratch: https://reactbits.dev

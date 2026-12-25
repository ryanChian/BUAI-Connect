# BUAI Connect: project handoff

BUAI Connect is a big-little matching and coffee chat site for USC's Artificial Intelligence for Business (BUAI) program. This folder holds a clickable prototype with invented students. Read this file before changing anything.

## Goals

- Nobody ends up without a big or a little.
- The same well-known students don't get picked by everyone.
- The four cohorts get to know each other.
- It feels simple and professional, and people actually use it. It should not feel like LinkedIn.

## How it works

1. A student creates a profile. AI asks three questions and picks tags, which the student can edit.
2. The Meet page opens. Students browse, message and book coffee chats while matching waits for enough profiles.
3. Once enough profiles are in, the director runs matching, fills any gaps and sends the reveal email.
4. Students open their match in the reveal.

## Decisions so far

- Any older student can be a big for any younger one. Everyone except seniors gets a big. Everyone except freshmen gets at least one little.
- Nobody requests a person by name.
- Profiles show a photo, name, year, 3 or 4 tags and a LinkedIn link. No hobbies, no "ask me about", no job descriptions.
- What a student wants from a big or little is required, and only their matches and the director see it.
- Students who never sign up get reminders, then are placed anyway.
- The director's main page shows only what needs him, with three suggestions per gap. All matches and the family tree are separate pages.
- Coffee chats: the site suggests a time and place (or Zoom), and both people confirm.
- Mostly used on laptops, promoted through the BUAI newsletter.
- A place for incoming freshmen to ask questions is a later idea, not part of this version.

## Look

- Style references: Luma for the overall feel, ADPList for the directory, Linear for the director pages, a top bar and no sidebar like Partiful.
- Not too white or blank. Uncrowded and easy to navigate.
- Cardinal #8c1c13, gold #f7ce46, charcoal #353130, stone #ebe5e3. Headings in Libre Caslon Text, everything else in Figtree.
- The slanted cuts come from the BUAI logo.
- Two effects were inspired by React Bits (Agent Relay, Electric Logo). The code here was written from scratch: the score demo and family tree pulse, and the match reveal.

## Matching

The code is in `site/match.js`. It is maximum weight bipartite matching, solved with the Hungarian algorithm.

- Score out of 100: career interests 45, what they want from it 35, USC path 20. These weights are a first guess.
- Every big gets a first little before anyone gets a second.
- Very poor pairs cost extra, so one person isn't given a bad match to raise the total.
- Matching opens at about 85% of the roster (28 of 33 in the sample).

Run the checks with `node tests/matching.test.js`. They compare the solver with brute force on 300 small cases and check that nobody is left out in 2,000 random cohort mixes.

## Files

- `README.md`: short intro for GitHub
- `CLAUDE.md`: working rules Claude reads in this repo
- `site/index.html`: page shell
- `site/style.css`: all styles
- `site/app.js`: pages, chats, AI calls, reveal
- `site/match.js`: matching
- `site/students.js`: 33 invented students

It is plain HTML, CSS and JavaScript, with no build step. Open `site/index.html` in a browser to run it.

## What is simulated or missing

- No logins, database, emails, Zoom links or real replies. Changes save only in one browser.
- AI features need the site to run as a Claude artifact with the `sample` capability. Elsewhere they fall back to keywords. The live AI answers have not been tested.
- There is no Viterbi logo yet.
- Never put real student data in this prototype.

## Open questions

- Families across four cohorts, or single pairs? (professor)
- Do new matches replace the fall retreat families? (professor)
- Will the program sponsor this, provide a roster, and approve use of the USC, Marshall and Viterbi logos? (professor)
- Start matching at 85% of profiles, on a fixed date, or whichever comes first?
- Should a student who never signed up be someone's only big?
- Is the gold lightning in the reveal right for BUAI, or too much?

## Design skills to add

- Impeccable: https://github.com/pbakaus/impeccable
- UI UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Taste skill: https://github.com/Leonxlnx/taste-skill
- React Bits (a component library, not a plugin): https://reactbits.dev

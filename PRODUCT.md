# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS and vanilla JavaScript. No frameworks, no build step, no CDNs or other network requests. The site must work fully offline when `index.html` is opened directly from disk (`file://`), so fonts, images and scripts are all bundled locally.

## Users

**Primary:** the faculty jury for the SIDT (CS1929) semester-end evaluation at RV University, School of Engineering, CSE. They watch on a classroom projector and many read from the back of the room. They are judging how well the group understands the topic and how clearly it explains it.

**Presenters:** the four members of Group 15, who present live and move through the slides with arrow keys or a presentation clicker.

## Product Purpose

A slide-style presentation website that explains **"Vector Embedding in Training Models"**. It replaces a conventional deck for the jury presentation and adds a few small live demos that make the ideas concrete in ways static slides can't. Success: the jury can read every slide from the back of the room, follows the explanation, and sees the concepts working in the demos.

## Positioning

It's a presentation that runs in a browser, not a scrolling website. The difference from the group's static deck is the 2–3 interactive demos, which show embeddings behaving (similarity, clustering, encoding) instead of just describing them.

## Operating Context

- Shown live on a classroom projector at **1280×720 (16:9)** or **1024×768 (4:3)**. Slides are designed at 16:9 and must stay legible and uncropped when shown at 4:3.
- Navigation: arrow keys, plus presentation clickers (which usually send PageUp/PageDown or arrow keys). A slide counter is always visible.
- Opened from a local file on the presenting machine, with no internet available or assumed.
- Four presenters take turns, so slide transitions must be predictable and reliable.

## Capabilities and Constraints

- Full-screen 16:9 slides, one at a time, with keyboard and clicker navigation and a visible slide counter.
- Interactive demos (2–3, small):
  1. **Cosine similarity:** compare vectors or words and show the similarity score.
  2. **2D embedding clusters:** points grouped by meaning in a 2D projection.
  3. **Encoder:** input (e.g. text) turning into a vector.
- Demo data is illustrative, not real model output, and must be labelled **"illustration"** on screen.
- Motion stays calm, with at most one entrance animation per slide. Nothing should distract from the speaker.
- Text must be large enough to read from the back of a classroom.
- Undecided: the full slide list and content, which presenter covers which section, and the team members' names. Ask for these; do not invent them.

## Brand Commitments

Binding constraints supplied by the group, which match their existing deck:

- Tone: clean and academic.
- Palette: indigo `#2A2A6C`, lavender `#EEF0FB`, accent `#4F46E5`, teal `#14B8A6`, amber `#F59E0B`, pink `#EC4899`, green `#10B981`, slate `#64748B`.
- Type: serif headings with sans-serif body text.
- The RV University logo appears on the slides.
- Identifiers: RV University · School of Engineering · CSE · SIDT (CS1929) · Group 15.

## Evidence on Hand

- No assets are in the repository yet. **The RV University logo file has to be provided by the group**; do not recreate or approximate it.
- The existing deck that sets the style hasn't been shared as a file.
- There is no real model output, benchmark or dataset. All demo numbers are illustrative and labelled that way; don't present them as results.

## Product Principles

1. **Legible from the back row.** Projector distance and resolution decide sizes and contrast, not desktop screen habits.
2. **The speaker leads, the slide supports.** Slides carry only what the presenter is explaining right now. Motion never competes with the speaker.
3. **Show it working.** Use a demo wherever seeing the concept beats describing it, and be honest that the data is illustrative.
4. **Nothing can fail on the day.** Fully offline, zero dependencies, opens with a double-click. Navigation must work with keyboards and clickers.
5. **Academic credibility.** The content is accurate and properly framed for an evaluation jury. No marketing tone.

## Accessibility & Inclusion

- Projector legibility: large type and strong text contrast against the lavender and indigo grounds, which projectors wash out.
- Meaning is never carried by color alone in the demos (clusters, similarity), since projectors shift hues.
- Respect `prefers-reduced-motion`.

# Hero design direction (Taste pass, written before code)

**Kind:** an academic technical subject (ML representation learning), so a live 3D scene is
allowed. One effect only: the scene. No other motion on the page apart from the hero entrance
and the button's hover and press states.

**Idea:** *a point finding its place in vector space.* The reference has a coin inside a ring.
In ours, a gold embedding point floats inside a thick glass ring (the unit circle, or the
space itself) above a floor of pearl and glass slabs. One slab is a 4x4 grid of cells, which
reads as a matrix. Its cells rise and fall very slightly, like values being learned. Two small
pearl points drift near the gold one, so it sits among neighbours. The meaning is in the
geometry, with no labels.

**Palette:** taken from the brief and the group's deck. Note: this overrides Taste's
"no violet/lavender" rule because the client asked for it.
- Ground: lavender-white `#ECEAF6` fading to page white `#F7F6FC` at the bottom
- Pearl `#F5F3FB`, glass tinted towards lavender `#DCD6F5`
- Ink: deep navy-indigo `#15153F` for the headline (darker than the deck's `#2A2A6C`, to keep
  contrast over bright glass), `#3A3A64` for the subline
- Neon: magenta `#EC4899` into violet `#A855F7`, used only on slab edges and kept to the right
  of the text column
- Gold: the embedding point, plus one warm key light coming from the top right

**Composition (1440x900):** the camera looks down at about 38°, as in the reference. The text
column is on the left, with the scene shifted right using the view offset. The ring is at
roughly x = 62%. Fog lifts from the bottom 30% into the page white, and the dark pill button
sits at the bottom centre over the fog. The logo is top left (RVU mark + "SIDT · Group 15")
and the menu icon is top right.

**Type:** Montserrat 700, tracking -0.02em, line height 1.02, 4 lines, clamp(44px, 5.6vw, 84px).
Subline in Montserrat 500 at 18px, max 34ch. All text is real HTML.

**Copy (only from the report):**
- H1: "Vector / Embedding in / Training / Models" (the report's title; no headline was supplied)
- Sub: "A survey of 30 journal papers and a plan to compare their training objectives."
- Button: "Open the presentation" → ../index.html

**Motion:** everything runs on one 12 s sine loop, so it is eased by construction and loops
seamlessly. Camera yaw ±4° and dolly ±3%. The three layers (floor, ring, specks) drift at
1×, 0.6× and 1.6×. The coin spins once every 6 s and floats ±0.08. Mouse parallax is damped
(k=3/s) and limited to 3°. The text enters once with a 600 ms fade and an 8px rise on
ease-out-quint. Under reduced motion, a single still frame is rendered and nothing moves.

**Avoid:** jitter, fast spins, bloom washing the white scene to grey, neon behind the
headline, a poster that looks different from the live scene.

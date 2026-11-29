---
name: FLORESTA
description: A cinematic walk into one photographic forest, from its sunlit edge to the mist beyond.
colors:
  ground: "#050806"
  canopy: "#0d1610"
  fir: "#1b2a1f"
  moss: "#4f6140"
  lichen: "#c4cdb8"
  mist: "#e9ece4"
  sun: "#d8c48a"
  ink: "#0d1610"
  mist-field: "#d9ded6"
typography:
  display:
    fontFamily: "'Bodoni Moda', 'Bodoni 72', 'Didot', Georgia, serif"
    fontSize: "17.2vw"
    fontWeight: 500
    lineHeight: 0.86
    letterSpacing: "0em"
    fontVariation: "opsz auto (font-optical-sizing: auto)"
  headline:
    fontFamily: "'Bodoni Moda', 'Bodoni 72', 'Didot', Georgia, serif"
    fontSize: "clamp(2.75rem, 1.6rem + 4.6vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
    fontVariation: "opsz auto (font-optical-sizing: auto)"
  title:
    fontFamily: "'Bodoni Moda', 'Bodoni 72', 'Didot', Georgia, serif"
    fontSize: "clamp(1.1875rem, 1.1rem + 0.45vw, 1.4375rem)"
    fontWeight: 500
    letterSpacing: "0.01em"
  body-large:
    fontFamily: "'Albert Sans', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(1.1875rem, 1.1rem + 0.45vw, 1.4375rem)"
    fontWeight: 300
    lineHeight: 1.5
  body:
    fontFamily: "'Albert Sans', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Albert Sans', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(0.8125rem, 0.79rem + 0.1vw, 0.875rem)"
    fontWeight: 500
    letterSpacing: "0.02em"
rounded:
  none: "0px"
  focus: "2px"
spacing:
  gutter: "clamp(1.25rem, 0.7rem + 2.6vw, 3.5rem)"
  s: "clamp(1rem, 0.9rem + 0.5vw, 1.5rem)"
  m: "clamp(1.75rem, 1.4rem + 1.6vw, 3rem)"
  l: "clamp(3.5rem, 2.4rem + 5vw, 8rem)"
  xl: "clamp(6rem, 3.8rem + 10vw, 14rem)"
components:
  nav:
    textColor: "{colors.mist}"
    typography: "{typography.label}"
    padding: "clamp(1rem, 0.7rem + 1.2vw, 1.75rem) {spacing.gutter}"
  nav-ink:
    textColor: "{colors.ink}"
  nav-home:
    typography: "{typography.title}"
  scroll-cue:
    textColor: "{colors.lichen}"
    typography: "{typography.label}"
    height: "44px"
  scroll-cue-hover:
    textColor: "{colors.mist}"
  return-link:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "44px"
  skip-link:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "0.6rem 1rem"
  plate:
    backgroundColor: "{colors.canopy}"
    rounded: "{rounded.none}"
---

# Design System: FLORESTA

## Overview

**Creative North Star: "The Walk Inward"**

FLORESTA is one continuous walk into a single forest: the sunlit edge, the threshold, light through a gap between trunks, the descent from canopy to floor, and the bright mist beyond. Photography is the ground of every scene, never a picture inside a layout. The interface recedes to a hairline nav, a few quiet sentences and one oversized wordmark whose letters stand in the photograph like trunks.

The system is dark and low-density. Near-black greens hold every scene; type sits on graded photographs behind soft shade gradients, never in boxes. A high-contrast Didone (Bodoni Moda, optical sizing on) carries the voice: thick stems read as trunks, hairlines as mist. A light geometric sans (Albert Sans) carries the few lines of prose and the navigation. Only the final scene inverts, setting ink on bright mist.

Motion is the material that makes the place inhabited: a slow eyes-adjusting reveal, scroll-scrubbed depth, and continuous ground mist. It is opt-in. Every scene is laid out static first and reads complete without script or with reduced motion.

The page is written in Brazilian Portuguese (`lang="pt-BR"`), and its section anchors follow the copy: `#inicio`, `#limiar`, `#luz`, `#profundidade`, `#nevoa`.

**Key Characteristics:**
- Full-bleed, graded forest photographs as the surface of every scene; no flat panels between them except the ground-black threshold and footer.
- One serif voice for headings and marks, one light sans for prose and controls.
- Legibility from soft shade gradients built on the ground colour, not from boxes or cards.
- Square, unframed image edges; the only lines are 1px hairlines that move or underline.
- Motion opt-in via a `.motion` class set before first paint; reduced motion renders the final static layout.

## Colors

A forest at dusk: shadow black and deep greens, pale mist-and-lichen text, and one muted sun gold held back for small points of light.

### Primary
- **Mist White**: the primary text colour on every dark scene (headings, wordmark, nav, lede on the threshold), and the background of the skip link. Also the source colour of the 1px hairlines at 18 to 22% alpha.

### Secondary
- **Pale Lichen**: secondary text. Ledes and scene notes under the display lines, the scroll cue at rest, the footer, and the selection highlight.

### Tertiary
- **Low Sun Gold**: the one warm accent. Keyboard focus rings, the depth gauge's position mark, and the dust motes drifting in the light shafts, which are drawn in the gold itself. Never a fill, never body text.

### Neutral
- **Forest-Shadow Black** (ground): page background, threshold and footer fields, the hero's opening veil and walk-in dim, and, as RGB channels (`--shade: 5 8 6`), the base of every scrim gradient.
- **Canopy Green**: the placeholder colour behind every photograph (hero frame, plates, light aperture, strata) so an undecoded image shows deep green, not black or white.
- **Fir Green**: scrollbar thumb; the mid-dark step of the ramp.
- **Moss Green**: the grading target the photographs are pulled toward; present in the palette as the mid-tone the imagery reads as, rarely painted as a flat colour.
- **Ink** (same value as Canopy Green): text set on bright mist in the closing scene, and the nav when it passes over that scene.
- **Mist Field** (#d9ded6): the placeholder behind the closing photograph, so the bright scene never flashes dark while its image decodes.

### Named Rules
**The Shade Is Ground Rule.** Every scrim, text pool and dim is the ground colour at an alpha (`rgb(var(--shade) / a)`), never a neutral grey or pure black. Shadows in this forest are green-black.

**The Small Sun Rule.** The gold appears only as points: a focus ring, a 7px gauge mark, motes of dust in a light shaft. Its rarity is what makes it read as light.

## Typography

**Display Font:** Bodoni Moda, self-hosted variable with the `opsz` axis (with Bodoni 72, Didot, Georgia)
**Body Font:** Albert Sans, self-hosted variable 300 to 600 (with Segoe UI, system-ui)

**Character:** A Didone of extreme contrast against a soft, low-weight geometric sans. The serif speaks in a few large words; the sans whispers the rest.

### Hierarchy
- **Display** (500, 17.2vw desktop and 16.8vw under 37.5em, line-height 0.86, tracking 0): the eight-letter FLORESTA wordmark only, sized so its letters fill the width between the gutters. Spans edge to edge across the hero's foot, letters spaced by `justify-content: space-between`, each clipped in its own mask for the reveal.
- **Headline** (400, display-l clamp 2.75rem to 6rem, line-height 1.02 / 1.0 on strata titles, -0.02em, balanced wrap): scene headings ("Uma floresta não é uma paisagem.", "A luz chega tarde.", "Copa"). Measures held short (9 to 11ch).
- **Title** (500, step-1, serif): the "Floresta" home link and footer mark. Drops to step-0 on phones.
- **Body Large** (300, step-1, line-height 1.4 to 1.55): ledes and scene notes, measure 30 to 36ch, usually in Pale Lichen.
- **Body** (400, step-0, line-height 1.6): base text and the closing "Voltar à orla da mata" link (500). Paragraphs use `text-wrap: pretty` so no line ends on a lone word.
- **Label** (500, step--1, +0.02em, sentence case): nav links, scroll cue, depth gauge, skip link, footer.

### Named Rules
**The Optical Size Rule.** Bodoni Moda always renders with `font-optical-sizing: auto`, so its hairlines stay fine at display sizes and hold up at smaller ones. Never fake the display cut with a static weight.

**The Few Words Rule.** Serif lines are short statements of one to six words. Anything longer is set in the light sans.

## Layout

The page is a sequence of full-viewport scenes (100svh, minimum 34rem) separated by one editorial interlude. With motion on, the hero, light and depth scenes become tall scroll tracks (175svh, 280svh, 380svh) whose frames stick to the top while the scene plays; without motion the same markup stacks as ordinary sections.

Horizontal rhythm comes from one fluid gutter (`spacing.gutter`) used for every scene's side padding, the nav, the hero copy and the footer. Vertical rhythm uses four fluid steps (s, m, l, xl); the threshold opens with xl above and l below.

The threshold is the one grid scene: 12 columns at 64em and up (text in columns 2 to 6, a 2:3 tall plate in 7 to 11, a 3:2 wide plate in 1 to 7 overlapping beneath), 8 columns below 64em (tall plate 4:5, wide plate shifted right and pulled up over it), and under 37.5em the wide plate bleeds off the right edge. Text in photographic scenes anchors to an edge, never the centre: hero copy bottom-left with the cue bottom-right, light copy bottom-left, strata copy descending top, middle, then bottom-right past centre on desktop, the close top-left.

Phones (`max-aspect-ratio: 2/3`) receive dedicated portrait crops framed on their subject, centred with `object-position: 50% 50%`, and graded darker than their landscape frame where the crop keeps its brighter part (the understory); landscape-only frames use `orientation` sources instead. Touch targets in the nav, cue and return link hold a 44px minimum.

## Elevation & Depth

Depth is photographic and atmospheric, not shadowed. Scenes layer as planes: photograph, shade gradient, canvas motes, copy, WebGL mist, then the dim and veil used by motion. Legibility comes from stacked linear and radial gradients of the ground colour placed where the words sit. There are no drop shadows on surfaces.

### Shadow Vocabulary
- **Text glow** (`text-shadow: 0 1px 18px rgb(5 8 6 / 0.6)`; gauge labels `0 1px 12px rgb(5 8 6 / 0.85)`): a soft dark halo under light text that sits directly on bright photograph.
- **Strata text glow** (body `text-shadow: 0 1px 14px rgb(5 8 6 / 0.75)`; titles `0 1px 24px rgb(5 8 6 / 0.45)`): a soft, barely offset halo under the depth scene's words, on top of the layer's scrim.
- **Mark halo** (`box-shadow: 0 0 0 3px rgb(5 8 6 / 0.55)`): the ring around the gold gauge mark so it separates from foliage.

### Named Rules
**The Scrim Belongs To The Layer Rule.** The legibility shade lives on the scene layer, not on the photograph, so it stays put while the image scales and is never re-rasterised with it.

**The Placement Shade Rule.** Each scrim is shaped to where its words sit (a radial pool at the top-left plus a light top band for the canopy, from the left for the understory, from the bottom-right for the floor). When the words move on phones, the shade moves with them: the canopy's pool drops below the gauge, and the understory gets a wider, stronger radial across mid-frame. A uniform full-frame darkening is not used for legibility; flat ground fills (the hero's veil and dim) exist only as scene transitions.

**The Smoothstep Feather Rule.** A shade that moves across a photograph ends in a smoothstep feather, not a two-stop fade: the Light scene's sides step 0.8, 0.72, 0.52, 0.28, 0.08, 0 across `clamp(3rem, 1.5rem + 6vw, 9rem)`, so the seam has no visible edge.

## Shapes

Square everywhere. Photographs and plates have hard, unrounded edges (0px) and no frames or borders; plates are revealed by an upward clip-path wipe. The only curves are the 7px gold gauge dot and the 2px corner on focus rings. Lines are single 1px hairlines in Mist White at low alpha (the scroll cue track, the gauge track) or text underlines (1px, 0.28em offset).

## Components

### Navigation
- **Style:** fixed, transparent bar across the top with gutter padding; serif "Floresta" home link left, three sans section links right (Luz, Profundidade, Névoa), spaced by a fluid gap.
- **Shade:** a ground gradient from 55% alpha to transparent runs behind it and 2.5rem below, so it reads over any photograph.
- **States:** links rest at 78% opacity; hover and the current section (`aria-current="location"`) go to full opacity and draw a 1px underline in from the left (0.5s, ease-out).
- **Behaviour:** past the first scene it slides up out of view while scrolling down and returns on scroll up or keyboard focus. Over the bright closing scene it switches to Ink and drops its shade.

### Scroll Cue
- **Style:** label-size Pale Lichen text beside a 1px by 2.75rem hairline track; a Mist White segment travels down the track every 2.8s when motion is on. Hover lifts the text to Mist White.
- **Phones:** the label turns vertical and stacks above a shorter line.

### Plates
- **Style:** unframed photographs on a Canopy Green placeholder, square edges, fixed aspect ratios (2:3, 3:2, 4:5 by breakpoint), overlapping one another in the threshold grid.
- **Motion:** clip-path wipe from the bottom (1.9s, expo.inOut) with the image settling from 1.32 scale; the two plates then drift at different parallax rates.

### Return Link
- **Style:** Body weight 500 in Ink on the bright mist, underlined at 35% Ink alpha; hover takes the underline to full colour; focus ring switches to Ink.

### Credits (footer)
- **Style:** closing credits on the ground colour. The study's mark and one line sit on the left; on the right, a `<dl>` colophon sets each role (Label, Pale Lichen) beside its value on a shared baseline, with rows aligned through `subgrid`. Author and organization names take the Title role in Mist White with a 30% Mist underline; members follow as a wrapping row of sans links at Body size, each 40px tall; the photography credit stays in Label prose.
- **Layout:** side by side at 64em and up; below that the colophon drops under the mark and keeps its two columns down to 320px. No stacked labels above names, no avatars, no icons.
- **States:** links lift to Mist White with a full-colour underline on hover; the gold focus ring applies.

### Depth Gauge (signature)
- **Style:** a 1px track beside the three strata names in Label type, a 7px Low Sun Gold dot with a ground-colour halo marking scroll depth, a radial pool of shade behind it. Inactive names sit at 74% opacity, the current one at 100%. Shown only when motion is on; vertically centred at the right gutter on desktop, top right on phones.

### Wordmark (signature)
- **Style:** the Display role, Mist White, standing across the foot of the hero with ground mist drawn over its feet. Each letter is its own clip mask. With motion, letters rise in on a 0.085s stagger, then part sideways from the centre and scale up as the visitor scrolls in.

## Do's and Don'ts

### Do:
- **Do** set every photograph full-bleed or as a large unframed plate, graded toward the moss-and-shadow curve in `scripts/optimize-images.mjs` before it ships.
- **Do** build legibility from ground-colour gradients shaped to the copy's position (`rgb(var(--shade) / a)`).
- **Do** lay out every scene static first; put sticky frames, initial hidden states and canvases behind `.motion` so reduced motion and no-script render the final layout.
- **Do** ship a portrait crop for any full-bleed photograph that phones will see, served with `<source media="(max-aspect-ratio: 2/3)">`, and give it its own darker grade when the crop keeps a brighter part of the frame than the landscape grade assumes.
- **Do** keep Low Sun Gold to points of light: focus rings, the gauge mark, motes.
- **Do** use the `--ease-out` curve (`cubic-bezier(0.16, 1, 0.3, 1)`) for CSS state transitions and long expo/power eases (1.4 to 3.6s) for reveals.

### Don't:
- **Don't** put content in cards, bordered boxes, chips or icon tiles; the only lines are moving or underlining 1px hairlines.
- **Don't** round photograph corners or frame them.
- **Don't** use CSS, SVG or gradient stand-ins for trees or forest; the forest is photographic.
- **Don't** buy legibility with a flat full-frame overlay or a neutral grey/black scrim; flat ground fills are for scene transitions only.
- **Don't** set long text in the Didone or short display statements in the sans.

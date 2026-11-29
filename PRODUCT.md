# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite (vanilla ES modules, no UI framework) with GSAP + ScrollTrigger for motion and Lenis for smooth scrolling. Confirmed by the user. Image optimization runs at author time through a dev-only `sharp` script; nothing image-related ships as runtime code.

## Users

People evaluating a frontend developer's portfolio: art directors, design leads, hiring engineers and fellow developers. They arrive curious, usually on a laptop or a phone, and judge within seconds whether the craft (imagery, typography, motion, performance) is exceptional.

## Product Purpose

FLORESTA is a single-page visual showcase, not a commercial site. It exists to demonstrate premium, cinematic frontend craft through one subject: a real, lush, atmospheric forest. It is published as a public repository and portfolio piece for its author and the author's GitHub organization, both credited in the footer. Success means a visitor remembers the experience and reads it as professional-grade work by a capable team.

## Positioning

The forest itself is the interface. The photography is the ground of every section rather than an illustration inside a layout, and motion is used to make the place feel inhabited (light, mist, depth), not to decorate components.

## Operating Context

Viewed in modern desktop and mobile browsers, often linked from a portfolio or a social post. No accounts, forms, commerce or data. Visitors scroll through it once, possibly twice.

## Capabilities and Constraints

- Four movements: immersive full-screen hero; short atmospheric introduction with a large photographic composition; one or two sections on light, vegetation and depth; minimal closing section and footer.
- Copy stays minimal. No cards, dashboards, pricing, testimonials or SaaS components.
- The forest must be photographic. No CSS/SVG geometric trees, polygon forests, gradient stand-ins or cheap illustration.
- Must respect `prefers-reduced-motion`, avoid horizontal overflow and layout shift, and perform on mid-range phones.
- The brief referenced a "supplied reference image"; none was supplied in the workspace, and the user chose to proceed from the written description.

## Brand Commitments

Name: FLORESTA (the original brief said FOREST; the user chose the Portuguese name when the page was translated). All copy is Brazilian Portuguese. Brief-pinned visual direction (user confirmed it as fixed): dark forest greens, deep blacks, muted earthy tones, subtle natural highlights; sophisticated typography with excellent contrast; full-screen cinematic hero with oversized elegant FLORESTA typography, minimal navigation and one short supporting sentence.

## Evidence on Hand

- Photography: Unsplash photographs used under the Unsplash License, sources listed in `CREDITS.md`. Photographer names were not verified, so none are claimed.
- No facts, statistics or claims about a real forest, park or organization are part of the product; do not invent any.
- The footer credits the author's GitHub profile and organization using only names and handles the user supplied; nothing about them beyond that is claimed.

## Product Principles

1. The environment leads; interface recedes.
2. Every section earns its place with a distinct visual idea (light, depth, atmosphere), never filler.
3. Motion makes the place feel alive and is always interruptible, subtle and optional.
4. Real material only: real photographs, real type, no stand-ins.
5. Craft is shown in the details: performance, accessibility and responsiveness are part of the showcase.

## Accessibility & Inclusion

WCAG 2.2 AA contrast for all text over imagery (scrims where needed), full keyboard reach with visible focus, a meaningful reduced-motion mode that renders every section in its final readable state, and descriptive alt text for each photograph.

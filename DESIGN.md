---
name: History in Cards
description: A curator's card catalogue for the heritage of northern Iraq, with warm paper, ink rules and collectible cards.
colors:
  ink: "#20231a"
  olive-ink: "#3d4528"
  sand: "#d9d2b0"
  paper: "#f2eedc"
  paper-raised: "#f9f6e8"
  desk: "#e2dabb"
  card-paper: "#f8f5e4"
  earth: "#7a7552"
  earth-text: "#5a5738"
  brown: "#a8946a"
  saffron: "#c28a1a"
  saffron-deep: "#8a5a00"
  dark-paper: "#14160f"
  dark-paper-raised: "#1c1f15"
  dark-sand: "#262a1c"
  dark-ink: "#ece7d0"
  dark-earth-text: "#b8b08a"
  dark-saffron: "#e0b04f"
typography:
  display:
    fontFamily: "Newsreader, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontWeight: 500
    letterSpacing: "-0.01em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.14em"
rounded:
  sm: "2px"
  md: "3px"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3rem)"
  max-width: "80rem"
  header-height: "4rem"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0.7rem 1.4rem"
    height: "2.75rem"
  button-ink-hover:
    backgroundColor: "{colors.saffron-deep}"
  button-sand:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.7rem 1.4rem"
    height: "2.75rem"
  heritage-card:
    backgroundColor: "{colors.card-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
---

# Design System: History in Cards

## Overview

**Creative North Star: "The Archive Drawer"**

The interface is a curator's card catalogue. The page is warm paper, ruled with hairlines, set in a serif for names and a quiet sans for reading. The cards are the objects: you pull one out, flip it and file it into a deck. Everything around the cards stays flat and calm so that the cards, and the photographs on them, carry the weight.

The mood is archival, tactile and trustworthy. Mono labels in capitals read like catalogue stamps. Saffron appears the way a rubric does in a manuscript: rarely, and only where attention is wanted. The palette character is olive and saffron. Earth tones and olive-ink sit on paper by day and drop into deep green-black by night.

**Key Characteristics:**
- Paper and ink first. Flat, ruled interface; physical depth reserved for cards, decks and lightboxes.
- Three voices: serif for names, sans for reading, mono for catalogue labels.
- Cards scale with their own width (container queries), so one card works from 9rem to 30rem.
- Light and dark themes share one structure; cards and decks always keep the base paper palette.
- Arabic and English are both first-class, so layout must hold under RTL.

## Colors

Earthen and mineral: sand, paper and clay against olive-ink, with one hot accent.

### Primary
- **Saffron** (#c28a1a): decorative accent only: link underlines, brand mark tint, ornaments.
- **Deep Saffron** (#8a5a00): the accent for text, hover and focus on paper. Tuned to meet AA contrast.

### Secondary
- **Olive Ink** (#3d4528): fixed dark bands and structural surfaces that stay dark in both themes.
- **Ancient Brown** (#a8946a): card ornaments and the diagonal rule pattern.

### Neutral
- **Archive Ink** (#20231a): text, rules and the primary button.
- **Paper** (#f2eedc): the page. **Raised Paper** (#f9f6e8): panels and overlays.
- **Card Paper** (#f8f5e4): the card face, always with grain.
- **Sand** (#d9d2b0): image placeholders and quiet fills. **Desk** (#e2dabb): the surface cards rest on.
- **Earth** (#7a7552) and **Earth Text** (#5a5738): secondary text. Use Earth Text for any text on paper.
- **Dark theme:** Dark Paper (#14160f), Raised (#1c1f15), Sand (#262a1c), Ink (#ece7d0), Earth Text (#b8b08a), Saffron (#e0b04f).

### Named Rules
**The Rubric Rule.** Saffron is a rubric: it marks one thing at a time. It is never a large fill or a background.
**The Physical Palette Rule.** Cards, card backs, decks, the footer, lightboxes and embeds reset to the base paper palette in dark mode. They are objects, not themed surfaces.

## Typography

**Display Font:** Newsreader (with Iowan Old Style, Palatino Linotype, Georgia)
**Body Font:** IBM Plex Sans (with system-ui)
**Label/Mono Font:** IBM Plex Mono (with ui-monospace, Consolas)

**Character:** A literate serif for site names and headings, set against a sober grotesque for reading and a typewriter mono for archive codes and labels. It reads as a catalogue, not a brochure.

### Hierarchy
- **Display** (serif, 500, -0.01em): brand, page and site titles.
- **Body** (sans, 400, 1rem, 1.55): descriptions and reading text.
- **Label** (mono, 0.75rem, 0.14em, uppercase): eyebrows, archive numbers, type and rank stamps.
- **Card text** is sized in container units, `clamp()` ranges keyed to card width. Slots never wrap; long values end in an ellipsis with the full text in a title attribute.

### Named Rules
**The Three Voices Rule.** Serif names things, sans explains them, mono catalogues them. Do not swap roles.

## Layout

A centered container, `min(100% - 2 × gutter, 80rem)`, with a fluid gutter (`clamp(1.25rem, 4vw, 3rem)`). The header is sticky at 4rem and scroll anchors offset by it. Layouts collapse at 62rem, 48rem, 40rem and 30rem. Cards keep a fixed 5 / 7.4 ratio so rows of cards stay aligned. Buttons and links keep a 2.75rem minimum target.

## Elevation & Depth

Flat by default. The interface uses hairline rules (`rgba(32, 35, 26,0.2)`) and tonal paper steps, not shadows. Depth belongs to physical objects: cards, decks and lightboxes.

### Shadow Vocabulary
- **Card rest** (`0 1px 0 rgba(32, 35, 26,0.2), 0 12px 18px -14px rgba(32, 35, 26,0.5)`): a card lying on the desk.
- **Card lifted** (`0 1px 0 rgba(32, 35, 26,0.2), 0 18px 22px -16px rgba(32, 35, 26,0.55)`): hover and focus.

### Named Rules
**The Flat Interface Rule.** Panels, buttons and inputs carry no shadow. If a shadow appears, the thing is an object you can hold.

## Shapes

Near-square corners: 2px on controls and panels, 3px on cards. Pills (999px) and circles appear only on small markers and chips. Cards use a double-line frame: an outer hairline border, an inset frame and a diagonal ornament band. Card tier is marked by a reserved 3px double rule so every tier keeps the same header height.

## Components

### Buttons
- **Shape:** squared (2px), 2.75rem tall, 600 weight, 0.02em tracking.
- **Ink:** ink fill, paper text. **Hover:** fill and border shift to Deep Saffron.
- **Sand:** sand fill, ink text. **Hover:** raised paper.
- **Disabled:** 55% opacity with a progress cursor.

### Links
- Underlined at 1px, offset 0.3em, with a saffron underline colour and a trailing arrow that nudges 3px on hover.

### Heritage Card (signature)
- A paper card with grain texture and a double-line frame. Rows: header (archive number and type), ornament band, image window, title, category, place and period, footer.
- Card type (Type 1 newest to Type 5 oldest) changes border, ornament and emblem, never the layout.
- Hover lifts the card; motion respects reduced-motion and the `data-motion` setting.

### Navigation
- Sticky paper header with a bottom hairline. Serif brand with a saffron mark. Links have a 2px underline that appears on hover.

## Do's and Don'ts

### Do:
- **Do** use Deep Saffron (#8a5a00), not the lighter saffron, for any text or focus ring on paper.
- **Do** keep `:focus-visible` as a 2px Deep Saffron outline with a 3px offset.
- **Do** keep the card layout identical across types. Vary border, ornament and emblem only.
- **Do** test every layout in Arabic RTL and English, and in light and dark.
- **Do** honour reduced motion and the `data-motion` setting.

### Don't:
- **Don't** put shadows on panels, buttons or inputs. Shadow belongs to cards and decks.
- **Don't** theme the cards. They keep the base paper palette in dark mode.
- **Don't** use saffron as a large fill, or use more than one saffron emphasis in a view.
- **Don't** use thick one-sided accent borders. `history.css` (line 10) carries a 2px left rule that should be reviewed.
- **Don't** round corners beyond 3px on panels and cards.

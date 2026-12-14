# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

General public and students, in Iraq and abroad, who explore the heritage of northern and central-northern Iraq out of curiosity or for learning. They browse, search, follow the map, and open a site to read about it. Researchers may also use the sources and credits, but they are not the primary audience (inferred from the repository; not confirmed).

## Product Purpose

An interactive digital heritage platform for historical and archaeological sites in targeted Iraqi governorates. Each documented site is a Heritage Card, grouped into thematic decks and tied to an interactive map, with galleries, history, sources and, where available, 3D models and digital documentation. Success means people discover and learn about sites they did not know, and can trust what they read.

## Positioning

A record of lost heritage. Destroyed, lost, severely damaged, disappeared and reconstructed sites are tracked with their exact status, never treated as one category (the Lost Heritage Deck). Other repository claims (not confirmed as the differentiator): sites are age-typed cards (Type 1 newest to Type 5 oldest) in collectible decks, and the map counts come from data, not manual entry.

## Operating Context

"Design once, populate from data": one reusable Card component and one reusable Site page (`/sites/<slug>`) fill from the dataset. Sections show only when data exists (for example has3D, videos). Card Type (site age) and Deck (collection) are separate systems, and a card can belong to several decks. Planned decks: governorate, UNESCO, Lost Heritage, Our Work, and later thematic decks.

## Capabilities and Constraints

- Stack: React 19, Vite, Leaflet with marker clustering, Google model-viewer. Static build.
- Each card carries English and Arabic names, governorate, city, short description, card type, available digital assets, and a link to details.
- Features: archive browsing, search and filters, random discovery, map by governorate, decks, site pages, timeline, civilization emblems, preservation stories, media search.
- Languages: Arabic and English, with RTL support (confirmed). An i18n check exists in the repository.
- Release: 1.0.0-rc.1, local candidate. 34 approved heritage records. Hosting and the public domain are not chosen.
- The exact governorate list is not finalized, and the platform must extend to more governorates without redesign.

## Evidence on Hand

- About 3,600 optimized site images in `public/images/sites/` (AVIF, WebP, JPEG).
- Structured site records, citations and image credits (per `docs/RELEASE.md`).
- Design and QA notes in `docs/`.
- Not on hand: completed field projects or verified 3D models for every site. Future work must not imply them.

## Product Principles

- Design once, populate from data: no per-site hand-built pages and no manually entered counts.
- Be exact about status: record the precise condition of a site (lost, destroyed, reconstructed) and never merge them.
- Show only what is documented: unavailable resources get honest unavailable states, not placeholders that imply otherwise.
- Sources and credits stay with the content they support.

## Accessibility & Inclusion

Arabic and English are both first-class, with correct RTL layout. No further standard has been confirmed.

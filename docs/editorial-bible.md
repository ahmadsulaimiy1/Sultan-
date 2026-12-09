# Sultan Hanafi Royal Schools: Editorial & Design Bible

**Version 2.1 · December 2026 · Status: governing document for the public website rebuild**

> **The brief in one line:** keep the luxury, cut the noise. The site's
> sophistication (crest, gold, ceremonial capitals, seals, formal register)
> stays and is raised. What goes is template wording, AI embellishment,
> repetition and length.
>
> Version 2.0 (earlier the same week) overcorrected toward plain
> minimalism and retired the ceremonial devices. 2.1 restores them, with
> rules for using them sparingly.

This replaces version 1.0 (still in git history at commit `e331aee`). Where any
other document in `docs/` disagrees with this one about the public website's
copy, colour, layout or page structure, this one wins. That includes
`full-menu-editorial-bible.md`, `shrs-design-system.md` and
`site-architecture.md`. It does not govern the
certificate, letterhead, prospectus or portal documents. They keep their own
bibles.

The header and footer are out of scope for the rebuild. They keep their
structure and links and are only recoloured to the new palette (§5.1).
Everything between them is rebuilt.

---

## 1. The verdict

The site is not short of content or effort. It is short of editing. Every
problem below comes from the same habit: adding a layer instead of choosing.

**It is too long.**
- 36 English pages carry about 33,000 visible words. The policies page alone
  has 8,158, the About page 4,116, Academics 2,713 and Admission 2,161.
- Before the December trim, the homepage had 21 sections and was
  21,500 px tall (24 screens). After the trim it is still 12,000 px. The
  header and notice bars take the first 1,100 px before any content appears.
- The same facts are repeated many times. The five-stage admission process
  appeared three times on the old homepage and again on `/admission/`. "Five
  institutions, one board, one standard" appeared in at least six places.
  "Muslims and non-Muslims, sons and daughters, alike" appeared in four.

**It sounds written by a machine.** The copy reaches for weight it hasn't
earned. Real lines from the site:

| Line on the site | What a parent hears |
|---|---|
| "A conglomerate of nursery, primary, secondary… delivering the best hybrid education in Lagos, in a secure, serene, and dignified environment." | An advertisement |
| "CLEVER is not a slogan on a wall." | A slogan on a wall |
| "A school should be judged on what it can show, not on what it can say." | A speech |
| "This is a large institution with a great deal published about it. Rather than ask you to find your way through all of it…" | The site admitting it is hard to use |
| "Founded in July 2016 and inspected against itself ever since." | Nothing |
| "What a school looks like on an ordinary day is the truest thing it can publish about itself." | An essay |
| "Handed over in front of everybody, as it should be." | A caption trying to be literature |
| "Visit the Governance Headquarters" | A government office |

The habits behind them are easy to name: "not X but Y" sentences, three-part
slogans ("one board, one standard, one record"), headings in "The Noun,
Adjectived" form ("The Institution, Measured"), em-dash asides, and sentences
that explain why the page is designed as it is. The HTML source carries the
same voice in long essay comments. The homepage had about 40 lines of them in
the hero alone.

**It looks crowded, not luxurious.** The ceremonial vocabulary of version 1.0
is right for this school: the crest, seals, gilt hairlines, Cinzel capitals,
the CLEVER monogram, ledger-style directories. The problem is quantity and
company. The same devices are stacked in every section, beside explanatory
paragraphs, tinted panels and widgets, so none of them gets room to look
expensive. Luxury needs space. A gilt frame around one great photograph
reads as prestige. Gilt frames around twenty cards read as a template. On
top of that sit seven
colour liveries and a Personalisation Centre with options for grain, cursor
light, motes, parallax, letterpress, ornament, corners and depth.

**The colour story never settled.** Coffee brown and cream (v1.0), then
"platinum white", then oxblood, then "elegant red": four palette passes in
2026. Each was layered on top of the last with overrides, not replaced. The
default livery is generated from about 330 RGB tokens. The homepage loads
22 stylesheets (1.09 MB of CSS) and about 36 scripts (500 KB of JS). Of that
CSS, 234 KB is `brand.css`, which has 38 `!important` rules. That is why every
colour change has been slow and partial.

**The documentation has the same problem.** `docs/` holds over 140 files and
at least seven separate "bibles". Nobody can follow all of them, so nobody
follows any.

**The December homepage trim was a trim, not a redesign.** It cut the copy
and fixed the worst colours, but it kept every old component and every old
stylesheet. It was a stop-gap, and this bible replaces it.

---

## 2. What we are building

A school website that a parent in Ikorodu, a diaspora parent in London and an
inspector can each use in under a minute, and that looks like the most serious
school in Lagos.

Seven rules sit above everything else in this document.

1. **White is the page.** Pure `#FFFFFF`. No ivory, cream, parchment, milk,
   pearl or "warm white". No tinted section backgrounds.
2. **Red is the brand.** One true, bright, confident red, used with intent.
   No coffee brown. No burgundy. No oxblood. No bronze.
3. **Gold is real or absent.** One metallic gold, used for the crest, fine
   rules and large numerals. Never pale yellow, never a blurred gradient,
   never body text.
4. **Say it once.** Every fact lives on one page. Other pages link to it.
5. **Show, don't claim.** A photograph, a number or a name instead of an
   adjective. "Prestigious", "world-class" and "excellence" never appear in
   our copy. The site should look prestigious instead.
6. **Keep the luxury, give it room.** The crest, seals, gilt rules,
   ceremonial capitals and monogram stay. Each section gets one of them, in
   generous white space, not all of them at once.
7. **Fewer sections, each richer.** A page loses repetition and filler, not
   finish. Every section that survives is built to a higher standard than
   today.
8. **One way to do each thing.** One button style, one card style, one
   heading style. Richness comes from craft (photography, gold, type,
   ornament), not from many competing components.

"Flashy" in this bible means striking and expensive, not busy:
- full-bleed photography framed with a gilt hairline
- display type at 64–96 px with Cinzel capitals above it
- one full-width red band per page, with the crest watermarked in gold
- metallic gold numerals and seals on red
- slow, ceremonial motion: a gilt rule drawing in, the crest settling into
  place, photographs easing in

It does not come from glows, grain, motes, cursor lights, pale-gold washes,
counters, or explanation.

---

## 3. Voice

### 3.1 How we write

- **Write to one parent.** Use "you" and "your child". Use "we" for the school.
- **Short sentences.** Average under 16 words. No sentence over 25.
- **Formal, not ornate.** The register is that of a distinguished school
  writing to a family: courteous, precise and calm. It is never chatty, and
  never inflated. Write "start", not "commence".
- **Specific beats impressive.** "Ijazah in 24 to 36 months" beats "a
  transformative Qur'anic journey".
- **No explaining the website.** Never write "on this page", "below you will
  find", "rather than ask you to…".
- **Headings say what is there,** with dignity. Use "Admission", not
  "Ready to Start Your Journey". Keep them short: two to five words.
- **One idea per paragraph,** and at most three sentences.
- **Links name their destination.** "Admission requirements →", never
  "Read more" or "Learn more" alone.
- **Arabic, Yorùbá and French are written, not translated word for word.**
  See §8.

### 3.2 Banned

These words and patterns do not appear in public copy:

- **Words:** world-class, excellence (except in the school motto if it is the
  real motto), prestigious, premier, flagship, holistic, journey, ecosystem,
  headquarters, conglomerate, transformative, unparalleled, state-of-the-art,
  nurturing environment, serene, dignified, truly, genuinely, simply,
  seamlessly, at the heart of, more than just, rich heritage, living
  institution, cutting-edge.
- **Patterns:**
  - "not X, but Y" and "not merely X"
  - triplets: "one board, one standard, one record"
  - "The Noun, Adjectived" headings
  - rhetorical questions in headings
  - em-dash asides (use a full stop)
  - sentences that start with "Because" to justify a design
  - "as it should be"
- **In the HTML:** comments longer than two lines. The reasons for a decision
  belong in a commit message, not in the page.

### 3.3 Before and after

| Before | After |
|---|---|
| A conglomerate of nursery, primary, secondary, Islamic & Arabic, and Qur'anic institutions, delivering the best hybrid — Islamic and secular — education in Lagos, in a secure, serene, and dignified environment. | Five schools in Ikorodu, Lagos. The Nigerian curriculum and Islamic education, taught together from age two. |
| Mission, Vision & the CLEVER Standard / CLEVER is not a slogan on a wall… | Our values: Creativity, Leadership, Engagement, Versatility, Ethics, Reliability. |
| Where Your Child Enters, And How Far It Runs | Which school is right for your child |
| The Questions Families Put To Us Most | Questions |
| Join Our Family | Visit us |
| Visit the Governance Headquarters → | Governance → |

### 3.4 Length budgets

Visible words, excluding header and footer. A page over budget does not ship.

| Page type | Budget |
|---|---|
| Homepage | 550 |
| Section landing (Schools, About, Student life) | 600 |
| One school | 700 |
| Admission | 900 including FAQ |
| Contact | 250 |
| News item | 400 |
| One policy | as long as the policy needs, on its own URL |

---

## 4. Facts register

Nothing goes on the site that is not in this register. Anything marked
**confirm** stays off the site until the owner confirms it.

**Confirmed (from the school's own published records)**
- Five schools under one Board of Governors:
  - Nursery & Primary (Basic) School, ages 2–10, day. Head Teacher Mrs. Mariam
    Tope Anofi-AbdulKareem.
  - Royal College, ages 10+, day, established 2021. Nigerian National
    Curriculum to WAEC and NECO.
  - School of Islamic and Arabic Studies, all ages. Saudi curriculum.
    Weekday Mon–Wed 2–6 pm and weekend Sat–Sun 9 am–3 pm. Principal Shaykh
    Abubakr Solah.
  - Qur'an College, day or boarding. Full memorisation to Ijazah, usually
    24–36 months. Led by Imam Ahmad Sulaimiy.
  - Online & Distance Learning School. Recognised 4 August 2026, not yet
    running a programme.
- Founder, Chairman of the Board of Governors and Head of Schools:
  Dr. Zakariya Olanrewaju Anofi, with credentials as listed on the site.
- Address: 15, Imowonla Road, AP Bus Stop, off Gberigbe Agura Road, Ikorodu,
  Lagos State.
- Phones +234 807 374 7650 and +234 807 058 6860. Email info@shroyalschools.com.
- Office hours: Mon–Wed 7:30 am–6 pm, Thu–Fri 7:30 am–4 pm, weekends
  9 am–3 pm.
- Values: CLEVER (Creativity, Leadership, Engagement, Versatility, Ethics,
  Reliability).
- Motto: "We Nurture Tomorrow's Leaders".

**Conflicting on the current site (confirm before use)**

| Fact | What the site says | Where |
|---|---|---|
| Founding year | "July 2016" on the homepage and header. "Registered December 2017" in bible v1.0. | Confirm both dates and say which is which. |
| Royal College departments | "Seven" on the homepage cards and the pathway. "Six" in the figures strip and the card meta. | Confirm the number. |
| Enrolment | "150+ students" | Confirm, and give the date of the count. |
| Principal's email | principal@shrschools.ng, a different domain from the rest | Confirm the domain is live. |

**Not published (do not invent)**
- fee schedule
- term dates
- scholarship criteria
- accreditation beyond the Nigerian and Saudi curricula
- exam results or pass rates
- staff numbers

Where a parent needs one of these, the page says "Ask admissions" and links
to WhatsApp. It does not use a placeholder block.

---

## 5. Visual system

### 5.1 Colour

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--white` | `#FFFFFF` | Every page and section background | — |
| `--ink` | `#111111` | Headings and body text | 18.9 : 1 on white |
| `--ink-2` | `#4A4A4A` | Secondary text | 8.9 : 1 |
| `--ink-3` | `#6B6B6B` | Captions and meta (small text only above 14 px) | 5.3 : 1 |
| `--rule` | `#E6E6E6` | Hairlines, card borders, field borders | — |
| `--red` | `#B0101F` | **Royal Red.** Buttons, links, active states, key words | White on it 7.1 : 1 |
| `--red-deep` | `#7A0A16` | Full-bleed red bands, button hover and pressed | White on it 11.2 : 1 |
| `--red-bright` | `#C8102E` | Small highlights only: badges, focus ring, the live dot | 5.9 : 1 on white |
| `--gold` | `#D4AF37` | **Metallic Gold.** Rules, numerals and icons on red or black | 5.3 : 1 on `--red-deep` |
| `--gold-line` | `#B8912F` | Gold on white: hairlines and the crest only, never text | 2.95 : 1 (ornament only) |
| `--black` | `#0E0E0E` | Footer only, and photo captions on dark | — |

**Proportions on any page:**
- about 85% white
- about 8% red, mostly as one band plus buttons and links
- under 2% gold
- black only in the footer

**Removed for good:**
- every coffee, espresso, bronze, burgundy, oxblood, cream, ivory, parchment,
  milk and pearl value
- the pale "champagne" gold `#E9CE8A`
- all gold gradients

The crest image keeps its own colours.

**Header and footer:** their structure and links do not change. They keep their crest, Cinzel wordmark and ornament. Their
colours move to these tokens: white header, red utility strip, black footer
with gold rules. This is a CSS change only.

### 5.2 Type

| Role | Face | Size (desktop / mobile) |
|---|---|---|
| Display (hero, red band) | Cormorant Garamond 600 | 88 / 44 px, line-height 1.02 |
| H2 | Cormorant Garamond 600 | 52 / 34 px |
| H3 | Inter 600 | 20 / 18 px |
| Body | Inter 400 | 18 / 17 px, line-height 1.6, max 64 characters per line |
| Label / eyebrow | Cinzel 600, uppercase, tracking 0.18em | 12–13 px |
| Arabic display / body | Amiri / Cairo | Same scale |

- **Cinzel is the ceremonial voice:** the eyebrow label above every section
  heading, folio numerals (I, II, III), the CLEVER monogram, seal text and
  the red band's caption. It is always uppercase, tracked at 0.18em, in
  `--red` on white or `--gold` on red. Never for sentences.
- Cormorant Garamond italic is allowed for one pull quote per page.
- Headings use title case. Labels use Cinzel capitals.

### 5.3 Layout

- 12-column grid, max width 1240 px, 24 px gutters. Full-bleed is allowed
  only for the hero photo, the red band and gallery photos.
- Section spacing: 120 px desktop, 72 px mobile.
- **At most seven sections on the homepage and six on any other page,**
  including the hero.
- **One call to action per section.** Two on the hero at most.
- No boxes inside boxes. A card is a photo plus text on white, edged with
  a 1 px gilt hairline (`--gold-line`) that brightens on hover. It has
  square corners (2 px radius) and a soft shadow only on hover.

### 5.4 Components (the only ones allowed)

| Block | What it is |
|---|---|
| **Hero** | Split: left, display heading, one line of text and two buttons; right, full-height photograph. On mobile the photo goes on top. No text on the photo. |
| **Statement band** | Full-bleed `--red-deep`. One sentence in display type, white. Optional three gold numerals with white labels. Once per page. |
| **Index** | A row or grid of photo cards (photo, name, one line, link). Used for schools, news and facilities. |
| **Split** | Photo on one side, heading plus up to 120 words on the other. Sides alternate. |
| **Steps** | A numbered horizontal sequence, up to five steps, one line each, with one button. |
| **Gallery** | One large photo plus two or four smaller ones, square-cropped, no captions over the image. |
| **People** | Portrait, name, role. One line of credentials at most. |
| **Questions** | Accordion with no more than eight questions per page. |
| **Contact strip** | Address, phone, WhatsApp, map link and a "Book a visit" button. |

**The prestige vocabulary (kept, refined, used sparingly):**

| Device | Where | Rule |
|---|---|---|
| Crest | Hero, red band (as a gold watermark at 6% opacity), footer | One full crest per page. |
| Gilt hairline | Under section headings, around the hero photo, card edges | 1 px `--gold-line`, never thicker. |
| Corner brackets | The hero photo and one feature photo per page | Gold, 28 px arms. |
| Folio numerals | Steps and section eyebrows (I, II, III) | Cinzel, red. |
| CLEVER monogram rail | About page and the homepage values block | Six Cinzel capitals with one-word meanings, gold rules between. |
| Ledger | Governance, faculty, policy index | Name · role · credential, gilt rule below each row. No avatar grids. |
| Seal medallion | Verification, admission offer, red band numerals | Gold ring, Cinzel text. |
| Drop cap | The first paragraph of the About story only | Cormorant, red. |

**Retired (they make the site look like a template or a toy):**
- the counter animation
- the testimonial carousel with one slide
- "Six ways in" cards
- the age-pathway bar chart and the admission-timing chart
- the floating mobile rail
- tinted cream panels and pale-gold washes
- grain, motes, cursor light and magnetic buttons
- dot-leader indexes (replaced by the ledger)

### 5.5 Photography

- **Photography carries the prestige.** Use real campus photographs, large
  and sharp.
- **No overlays.** No dark scrim, no red tint and no text on the image.
  Photographs are framed instead, with a gilt hairline and corner brackets on
  the hero.
- **Cropping:**
  - Hero: 4:5 portrait, or 16:9 on mobile.
  - Index cards: 4:3.
  - Gallery: 1:1.
- **Delivery:** AVIF or WebP, with the hero under 200 KB and cards under
  80 KB. Every image has width, height and real alt text.
- **Sources:** the 56 images in `assets/images/campus` and
  `assets/images/gallery` are the starting library. The 2026-04 to 2026-07
  WhatsApp images in the `shroyalschools` repository are reviewed for use.
  Choose sharp, well-lit images over recent ones.
- **The signage problem:** the building photo with painted signage is not
  used as a hero, because its lettering fights the heading. Use the
  classroom, the graduation or the laboratory.

### 5.6 Motion

- **Ceremonial entrance:** sections fade in and rise 12 px over 500 ms,
  once. Under each heading, the gilt hairline draws in from the centre over
  600 ms. The crest settles in from 96% to 100% scale over 900 ms on the
  hero only.
- **Hover:**
  - links get a red underline that draws left to right in 200 ms
  - photo cards scale the image to 1.03
  - buttons darken to `--red-deep`
- **Nothing else:** no parallax, cursor light, grain, motes, magnetic
  buttons, word-by-word reveals, counters or auto-advancing carousels. A
  single slow gold sheen across the crest on load is allowed. No other
  shimmer.
- **Reduced motion:** everything respects `prefers-reduced-motion`.

---

## 6. Architecture

### 6.1 Site map

Narrative pages drop from 36 to 14. Tools such as the portals, verification
and the adhkār and Qur'an apps are applications, not pages, and are kept
separately.

| New page | URL (unchanged where possible) | Absorbs | Budget |
|---|---|---|---|
| Home | `/` | — | 450 |
| Schools | `/academics/` | `/curriculum/`, `/faculty/` | 600 |
| Nursery & Primary | `/academics/nursery-primary/` | — | 700 |
| Royal College | `/academics/royal-college/` | Department list from `/curriculum/` | 700 |
| Islamic & Arabic Studies | `/academics/arabic-islamic-studies/` | — | 700 |
| Qur'an College | `/academics/quran-college/` | `/boarding/` | 700 |
| Online & Distance Learning | `/academics/online-distance-learning/` | `/online-courses/` | 300 |
| Admission | `/admission/` | `/academic-calendar/`, homepage FAQ | 900 |
| About | `/about/` | Mission, values, story, crest | 600 |
| Governance | `/about/governance/` | `/strategic-plan/` | 600 |
| Student life | `/student-life/` | `/facilities/`, `/gallery/` | 600 + gallery |
| News | `/announcements/` | `/press/` | list |
| Foundation | `/foundation/` | — | 400 |
| Contact | `/contact/` | — | 250 |
| Policies | `/policies/` plus one URL per policy | — | index 150 |

**Applications (outside the narrative rebuild; palette only):**
- `/portal/*`
- `/verify/` and the four `/verify-*` pages
- `/v/*`
- `/graduate-profile/`
- `/alumni-portal/`
- `/adhkar/`
- `/quran-centre/`
- `/marketplace/`
- `/digital-campus/`

`/digital-campus/` is cut to a launcher: one heading and a grid of portal
links, about 150 words.

**URLs that must never change:** `/v/*`, `/verify-certificate/` and every
other verify path. They are printed on certificates as QR codes.

### 6.2 Redirects

The header and footer stay, so every link in them must keep working. Absorbed
pages get permanent 301 redirects to the section that replaces them. Each
redirect goes in both `_redirects` (Cloudflare Pages) and `vercel.json`.

```
/curriculum/          /academics/#curriculum                 301
/faculty/             /academics/#teachers                   301
/boarding/            /academics/quran-college/#boarding     301
/online-courses/      /academics/online-distance-learning/   301
/academic-calendar/   /admission/#dates                      301
/strategic-plan/      /about/governance/#direction           301
/facilities/          /student-life/#facilities              301
/gallery/             /student-life/#gallery                 301
/press/               /announcements/#press                  301
```

The same redirects apply under `/ar/`, `/fr/` and `/yo/`. Each target anchor
must exist before its redirect ships.

### 6.3 The homepage

Eight blocks, about 520 words, about 10 screens at 1280 × 900 below the
header. Built in December 2026 (`pages/home.html`, `css/site.css`,
`js/sx.js`). Every block carries one piece of the prestige vocabulary
(§5.4). The plan below was extended with a block of six distinctions
("Six Marks"), restored after review because it carries real substance:
curriculum, examinations, Ijazah, community study and verification.

```
┌───────────────────────────────── header (unchanged) ─────────────────────┐
│ 1 HERO (split)                                                           │
│   Faith and scholarship,          │                                      │
│   taught together.                │      [ full-height photograph:       │
│   Five schools in Ikorodu, Lagos, │        classroom or graduation ]     │
│   from age two to Ijazah.         │                                      │
│   [ Apply now ]  [ Book a visit ] │   (gilt hairline + gold corners)     │
├──────────────────────────────────────────────────────────────────────────┤
│ 2 INDEX: Our schools  (five photo cards in one row; two rows on mobile)  │
│   Nursery & Primary · Royal College · Islamic & Arabic · Qur'an · Online │
│   each: photo, name, ages, one line, link                                │
├────────────────────────── full-bleed RED band ───────────────────────────┤
│ 3 STATEMENT  gold crest watermark; Cinzel caption; display line:         │
│   "Every pupil learns the Nigerian curriculum and the                    │
│   Qur'an, in one school day."                                            │
│     2016 founded (confirm)   5 schools   24–36 months to Ijazah   (gold) │
├──────────────────────────────────────────────────────────────────────────┤
│ 4 STEPS: How to apply   Enquire → Apply → Assess → Offer → Enrol         │
│   [ Start an application ]                                               │
├──────────────────────────────────────────────────────────────────────────┤
│ 5 SPLIT: Founder   portrait in gilt frame | two sentences, signature     │
│   | Our story →                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│ 6 VALUES: CLEVER monogram rail (six Cinzel capitals, gold rules)          │
├──────────────────────────────────────────────────────────────────────────┤
│ 7 GALLERY + CONTACT STRIP  one large and four small photos;              │
│   address · phone · WhatsApp · [ Book a visit ]                          │
└───────────────────────────────── footer (unchanged) ─────────────────────┘
```

**Leaves the homepage:**
- the FAQ, to Admission
- daily reminders, to `/adhkar/`, which the header already links
- the numbers strip, folded into the red band as gold seal numerals
- the founder's credentials, to About
- the announcements panel; the header notice bar already covers it

### 6.4 Other page shapes

Every narrative page uses the same skeleton: Hero, up to four content
blocks, then the Contact strip. Only one of those blocks may be a Statement
band.

- **A school page:**
  - Hero with that school's best photo
  - Split: what a day looks like
  - Index of subjects or departments, as a compact list rather than cards
  - Statement band: the one number that matters (WAEC and NECO; 24–36 months)
  - People: the head of school
  - Contact strip
- **Admission:**
  - Hero
  - Steps
  - Documents (a checklist)
  - Dates ("Ask admissions" until published)
  - Questions
  - Contact strip
- **Policies:**
  - A searchable index on `/policies/`, with name, category and last review
    date.
  - Each policy on its own URL (`/policies/safeguarding/`, and so on), in
    plain HTML with a print button.
  - The 8,158-word accordion page goes.

---

## 7. Engineering

- **One stylesheet for narrative pages:** `css/site.css`, built on the §5
  tokens. Budget: 60 KB unminified. It replaces `brand.css`, `liveries.css`,
  `atelier.css`, `regalia.css`, `prestige.css`, `elevate.css`,
  `homefx.css` and the rest on those pages.
- **Header and footer:** their CSS is extracted into
  `css/chrome.css` so they keep working unchanged when the old files are
  dropped from narrative pages.
- **One script for narrative pages:** `js/site.js` handles the menu,
  accordion, reveal and language switch. Budget: 40 KB. Feature scripts
  (prayer times, adhkār, assistant) load only on the pages that use them.
- **Performance budget for every narrative page on a mid-range phone over
  4G:**
  - LCP under 2.5 s
  - CLS under 0.05
  - total CSS under 80 KB and JS under 80 KB, before images
- **Liveries and personalisation:**
  - The seven liveries are retired from narrative pages.
  - Personalisation keeps three settings: language, light or dark, and text
    size.
  - Dark mode uses `--black` grounds, white text, red and gold accents, and
    the same layout.
- **Build:** keep `scripts/build.js`, the page manifest and the partials.
  New pages are plain content files that use the §5.4 blocks as HTML
  patterns. No framework.
- **Applications** (portals, verification, certificates) keep their current
  code. They pick up the new tokens through `chrome.css` only.
- **Delete, don't override.** When a page moves to `site.css`, delete the
  old rules it no longer needs. Do not add `!important`. The rebuild is
  done when the old stylesheets are no longer loaded by any narrative page.

---

## 8. Languages

- **English is written first.** Arabic, French and Yorùbá follow the same
  structure and budgets, and are written by a fluent writer from the
  English meaning, not word for word.
- **Arabic** is RTL with Amiri and Cairo. Names and Islamic terms are checked
  by a native reviewer before publishing.
- **Parity:** a page does not ship in a language until all of its blocks are
  translated. Until then, that language falls back to English with a notice.
  No half-translated pages.

---

## 9. Delivery plan

Each phase ships on its own branch and must pass the checks below before
merging.

| Phase | Scope | Done when |
|---|---|---|
| 0 | This bible. The owner confirms the §4 facts and the §10 decisions. | The facts register has no **confirm** items blocking the homepage. |
| 1 | `site.css` tokens and blocks, `chrome.css`, then the homepage | The homepage meets the §6.3 spec and budgets and has no console errors. |
| 2 | Schools: `/academics/` and the five school pages, with their redirects | All five are under budget and the redirects resolve. |
| 3 | Admission, absorbing calendar and FAQ | Under budget, with the application link working. |
| 4 | About, Governance, Student life, News, Foundation, Contact | Under budget, with the redirects resolving. |
| 5 | Policies split into one URL each | Every policy is reachable, printable and searchable. |
| 6 | Arabic, then French and Yorùbá | The parity check passes and the native review is signed off. |
| 7 | Remove dead CSS and JS, and retire liveries | No narrative page loads a retired file. |

**Checks for every page:**
- Within its word budget
- At most six sections
- Uses no banned word or pattern
- Every fact appears in §4
- Contrast at least 4.5 : 1 for text
- Passes the performance budget
- No console errors
- Screenshot reviewed at 390 px and 1280 px
- No coffee, cream, burgundy or pale-gold value anywhere in its computed
  styles

---

## 10. Decisions for the owner

1. **The facts in §4 marked confirm:** founding year, number of
   departments, enrolment and the principal's email domain.
2. **The header.** You asked to keep it, and this plan does. For the record:
   it takes 1,100 px (more than a full screen) before any content. Slimming it
   to one 72 px bar, with the icon grid moved into the menu, would do more for
   "flashy and elegant" than any other single change. Your call.
3. **The hero photograph.** The classroom, the Hifz graduation or the
   chemistry lab. A new professional shoot of the campus would lift the
   whole site more than any design change.
4. **Liveries.** Retire the six alternative colour themes, keeping light and
   dark only? Recommended.
5. **The motto.** Is "We Nurture Tomorrow's Leaders" the official motto? If
   so it stays, as the only exception to the "nurture" ban.

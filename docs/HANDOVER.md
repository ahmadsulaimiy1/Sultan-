# Handover brief: shroyalschools.com redesign

Read this whole file before changing anything. It records the owner's standing
instructions, the confirmed facts about the school, the design system, the
working method, and the pages still to rebuild.

---

## The project

- Website of **Sultan Hanafi Royal Schools** (Arabic: **مدارس السلطان حنفي الملكية**;
  the short Arabic name is always **السلطان حنفي**), Ikorodu, Lagos State, Nigeria.
- Repository: `ahmadsulaimiy1/Sultan-` (this repo). Live site: https://shroyalschools.com.
  Cloudflare deploys `main` automatically, normally within about a minute.
- The repository `ahmadsulaimiy1/shroyalschools` holds photographs only.
- The school's older website, **shroyalschools.ng**, is a source of facts and news.
  Use it when you need information, but never invent facts.

## The goal

Every public page is being rebuilt to match the homepage, using the shared `sx`
design system in `css/site.css`. Each page is built in English and in Arabic.
French and Yoruba pages receive styling only, through the build. Verification
pages (`/verify/…`) receive styling only, and **their URLs must never change**.

**Done:** Home, About, Admission, Academics, the five school pages, Contact, Boarding
(English and Arabic for each).

**Remaining**, in the owner's order:
- **Next:** Student Life, Facilities, Faculty, Gallery.
- **Then:** About › Governance, Curriculum Architecture, Digital Campus, Strategic
  Plan, Adhkār, Foundation, Policies, Announcements, Academic Calendar, Marketplace,
  Graduate Profile, Alumni Portal, Press, Online Courses, Qur'ān Centre, Portal Gateway.
- **Last, styling only:** the verify pages.

To list pages not yet on the new system, find `pages/manifest.json` entries whose
`extraCss` does not include `/css/site.css`.

---

## The owner's standing rules

### Approval and deployment

The owner said: "Go ahead and merge it to main always." After each change, follow
the workflow below without asking. Ask only when a fact is genuinely unknown.

### Visual rules

- **Background.** The ordinary page background is pure **#FFFFFF**. Cards sit
  visibly apart from the background, using shadow and gilt hairlines.
- **Ivory.** *Some* boxes, not all, get rich glossy ivory or cream, only where it
  helps.
- **Crimson** is for actions and emphasis only, where it is needed.
- **Gold** must look like real metallic gold, using `--sx-metal` and `--sx-metal-v`.
  Never flat yellow.
- **Banned colours:** never coffee brown, never burgundy. Watch photographs for
  brown or yellow casts and grade them (see "Photographs" below).
- **Overall feel:** flashy, elegant, prestigious and expensive. Never cheap,
  never clip-art, never generic template look.
- **Icons:** the owner likes images and **large prestigious icons** where required:
  jewelled medallions, rosettes and porcelain stones in the house style.
- **The logo artwork must never be altered.**
- **Footer link cards** have a very restrained thin satin-steel hairline border and
  charcoal text.
- **Weight and alignment.** Text must not look thin: use fuller weights (Cormorant
  600 for headings and values). On phones, long paragraphs must not be centred;
  align them to the start.
- **Check both screen sizes.** Always check desktop (1440px) and mobile (Pixel 7)
  in English and Arabic before shipping.

### Writing rules

- **Tone:** refined, professional, academic prose. Plain and exact.
- **Banned wording:** no AI or template phrasing, no slogans, no embellishment, no
  jargon, no counted or numbered lists in page copy.
- **No invented facts.** If unsure, leave it out or ask the owner.
- **The founder's letter** must be left exactly as it is. Do not reword it, and do
  not put new first-person words in the founder's mouth.
- **Expert standard:** think as an expert would, critique your own work, and do
  more than the minimum.

### Images supplied by the owner

- **Do not use** stock or AI photos of people as if they were the school's pupils
  or staff. This includes watermarked "pngtree" images, "Meta AI" images, celebrity
  photos and photos of unrelated officials. Visitors read every face on a school
  website as the school's own.
- **Do not use clip-art.** Redraw any idea you need as gilt or jewelled SVG/CSS
  ornament instead.
- **Decorative backgrounds** (arches, lanterns, rosettes, cartouches, lattice) are
  redrawn in CSS/SVG rather than pasted in.
- **Kept for later:**
  - a cut-out of an open Qur'ān on a rehal (owner's upload) for the Qur'ān College
    and Adhkār pages, if it does not read as brown;
  - two sunset silhouettes (a man in prayer, a man facing the sea) as atmospheric
    images for Student Life, Adhkār or the Graduate Profile.
  These are not in the repo; ask the owner to resend them.
- **The school's own photos** in `assets/images/` are always preferred.

---

## Confirmed facts (owner-approved; use exactly)

### The five schools

Always use the full names, in English and Arabic, in headings, cards, menus,
breadcrumbs and the footer. On French and Yoruba pages, keep the **English** full
names.

| English | Arabic |
|---|---|
| Sultan Hanafi Nursery & Primary School | مدرسة السلطان حنفي للحضانة والابتدائية |
| Sultan Hanafi Royal College | كلية السلطان حنفي الملكية |
| Sultan Hanafi Qur'an College | كلية السلطان حنفي للقرآن الكريم |
| Sultan Hanafi School of Islamic & Arabic Studies | مدرسة السلطان حنفي للدراسات الإسلامية والعربية |
| Sultan Hanafi Online & Distance Learning School | مدرسة السلطان حنفي للتعليم عن بُعد |

### The Founder's title

- Under his name, always **Chairman, Board of Governors** (Arabic: رئيس مجلس الحوكمة),
  never "Head of Schools / Administrator" alone and never "Founder; …".
- He also holds the office of Head of Schools / Administrator. Mention it only where
  offices are described (the Governance page's list of his two offices, the Management
  Team card after the Chairman title, policy text about who decides what).
- Qualifications, in this order: B.Sc. Applied Accounting · M.Sc. Financial Management ·
  FCCA · FCA.

### Two campuses (never "one campus")

- **Imowonla campus:** 22, H Road, Olaife Estate, Imowonla Town, Ikorodu, Lagos State.
  - Houses the Nursery & Primary School and the School of Islamic & Arabic Studies.
  - Maps link: `https://www.google.com/maps/search/?api=1&query=22+H+Road+Olaife+Estate+Imowonla+Ikorodu+Lagos`
- **AP Bus Stop campus:** 15, Imowonla Road, AP Bus Stop, off Gberigbe Agura Road,
  Ikorodu, Lagos.
  - Houses Royal College and Qur'an College.
  - The green gate photo (`campus-gate`) is this campus.
  - Maps link: `https://www.google.com/maps/search/?api=1&query=15+Imowonla+Road+AP+Bus+Stop+Ikorodu+Lagos`

### Dates and recognition

- **Founded:** 2016.
- **Moved to Imowonla:** 2017.
- **Royal College opened:** 2021.
- **Qur'an College opened:** 2023. Any seal or card for Qur'an College says 2023;
  the Islamic & Arabic Studies seal stays at 2016.
- **Commissioning:** the commissioning ceremony on **10 November 2024** was honoured by
  **Seyi Makinde, Governor of Oyo State, as Special Guest of Honour**. Never write that
  he "commissioned" the school (owner's correction, December 2026). Arabic: شرّف حفل
  التدشين ... ضيفَ شرفٍ خاصًّا. The year is 2024, never 2025.
- **Five schools:** always five. Never "four schools", "four institutions", or "four
  plus a fifth".
- **Lagos approval:** provisional approval from the **Lagos State Ministry of Basic
  and Secondary Education**, presented on 15 October 2026.

### Governance

- Write "governed by the Board of Governors" or "under the Board of Governors".
  Never "a Board" and never "one board".
- Arabic: مجلس الحوكمة.

### Ages, boarding and results

- **Ages:** Royal College is for ages **10 and above**. Nursery & Primary covers
  ages two to ten. Islamic & Arabic Studies is open to any age, adults included.
- **Boarding:** for **Royal College and Qur'an College**, ages **nine to sixteen**.
  Full boarding runs Monday to Sunday, half boarding Monday to Friday, and other
  arrangements follow the family's schedule.
- **Results:** Royal College graduates achieved outstanding results in WAEC, NECO,
  JAMB and the GCSE; results are published by the Registrar's Office.
  - Never say WAEC and NECO are set by the same body.
  - Never say no cohort has graduated.

### Admissions, health and contacts

- **Nursery & Primary assessment:** a written paper and an interview, as set by
  the admissions office.
- **First aid:** say **"competent first aiders"**, never "certified". There is no
  school nurse. Beyond first aid, the partner hospital is used and the guardian is
  informed.
- **The masjid photo** (`islamic-prayer-hall`) is the **Sultan Hanafi Aliy Masjid**
  (مسجد السلطان حنفي علي). It is not a hall, a house or a dormitory.
- **Telephones:** +234 807 374 7650 and +234 807 058 6860.
- **Email:** info@shroyalschools.com.
- **WhatsApp:** `https://wa.me/2348073747650`.
- **Opening hours:**
  - Monday to Wednesday, 7:30 am – 6:00 pm.
  - Thursday and Friday, 7:30 am – 4:00 pm.
  - Saturday and Sunday, 9:00 am – 3:00 pm.
  - Out of term, the Registrar and Admissions offices remain open.

### Open questions (ask the owner; do not guess)

- Ustadh Sherifudeen Olaifa's qualification.
- Whether the Imowonla map link lands correctly, or a Google Maps link from the
  owner.
- Which campus the home and about hero building photos show.
- A real photo of the boarding house.

---

## How the site is built

- `npm run build` assembles `partials/*.tpl.html` and `pages/*.html`, as listed in
  `pages/manifest.json`, into the static output folders (`about/index.html`,
  `ar/about/index.html`, `fr/…`, `yo/…`).
  - Commit the generated output as well as the sources.
  - **Never edit generated `index.html` files by hand.**
- **Translations** live in `i18n/{en,ar,fr,yo}.json`. Partials use `{{t:key}}`
  tokens. The menu names of the schools are the `nav.*` keys.
- **Links on translated pages:** write links as plain paths (`/academics/`). The build
  moves each one to the reader's edition (`/ar/academics/`) when that page exists in
  the manifest for that language; portal pages and the application form keep their
  address. The portal gateway has an Arabic edition at `/ar/portal/select/`.
- **Breadcrumbs** come from each manifest entry's `title`, taking the part before " — ".
- **Moving a page onto the new system:** its manifest entry needs
  `"extraCss": ["/css/site.css"]` and `"extraScripts": ["/js/sx.js"]`, and must have
  no `homefx`. Its whole content is wrapped in `<div class="sx">…</div>`. The Arabic
  entry has `"lang":"ar","dir":"rtl"` and its file is `pages/<name>.ar.html`.
- **Styling scope:** all new-system styling is scoped under `.sx` in `css/site.css`.
  Add new components at the end of that file, with RTL rules
  (`[dir=rtl] .sx …`) and a `@media (max-width:760px)` block.
- **Header, footer and the "The School, Right Now" plaque** are styled in
  `css/chrome.css` and `css/brand.css`.
- **Contact forms** use `class="contact-form"` with formsubmit.co. `js/site.js`
  handles them; keep the field names and hidden inputs.

### Reusable components (copy markup from finished pages)

- **Page opening:** `.sx-opening` holding `.sx-callig`, `.sx-hero`
  (`.sx-hero-text`: `.sx-names`, `h1.sx-display` with an `<em>`, `.sx-lead`,
  `.sx-actions` with `a.sx-btn` and `a.sx-btn.is-ghost`) and `figure.sx-hero-media`
  (`.sx-arch > .sx-img > img`, the `.sx-seal` coin, `figcaption` with `.sx-cap-k`).
  Below it, the facts strip `ul.sx-facts`. See `pages/admission.html`.
- **Section shell:** `.sx-sec > .sx-wrap`. Section heading: `.sx-head` holding
  `p.sx-label`, `h2.sx-h2` and `p.sx-intro`, with an optional `a.sx-link`.
- **Cards and tiles:**
  - `.sx-tiles` (with `style="--cols:3"`), each `.sx-tile[data-jewel=…]` holding a
    `.sx-medal` icon, `h3` and `p`;
  - `.sx-cards` / `.sx-card` (photo cards);
  - `.sx-people` / `.sx-person` (school cards with a `.sx-person-tag`);
  - `.sx-pair`.
- **Jewel colours:** `data-jewel` is one of `ruby`, `sapph`, `emer`, `ameth`,
  `aqua` or `topaz`. Avoid topaz on gold-heavy elements.
- **Photo beside text:** `.sx-day.is-landscape.is-middle` holding a figure
  (`.sx-frame > .sx-img > img`) and `.sx-day-text`.
- **Timeline:** `.sx-panel.is-story` holding `ol.sx-steps.is-timeline`
  (`style="--n:8"`), with each `li` holding `.sx-stone`, `.sx-step-name` and
  `.sx-step-note`. Keep step names to one short word for eight steps.
- **Visit card:** `.sx-visit-card` with both campuses (`.sx-place.is-campuses`),
  hours (`.sx-hours`) and contact actions (`.sx-reach > a.sx-act`). Copy it from
  `pages/admission.html` or `pages/contact.html`.
- **Questions:** `.sx-faq` holding `details` / `summary` / `.sx-faq-a`.
- **From the Contact page:**
  - `.sx-rose` (a jewelled 16-point gilt rosette medallion);
  - `.sx-offices` / `.sx-office` (directory banners);
  - `.sx-onyx` (an onyx-and-gold seal note);
  - `.sx-forms` / `.sx-form` (ivory forms in a gilt frame);
  - `.sx-lantern` (hanging SVG lanterns);
  - `.sx-pub` (channel chips);
  - `.sx-more` (the "Continue exploring" link row);
  - `.sx-inl` (inline crimson link).
- **Comparison table:** `.sx-compare` (Academics).
- **Seals and medals:** `.sx-medal`, `.sx-seal`.

### Photographs

- **Colour grading:** graded copies live in `assets/images/graded/<name>-800.webp`
  and `<name>-lg.webp`. Use `srcset` with both.
- **Restoring and grading photos:** use `scripts/photo-restore/` (see its README).
  - Most photos reached the site as WhatsApp copies (at most 2248 px). Ask the owner
    for the iPhone originals (sent as files, not WhatsApp photos) and re-run the
    pipeline on them whenever they arrive.
  - Restoration is Real-ESRGAN detail recovery only; never a generative face
    model, so every face stays the real person.
  - The owner rejected both a heavy grade (gritty, cold faces) and a dark one.
    The grade must look fresh, light and natural: clean whites, luminous skin,
    soft highlight roll-off, no grit.
  - Every photo has `-800`, `-lg` (1600) and `-xl` (2400) files with honest `w`
    descriptors; the gallery lightbox opens `-xl`.
  - `js/sx.js` resizes each photo's `sizes` to what the frame really draws, so
    cropped arches no longer stretch a small file.
  - The build stamps every photo URL with `?v=<hash>`; `/assets/*` is cached for
    a year, so never ship a changed photo without rebuilding.
- **Image attributes:** set real `width` and `height` on every image. Use
  `loading="lazy"`, except for the hero, which uses `fetchpriority="high"`.

---

## Working method (every change)

- **Branch:** work on your session's branch.
- **Before shipping:** build, take screenshots locally with Playwright, look at
  them, and fix problems.
  - Route `http://site.local/*` to files in the repo, with directories resolving
    to `index.html`.
  - Take full-page screenshots at desktop 1440×900 and mobile Pixel 7.
  - Scroll the page once so the reveal animations fire, then wait about 9 seconds.
- **Ship:**
  1. Commit.
  2. Merge the latest main with
     `git fetch -q origin main && git merge -q -X ours origin/main -m "Merge main"`.
  3. Run `npm run build` again and commit the output ("Rebuild after merge").
  4. Push.
  5. Open a pull request into `main`.
  6. Squash-merge it (standing approval).
  7. Poll the live URL with a cache-buster until the change appears.
  8. Take screenshots of the live page and show them to the owner.
- **Do not commit:** screenshots or scratch scripts.
- **No model names:** keep model identifiers out of commits and pull requests.
- **Privacy:** keep the owner's personal details out of commits and pull requests.
- **Reporting:** report briefly in plain language what changed, with screenshots.
  Ask a question only when a fact is unknown.

## Ideas worth carrying forward

- **Student Life:** prayer (the masjid), recitation assemblies, competitions,
  games. Photos: `games-recreation`, `recitation-assembly-1`, `spelling-competition-2`,
  `competition-medallists`, `hifz-prize-presentation`, `scholarly-visit-*`.
- **Facilities:** a large tiled directory of facilities with jewelled medallions
  and graded photos: labs, ICT, workshop, masjid, college hall, recreation ground.
  Keep the existing `#facility-…` anchors, because other pages link to them.
- **Faculty:** real names and roles only, no invented credentials. Without real
  portraits, use elegant monogram medallions, not stock faces.
- **Gallery:** a refined masonry layout with captions. Every caption must be
  accurate.
- **Existing anchors and URLs:** keep every anchor (`id`) that other pages link to.
  Search the repo for `/<page>/#` before renaming any id.

### Header and the Media section
- Seven header tiles, in this order: About the School · Academics · Admissions · Student Life · Media · Governance · Digital Campus. Home is reached through the crest. Contact is the last item of the red band and of the Full Menu.
- Media (`/news/`) opens News & Events, Photo Gallery (`/gallery/`), Video Gallery (`/videos/`) and Press Coverage (`/press/`). The tile's `data-also` lists those paths so it stays highlighted on each.
- News and Video pages are generated by a script kept outside the repo; edit `pages/news*.html` and `pages/videos*.html` directly now. Each story needs a source (an announcement or press item). Videos go in `assets/video/` as H.264 MP4 under ~5 MB with a WebP poster.
- Photo labels: `ala-prize-recipients` is Royal College ALA Endowment Prize winners (not an Islamiyyah lesson); `boarding-dining` is the food and nutrition room (not a dining hall). There is still no boarding-house photo.
- Settled by the owner (Dec 2026): Mr. Oladele is Head, Research & Development (Dr. Adegoke is the Royal College Principal). The founder holds a doctorate: "Dr.", and "Doctorate, Edgewood University". The founder is never called "CEO" on the site.
- Staff portraits: `assets/images/leadership/thumbs/<name>.webp` (360px square) and full images beside them. Seven came from the .ng site. Its "MRS. YUSUF" image is reused there for three different women, so it is not used here.

### School fees
- `/admission/fees/` (en, ar) is generated by a script kept outside the repo; edit `pages/admission-fees*.html` directly for small changes. Figures from the Bursary's bills (Dec 2026): day pupils creche to SSS 2, boarders JSS 1 to SSS 2, Tahfiz full and partial boarding. All are a new entrant's first term, 2026/2027 session.
- The owner confirmed day SSS 2 textbooks at ₦110,000 (total ₦465,000). The SSS 2 boarding bill lists educational resources at ₦90,000. Keep both as given unless the Bursary says otherwise.
- The chat assistant carries the same figures in `functions/_lib/assistant.js`; change both together.
- Owner confirmed (Dec 2026): fees are paid termly; SSS 2 day textbooks ₦110,000 and boarding educational resources ₦90,000 are both correct; Tahfiz partial-boarding girls pay ₦25,000 for hijabs (total ₦588,000). The School of Islamic & Arabic Studies has no published fees.

### Primary range and the Class of 2026
- The Nursery & Primary School runs Creche to **Primary 5**; pupils then join Royal College at JSS 1. Never write "Primary 6".
- `/news/class-of-2026/` (en, ar) lists the graduands of the August 2026 combined graduation, school by school, with full names as the owner supplied them (owner approved full names). Generated by a script kept outside the repo; edit `pages/class-of-2026*.html` directly.

### Staff (Dec 2026 update from the owner)
- Royal College heads of department: Afolabi (Commerce & Management), Lamidi-Okoh (Mathematics & ICT), Kassim Ayopo Jamaldeen (Science & Technology). Mr. Yusuf Shola heads English; Mr. Oguntade (ICT educator) is a teacher.
- Faculty lists Royal College teachers and the hostel guardian, and Nursery & Primary class teachers, each with a portrait in `assets/images/leadership/thumbs/`.
- Staff e-mail addresses and phone numbers were supplied privately: never publish them on the site or commit them.
- Women staff are styled Mrs. (owner, Dec 2026).
- `/news/provisional-approval/` (en, ar): the full account of the 15 October 2026 approval, written from the school's four statements on the .ng site (published 23 and 30 November 2026). The .ng posts also carry a Getty Images stock photo: never use it.

## Homepage news and Governance profiles (Dec 2026)
- Homepage `#latest-news` (after the opening) repeats the first five cards of /news/ (generator: scratchpad gen/home_news.py copies them from pages/news(.ar).html). Keep it in step when the news page changes.
- Governance `#profiles`: expandable biographies of the Board and senior officers, drawn from the profile pages on shroyalschools.ng and rewritten. Owner-confirmed facts override .ng: founder holds a doctorate (not "pursuing"); no "CEO"; Oladele is Head, R&D (not Principal); Qur'an College principal is Imam Ahmad Sulaimiy; Head Teacher is Mrs. Mariam Anofi-AbdulKareem (never Kareemat Abdurazaq); email info@shroyalschools.com. No Shaykh Abubakr profile yet (the .ng site gives only credentials).
- Dr. Ismail Seriki represents the parents on the Board.

- Header tile row: Home is the first tile (owner, Dec 2026). Eight tiles: Home, About the School, Academics, Admissions, Student Life, Media, Governance, Digital Campus.

## Careers page and the header procession (Dec 2026)
- /careers/ (en, ar): roles, how to apply, and a CV form (pages/careers(.ar).html, generator scratchpad gen/careers.py; js/careers.js; styles "Careers" in css/site.css). Linked from About the School in the menu and from the footer.
- Submission: js/careers.js posts multipart to /api/careers (functions/api/careers.js). The function checks the file's real type (PDF/DOC/DOCX, 4 MB max), rate-limits (careers: 4/hour, 10/day), has a honeypot, stores the application in Postgres table career_applications (CV as base64) and emails it with the CV attached to CAREERS_EMAIL or info@shroyalschools.com (Resend; needs RESEND_API_KEY and EMAIL_FROM_ADDRESS). If the function did not email it, the page also sends the application with the files through FormSubmit (as js/apply.js does), so the office always gets an email. The applicant sees success only when one delivery worked.
- The form opts out of site.js's generic .contact-form handler with data-own-submit. Any new form with its own submit code must do the same.
- Header procession (laptop only, js/mega.js last block, css/chrome.css "THE PROCESSION"): where the eight tiles fit, a band of lamplight travels the row once per page load, warming and lifting each tile, rests, returns, and leaves a gold rail under the current tile; the rail follows the pointer afterwards. Phones keep their own drift. Reduced motion: rail only.
- The procession settles under the current tile; on pages outside the eight (e.g. Adhkar, calendar) the light fades after its pass. About the School also stands for /foundation/ and /careers/ (data-also).

## Full design on phones, and colour fidelity (Dec 2026)
- Owner's decision: phones open the full desktop design by default. partials/head.html has an early inline script: on touch screens up to 900px on the short side, the viewport is set to width=1100 (DESKTOP_W) and html gets data-view="full" and --vz (scale factor); if the visitor chose the phone layout (localStorage shrsView="phone") the normal responsive layout is used (data-view="phone"). ?view=phone / ?view=full set the choice. Pinch-zoom is never disabled. Laptops are untouched.
- js/view-mode.js: a one-time sheet on the first visit in the full design (Keep the full design / Switch to the phone layout), and a lasting switch at the foot of every page (.fs-view in .foot-seal). Switching reloads in place at the same scroll position.
- In the full design the floating controls (.whatsapp-float, .to-top, .assistant-root), the sheet and the footer switch are scaled by zoom:var(--vz) so they keep their phone size; the chat panel is fitted to the screen width.
- Portal, prospectus and other hand-made pages keep their responsive layout (the script lives only in the shared head partial).
- Colour fidelity: meta color-scheme "only light" + CSS color-scheme (Chrome/Opera/Brave/Edge auto-dark); a prefers-color-scheme rule so Samsung Internet does not force its dark inversion; meta darkreader-lock (Dark Reader extension); format-detection off (iOS no longer recolours numbers blue); text-size-adjust:100% (no uneven font boosting); every Cache-Control in _headers carries no-transform (data-saver browsers and networks may not recompress images or CSS). The same colour lock was added to the 85 hand-made pages.


## Homepage welcome (December 2026)
- Headline: "Excellence in learning. Firm in faith." (ar: التميّز في العلم، والثبات على الإيمان.) with a promise-to-parents paragraph. The owner chose this direction; keep it.
- The four facts are Approved (links to /news/provisional-approval/) · Classes Creche to SSS 3 · National curriculum with the Qur'an · Day and boarding. The half-typed "Two campuses, five schools" typer line was removed.
- In the full design on phones, the WhatsApp, to-top and chat launchers are drawn at 0.8 of their phone size so they no longer cover the hero caption.

## Curriculum positioning (December 2026)
- Owner's instruction: never present the school as running the national curriculum only. It runs the Nigerian national curriculum **blended with international content and standards**, and every pupil studies the sciences, the arts and humanities, financial intelligence, artificial intelligence, British and American English, Islamic and Arabic studies and Qur'an memorisation.
- Homepage: lead paragraph, the "Curriculum: National and international, blended" fact, and a new `#learning` section ("One school day, a complete education.") with eight subject tiles (`.sx-people.is-learn`, four columns on laptops). Home meta title and description, the Royal College page and the chat assistant say the same.
- Do not name a specific international examination board (Cambridge, IGCSE, SAT and so on) until the owner confirms one.

## Display switch: full design or phone layout, in place (December 2026)
- The owner's rule: the full design is the default on phones and must hold on **every** page, portal, admission form and prospectus included.
- The boot script (`<script id="shrs-view-boot">` in partials/head.html) is copied into the hand-made pages by `scripts/view-boot-sync.mjs`, which runs first in `npm run build`, with `/css/view-mode.css` and `/js/view-mode.js`. New hand-made pages under portal/ or prospectus/ get it automatically on the next build.
- `js/view-mode.js` puts a small two-way switch (monitor | phone icons) in the top bar beside the language and Personalise controls (a corner pill on the prospectus, which has no top bar), keeps the footer switch, and shows the one-time sheet. The owner asked for an economical switch, not a strip. Switching changes the viewport in place, with no reload, and keeps the reader's position.
- Styles for the strip, sheet and footer switch are in `css/view-mode.css` (moved out of chrome.css). The footer has bottom padding so the floating WhatsApp, chat and back-to-top buttons never sit on its last lines.

## Islamic compliance and wording (December 2026)
- Owner's rule: everything on the site, policies included, must be Islamically compliant. SW-03 Dress Code was rewritten on the principles of sitr (loose, opaque, full-length; khimar for women; no gold or silk for men; students' uniform, Friday wear and sportswear on the same principles). Equal Opportunity no longer speaks of "gender-role stereotyping"; it provides for modesty and appropriate separation in prayer, PE and boarding. Boarding Regulations: boys and girls board in separate houses with same-sex wardens.
- Owner's rule on wording: no filler or stock phrases ("five schools on two campuses under one Board" repeated on every page). Say something specific and evidenced, or say nothing.
- The homepage learning section has twelve areas (`.sx-people.is-learn`, 4 x 3). "Communication skills" covers English (British and American), Arabic and further languages to come; never write "British and American English" as a subject on its own.

## Instant pages and offline reading (December 2026)
- The old page "curtain" (js/atelier.js mountCurtain) held every link click for ~0.4s and covered the next page for ~0.5s. It is retired (returns at once). Do not bring back anything that delays navigation.
- partials/head.html carries speculation rules: same-site pages are prerendered on intent (eagerness "moderate"); portal pages are only prefetched; /api/ never. js/instant.js does intent prefetching for browsers without speculation rules (Safari, Firefox) and quietly prefetches the header tiles after load. css/view-mode.css adds a native cross-document view transition (short dissolve).
- sw.js stays network-first for pages (the Founder's rule: never stale when online) but now caches OFFLINE_PAGES on activation, so the main English and Arabic pages can be read without a connection.
- The admission form (admission/apply) gained a "What happens next" panel (apply, reference, assessment, decision), a fees link, an Online-school note box, and plainer, more formal wording; Royal College shows "Day or boarding".

## Mursil, CLEVER showcase, helper prompts, display switch (December 2026)
- The chat assistant is named Mursil (المرسل), "the digital agent of Sultan Hanafi Royal Schools, developed by StromeX Technologies" (owner's instruction). It speaks for the school with confidence and refers to an office only when a decision about a child, a payment, a complaint, safeguarding, urgency or an unpublished fact requires it (functions/_lib/assistant.js, "HOW YOU REPRESENT THE SCHOOL"). It must still say it is an AI when asked.
- js/assistant.js types replies out with a soft per-key sound (Web Audio, no files); "Typing sound: on/off" sits beside "Read replies aloud". The event `sultan:ask` opens the panel with a question.
- js/concierge.js: Mursil's helper card at the lower left. First offer after ~40s on a page, then at least 7 minutes apart, at most five a visit; page-aware lines (admission, fees, academics, verify, boarding, careers, media, Qur'an); never in the portal or on the application form, never while a form field or dialog is open. Closing two in a row rests it for the visit; "Stop these tips" for a week.
- CLEVER is now one component (.sx-clv, js/clever.js) on Home, About and Curriculum: six jewelled letters, a gold track and bead, an auto-turning panel. C is "Creativity and innovation".
- The display switch lives at the right-hand end of the date and prayer strip, not in the contact bar.
- The assistant's name is Mursil (not Al-Mursil). Its welcome is chosen from five wordings (assistant-data.*.js "greetings"), never the one the device saw last; the helper card has several wordings for every line.
- The gold curtain is back, without the delay: a gold band sweeps across on the click (js/view-mode.js) while the next page loads, and the arriving page opens under gold and draws it away in half a second (partials/head.html boot script + css/view-mode.css "THE GOLD CURTAIN"). Never hold a navigation back for it.
- The gold curtain shows on every page change, whatever the motion settings (owner's instruction); its animations carry !important so the global reduced-motion rule cannot freeze them.
- The display switch checks, half a second after switching, that the browser really re-laid the page; where a phone browser ignores a live viewport change, the page reloads once under the curtain. The choice is kept in localStorage and a year-long cookie (some in-app browsers clear storage), so the first-visit choice appears once only.
- When a phone browser is set to "Desktop site" (Chrome) or "Desktop version" (Samsung Internet), it ignores the page's viewport and no page can show its phone layout. The switch tries once (one reload); if the page is still laid out at desktop width, it keeps the full design and shows a short notice explaining how to untick that browser setting (.vm-note).

## Homepage showcase: figures, reel, countdown (Dec 2026)
- `#figures` (v3: framed crimson panel with refined cards, gold line icons, bold Inter numerals that roll into place; countdown as four lacquered tiles that tick each second with a gold ring sweeping the seconds tile; ivory admissions notice) and `#reel` on pages/home(.ar).html; edit the HTML directly. The owner rejected (1) ring cards as "a cheap template" and (2) thin, condensed serif numerals and a card-less layout: keep solid modern numerals (Inter 700) and cards. Behaviour lives in `js/showcase.js`, styles at the end of css/site.css.
- Figures only show real numbers. Students and staff cards carry `hidden` and an empty `data-to`; fill `data-to` with the owner-confirmed figure and the card appears. Years is computed from `data-since`.
- Website visits: `functions/api/visits.js` (table `site_visits`, one row per Lagos day). Each browser counts once a day (localStorage `shrsVisitDay`). If the API answers 503 (no DATABASE_URL), the card stays hidden.
- Countdown: set `data-date="YYYY-MM-DD"` (08:00 Lagos) on `[data-countdown]`; it shows only for a future date and hides itself at zero. Admission is "open all year" (owner, Dec 2026).
- Owner figures (Dec 2026): 150+ students, 30+ staff (`data-suffix="+"`). Countdown set to Monday 11 January 2027 (Lagos State second-term resumption; the owner follows the government date). Admission card: "Admission is open now". Update these each term.
- Figures v4 (Dec 2026): numerals use Jost 500 (added to css/fonts.css); the owner found Inter 700 too heavy and Cormorant too thin. The countdown card holds the astrolabe dial for the days (owner asked for it back) beside lacquered tiles for hours, minutes and seconds. The dial always runs clockwise, in Arabic too.
- Incident reporting (owner, Dec 2026): every incident, however minor, goes at once to the Hostel Guardian (boarders) or the staff member responsible; the child is cared for first, then parents are informed; disciplinary matters go via the Hostel Guardian to the Disciplinary & Ethics Committee. Say "parents" for families and "Hostel Guardian" for the boarding staff title; never "guardian" for a parent, never "warden".
- The homepage no longer carries the second "What we ask of our pupils" values strip; CLEVER appears once (the showcase).
- Photo depth: js/sx.js adds .sx-plx to clipping photo frames (not hero, reel, portraits): slow parallax inside the frame and a hover move closer on computers, held at 6% enlargement so edges never show.
- Events (Dec 2026): `data/events.json` is the single source for the homepage notice board (inside the figures panel, under the countdown) and the "Upcoming events" diary at the top of /news/ (both languages). Add an event there with en/ar text and ISO Lagos times; it drops off once `end` passes. The board shows the next event in full with a one-line "starts in" timer (deliberately not a second dial) and up to two more as lines; each card has "Add to calendar" (.ics). Also add/remove the matching UPCOMING EVENT line in functions/_lib/assistant.js. The flyer's gmail address and .ng URL are not published.

### Learning areas carousel (homepage #learning)
- The twelve learning areas are a swiping picture carousel (`.sx-atlas`, markup in pages/home(.ar).html, styles under "LEARNING ATLAS" in css/site.css, controller at the end of js/showcase.js). Native scroll-snap track, autoplay 6.5 s while on screen, pauses on hover/touch, arrows + progress line + "01 of 12" counter; arrows hidden on phones (swipe).
- Every slide uses the school's own photos (no stock): courtyard, primary classroom, chemistry lab, primary classroom 2, examination hall, ICT lab, Spell Africa finalists, Islamic studies class, Qur'an study circle, graduating class, games area, graduates with the Chairman. Avoid campus-aerial/campus-building here: their signboards show phone numbers.
- Tags are solid jewel pills with white text (the old gold-on-gold Finance pill was unreadable).
- Owner rejected the site-wide Jost digit override (PR #204, reverted in #205): do not change number fonts globally. The owner will point to the specific number style they want.

### Owner rule: photos are never darkened
- No dark gradient washes, dimming or desaturation over photographs. Images stay bright and vibrant (a light brightness/saturation lift is fine). Where text sits on a photo, put it on an ivory frosted panel with dark ink (see "BRIGHT IMAGES" at the end of css/site.css: photo reel captions, learning carousel captions, card images, the phone comparison table).
- Superseded: the learning carousel is now a 3D card deck (`.sx-deck`, "LEARNING DECK" in css/site.css, "Learning deck" in js/showcase.js). The owner found the plain scroll-snap swiper too basic. JS writes --x/--r/--s/--z/--o per card from its offset to the front card; turns itself every 5.6 s with a soft overshoot, follows drag, tilts toward the pointer on laptops, side cards are tappable, progress ring counter.

### Mursil without live answers
- `/api/chat` needs `OPENAI_API_KEY` (or `ANTHROPIC_API_KEY`) in Cloudflare Pages (Settings, Environment variables, Production) to give live AI answers; see docs/digital-assistant.md. Without it (or if the call fails) the API returns a plain `offline` code and js/assistant.js answers the common questions itself from a small fact bank (`LOCAL` in js/assistant.js: fees, admission, boarding, location, resumption, Qur'an College; English and Arabic), then shows buttons: the relevant page, WhatsApp the office, call, email. Visitors never see technical wording. Owner decided against telling visitors about funding. Keep the fact bank in step with fees/dates when they change.

### Homepage four facts: living gold frame
- "THE FOUR FACTS: living gold frame" at the end of css/site.css: two comets of white-gold light orbit the gold channel (conic-gradient on `.sx-facts::before`, masked to the channel, animated through the registered `--sxfa` angle), khatam stars glint in turn, a warm sheen crosses each card in sequence, medallions breathe. Applies to `.sx-facts:not(.is-crest)`.

### Gold frame and figures light (Dec 2026)
- Four-facts frame: travelling light slowed to 20 s; no hover speed-up (owner: fast looked cheap). Never put a `filter` animation on `.sx-facts` — it flattens the 3D depth.
- School in figures cards: no travelling lights (owner, Dec 2026: keep them still and calm; only the numbers roll in once).
- Owner (Dec 2026): the four-facts frame must stay calm. Only ONE soft light travels around it (28 s per lap). No star glints, card sheen or breathing medallions.
- Homepage welcome (Dec 2026): the lead opens by positioning the school ("a leading premium school in Ikorodu, Lagos..."). It opens "Welcome to Sultan Hanafi Royal Schools" (Arabic name beneath), headline "Excellence in learning. Firm in faith.", one sentence (serene, well-ordered school; knowledge and character), then four aligned pillars: Knowledge, Faith, Character, Future (`.sx-pillars`, arriving one by one). Subjects are given as examples ("including ..., among others"), never as a closed list. Keep this structure.
- School motto: "Learning Today, Leading Tomorrow." (ar «نتعلّم اليوم، لنقود غدًا.»). Replaced the old tagline "Forming Scholars, Leaders and Guardians of Excellence". Shown in the footer, on the homepage under the pillars, and on About under the crest.
- Site icons (Dec 2026): crimson seal with a gold ring. Browser tab (favicon.png 64, favicon-48, /favicon.ico) shows the crest's shield, centred and enlarged inside the ring, because the full crest blurs at tab size. App/home-screen icons (apple-touch, pwa 192/512, maskable) show the full crest on lit crimson. Rebuild from assets/images/brand-mark.png. Bump ?v= on icon links when they change.

### French and Yoruba editions (Dec 2026)
- Every English narrative page gets a real French (`/fr/...`) and Yoruba (`/yo/...`) edition, built from `pages/<stem>.fr.html` / `.yo.html`.
- Those files are GENERATED by `python3 scripts/i18n-pages.py apply` from the English page plus the translation memories `i18n/tm/fr.json` and `i18n/tm/yo.json` (keyed by the English segment). Never hand-edit `pages/*.fr.html` / `*.yo.html`: change the English page, then `todo` / `pairs` (or `ingest`) the new segments, then `apply`.
- A page whose segments are not all translated keeps being derived from English with the "not yet translated" notice (build.js `expandManifestForLocales` now works page by page).
- Keep school names, people and places as proper names; markup inside segments must survive translation unchanged (apply checks the tags).

### Stale assets after a deploy (December 2026)
Right after a deploy, a Cloudflare edge can briefly fetch a changed file from a node that still holds the previous deployment and cache those old bytes under the *new* `?v=` address, for a year (`immutable`). Symptom: a fix shows on some loads and not others. After every deploy, fetch each changed `/js` and `/css` file several times and compare it with the build (md5). If any copy is stale, append a harmless comment to that file and deploy again so it gets a new address.

## Night edition (Midnight)
There are only two editions: the white design (default) and Night. The old brown
"dark" and "Royal" editions are retired; `data-pc-theme` is always `light`, and
Night sets `html[data-night="on"]` on top of the white design.
- `css/midnight.css` is GENERATED: `python3 scripts/midnight/gen.py` (needs pip
  `tinycss2`). It re-reads every stylesheet and writes a night twin of each
  light rule: white surfaces become midnight navy, inks become ivory, crimson
  text becomes rose, gold and metal stay gold, photos are never dimmed.
- Hand adjustments live in `scripts/midnight/hand.css` (appended to the output).
- After changing any CSS, rerun the generator before `npm run build`.
- The printed prospectus stays on paper at night (it does not load midnight.css).
- At night the white Calacatta marble becomes `assets/images/marble-nero.webp`
  (black stone, fine gold veins), made from the Calacatta file; gen.py swaps it in.
- The Chairman's message (Home excerpt, full letter on About) is written to parents:
  trust and safety, learning with faith, character, partnership, an invitation to visit.
  It keeps the founder's own story (his late father, the NYSC year, his career and governance).
- Night follows the device's dark mode until the visitor chooses (`themeSet:true`
  in shrsPersonalisation_v2). `js/night-prompt.js` occasionally (at most once in
  five days) offers Day or Night to suit the hour; not on the portal, form or prospectus.
- Night depth: surfaces that cast a shadow (cards, panels) map to a lighter navy
  than plain bands; every other homepage section sits on a lifted band with gold rules.
- Night bands now apply on every page: after the hero on pages that have one, from the first section on pages without (Adhkār, verification tools), and on the policy library. The footer's live-clock panel has its own composed night surface in `scripts/midnight/hand.css`. Generator rule: transparent gradient stops stay transparent and gloss layers are never made opaque over a texture.

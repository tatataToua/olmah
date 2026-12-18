# Olmah Concrete Company website

Static site built with [Astro](https://astro.build). Builds to plain HTML/CSS in `dist/`, so it can be hosted for free on Netlify, Cloudflare Pages, GitHub Pages, or Vercel.

## Commands

```sh
npm install        # once
npm run dev        # local dev server at http://localhost:4321
npm run build      # production build into dist/
npm run preview    # serve the built site locally
```

## Where things live

| What | File |
|---|---|
| Phone, years, owner's intro, services, FAQ, photo captions | `src/data/site.ts` |
| Colors, type scale, buttons | `src/styles/global.css` |
| Header, footer, mobile call/text bar, business schema | `src/layouts/Base.astro` |
| Homepage | `src/pages/index.astro` |
| Quote form | `src/components/QuoteForm.astro` |
| Job photos | `src/assets/work/` (Astro resizes and converts them to WebP at build time) |

## Content sources

All business facts come from Olmah's own Yelp profile (yelp.com/biz/olmah-concrete-services-charlotte-2): phone, "Serving Charlotte Area", open 24 hours, accepts credit cards, family owned, 20+ years of experience, specialties (patios, slabs, driveway repairs, brushed/stamped/trowel finishes), and the 9 job photos with their captions (Gastonia driveway, SouthPark sidewalk, parking deck rebar prep).

Nothing else is claimed. The site has no reviews, license numbers, insurance, warranties, or prices, because none of these appear in the source.

## Quote form

By default the form opens the visitor's messages app with their details pre-filled as a text to (704) 858-5797. No backend needed.

To receive requests by email instead, create a free form endpoint (for example Formspree) and paste its URL into `formEndpoint` in `src/data/site.ts`. The form then posts there and shows a confirmation.

## Before launch: confirm with the owner

- [ ] **Domain.** Build with `SITE_URL=https://the-domain.com npm run build` (or set `SITE_URL` in the host's build settings). This turns on canonical, og:image and the schema URL.
- [ ] **Email address** for quote requests (enables the email form, above).
- [ ] **Years of experience.** Yelp says both "more than 20" and "almost 30". The site uses 20+.
- [ ] **Licensed / insured?** If yes, add it to the hero facts list. It's a strong trust signal.
- [x] **Google Business Profile.** Exists as "Olmah Concrete Company" (5.0, 10 reviews); linked in `sameAs` and the Reviews section. The site now uses that name. Yelp still says "Olmah Concrete Services": ask the owner to update it so the names match.
- [x] **Reviews.** The Reviews section shows 6 of the 10 Google reviews (excerpted, '…' marks cuts; text in `src/data/site.ts`). Get the owner's OK to quote them. Update the count when new reviews come in. Never invent reviews.
- [ ] **More photos.** The Yelp photos are small (600–1000px). Higher-resolution originals from the owner's phone will look much sharper, especially the hero. Drop them into `src/assets/work/` under the same file names.
- [ ] **Service area towns** (Matthews, Huntersville, Concord, etc.) the owner actually covers, to add to the hero experience box.
- [ ] **Are all 9 photos Olmah's own jobs?** The SouthPark sidewalk and curved walkway photos look like older web images. Remove any that aren't theirs; ask for full-size originals of the rest.
- [ ] **Owner's first name** and a crew or truck photo (builds trust for a family business).
- [ ] **Free estimates / site visits?** Only claim it if confirmed.
- [ ] **Phone really answered 24 hours?** The site says "any time" because Yelp lists open 24 hours.
- [ ] **FAQ cure times** (foot traffic in 1–2 days, cars in about a week) are general guidance, not from Yelp. Owner should approve or adjust.
- [ ] **Services beyond Yelp.** Photos show sidewalks and commercial work; the quote form lists only the Yelp specialties. Add others if the owner wants them.
- [ ] **H1 wording.** Reviewers suggested "driveway repairs" (the owner's own Yelp specialty) instead of "driveways". Left as is.

## Deploying (Netlify or Cloudflare Pages)

Build command `npm run build`, output directory `dist`.

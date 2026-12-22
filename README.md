# Mystic Magic

English and Simplified Chinese consultation website for https://mystics-magic.pages.dev/.

## Source and build

`scripts/render-pages.mjs` contains the paired English/Chinese content and shared page templates. It generates the HTML in `site/`. Edit the templates, not the generated pages. `site/assets/` contains the shared interaction and visual styles. Existing imagery and the base stylesheet are retained.

- `npm test`: generate pages and run content, link and enquiry-routing tests.
- `npm run build`: validate and copy the generated site to `dist/`.
- Cloudflare Pages builds review branches automatically. Production stays on `main`.

## Review scope

- Sixteen equivalent routes per language, including services, booking, tools, privacy and terms.
- Existing USD tiers retained. New services use enquiry and agreed quotes.
- General enquiries use `website_booking`; existing individual services keep their original bot payloads.
- Free question worksheet prints locally. Enquiry text is not transmitted or persisted by the website.
- Fictional sample report is labelled; unverified testimonial cards are no longer used as sales evidence.
- Paid downloads and Whop checkout remain unlaunched.
- Main brand display standardised to Mystic Magic; deployed URLs remain unchanged.

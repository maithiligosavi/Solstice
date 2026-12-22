# Project memory

## Product intent & audience

- Premium footwear brand landing page ("Solstice" chosen as brand name; still user-replaceable), inspired by Nike/Adidas/New Balance/On Running.
- Goal: commercial-grade, editorial brand site — explicitly not a generic template or Bootstrap look.
- Single-page marketing site with sections: Hero slider, About, Services (6 footwear categories), Why Choose Us, Showcase carousel, Contact, Footer.
- Audience: lifestyle/consumer shoppers; conversion goals are "Explore Our Collection" CTA and contact-form enquiries.

## Brand personality & voice

- Confident, warm, craftsmanship-focused; short bold headlines in all-caps ("EVERY STEP BEGINS WITH THE RIGHT CHOICE.").
- Copy avoids invented claims, testimonials, or prices; unknown company details use bracketed placeholders (address, phone, email, hours).

## Visual design & UX direction

- Palette: primary #171717, background #F8F7F4, secondary #EAE7E1, accent tan #B58B62, text #222222.
- Warm off-white backgrounds, black typography, tan accent details, generous whitespace, asymmetric image compositions.
- Real footwear lifestyle photography (sourced from Pexels) — keep no broken/placeholder image links.
- Framer Motion (Motion) is the animation library; lucide-react for icons — no additional UI/icon packages.
- Established animation patterns to reuse: staggered fade-up viewport reveals, scroll-triggered slide-ins (image from left / text from right), hover lift + shadow on cards, image zoom + darkening gradient overlay with title lift + animated arrow on category cards, animated underline hovers on nav/footer links.
- Hero slider: 3 themed slides (everyday comfort / sports / premium sneakers), 5s autoplay pausing on hover, arrows, clickable dots, progress indicator + slide counter, subtle background zoom, per-slide text/CTA animations, touch-swipe.
- Mobile: Services grid becomes a snap-scroll carousel; Showcase is a dark-themed snap/drag carousel with arrows and hover zoom; no horizontal overflow.
- Accessibility: respect `prefers-reduced-motion`, accessible buttons/nav, lazy-loaded images.
- A shared `Reveal` component handles viewport-triggered entrance animations.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript, Tailwind, Motion, lucide-react; `@/` path alias for imports.
- Contact form does not fake email sending: enquiries are persisted to a Supabase `enquiries` table created for this project — write-only from the browser (RLS prevents reads); client validation plus animated success state.
- Tailwind config stays in plain JS (TS syntax there broke the build); avoid deprecated Tailwind size utility classes.
- Keep component structure reusable and section-per-file.

## Open questions & assumptions

- Brand name "Solstice" is a working choice — confirm with user.
- All contact details are placeholders awaiting real values.
- Whether the enquiries table should surface in any admin view later; email sending requires backend integration if desired.
- Final image assets/licensing beyond the Pexels selections may need brand-specific photography.
# Anti-slop rules (visual and copy)

"AI slop" is the look of the average: safe, symmetrical, purple-gradient, vague. Check every page against this list before showing it.

## Visual clichés: don't
- **Purple-to-blue gradient** on white with a floating 3D blob. Indigo `#6366f1` as the brand colour by default.
- **Centred hero** with headline, subhead, two buttons, then a three-column icon-card grid. Repeat until the footer.
- **Emoji or generic line icons** as feature illustrations. Lucide icons in tinted circles.
- **Gradient text** on every heading. Glassmorphism on everything.
- **Gradient letter avatars** ("JD" in a circle) instead of real logos or faces. Use the real logo, inverted for dark or light.
- **Stock photos** of handshakes, people pointing at screens, or a robot hand touching a human hand.
- **Fake dashboards** full of lorem numbers. Testimonials from "Sarah K., CEO".
- **Uniform 8 px radius cards with grey drop shadows** on a dark background.
- **Every section animating the same way** (fade-up on everything, all the time).
- **Tailwind default grey ramp** with no temperature.
- **"Trusted by" walls of logos** the brand has never worked with.
- **Glowing status dots.** A small green, orange or pulsing circle before a label: "● Live", "● Available for work", "● Agents on shift", status chips, eyebrow pills, list bullets, dots between marquee logos. It is one of the most recognisable AI-template tells. Let the word, its colour or a real number carry the state. If items need separating, use a hairline or space. Timeline nodes sitting on a drawn line are structure, not decoration, and are fine.

## Visual moves that read as "studio": do
- A tinted black or a paper white, plus one rare accent.
- Huge thin display type with one serif-italic turn per headline.
- Hairline grids, numbered sections and mono eyebrows.
- Documentary-style photography with one shared grade (see 08). Real logos in monochrome.
- One signature scene that changes meaning as you scroll.
- Asymmetric layouts, generous negative space, and a rhythm of loud and quiet sections.
- Small signs of life: a live clock per office, a ticking metric, a cursor-aware tilt.

## Copy: banned words and patterns
Never write: *cutting-edge, state-of-the-art, seamless, seamlessly, leverage, unlock, unleash, empower, elevate, revolutionize, game-changer, next-level, robust, holistic, synergy, innovative solutions, in today's fast-paced world, delve, tapestry, journey (for a product), harness the power, take X to the next level, we're passionate about, world-class (unproven), best-in-class*.

Patterns to avoid:
- **"Not just X, it's Y"** constructions and rhetorical-question headlines.
- **Triplets of abstract nouns** ("speed, quality and innovation").
- **Em-dash-heavy rhythm.** Prefer periods.
- **Claims with no number, name, place or source.**
- **"We" in every sentence.** Make the customer the subject.

Do:
- **Headlines a competitor couldn't use.** If it works for any company, rewrite it.
- **Numbers with units and context:** "30.8% → 10.7% word error rate", not "dramatically improved accuracy".
- **Proper nouns:** cities, clients (with permission), named methods and real tools.
- **Short sentences.** Use one idea per sentence.
- **CTAs that describe the next step:** "Start a factory project", not "Get started".

## Final slop check (run before the user sees anything)
1. Cover the logo. Could this be any other company's site? If yes, it isn't finished.
2. Count the effects. Is there one clear signature, or ten small tricks?
3. Read only the headlines. Do they tell the story in order?
4. Grep the copy for the banned words. Zero hits.
5. Look at the 320 px screenshots. Is anything clipped, overlapping or invisible?
6. Search the CSS for small circles: `border-radius: 50%` on elements under 10 px, especially with a glow `box-shadow` or a `pulse` animation. Delete every status dot you find.

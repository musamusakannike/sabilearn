# SabiLearn design rules

Read this before you change anything a user can see: web, mobile or desktop, screens, emails or images. It applies to people and to AI agents.

If this file disagrees with `DESIGN_SYSTEM.md`, this file wins. `DESIGN_SYSTEM.md` is still the reference for token names and values.

## The idea

SabiLearn looks like a student's desk: exercise-book grid paper, cut paper shapes, crayon grain, ink scribbles, and the real product sitting on top. Bold and warm, never slick. If a screen could belong to any other startup after swapping the logo, it is not finished.

## 1. Color

Use the tokens in `frontend/src/styles/tokens/colors.css`. Do not add new hex values in components.

| Role | Token | Rule |
|---|---|---|
| Page | `--surface-page` | Default background |
| Action | `--brand-gold` | One main action per view. Text on it is always `--ink-900` |
| Accent block | `--brand-violet` | Large solid areas and selected states. Text on it is white |
| Text, dark block | `--ink-900` | Headlines and inverted sections |
| Secondary text | `--ink-700`, `--ink-500` | `--ink-300` is for dark backgrounds only |

- Color comes in solid blocks. No gradients, no glows, no blurred color blobs.
- Gold is never text, an icon or a thin line on a light background. It fails contrast.
- Violet is a brand color. It does not mean "AI", and AI features get no special color.
- Green, red and orange only report success, error and warning.

## 2. Type

- Headlines: **Bricolage Grotesque** (`font-headline`), weight 700 to 800, tight tracking.
- Text and controls: **Instrument Sans** (`font-text`), weight 400 to 600.
- Instrument Sans has no ₦ glyph. Set prices in `font-headline`, and keep Bricolage in the text fallback stack.
- Sentence case everywhere. No Title Case, no all-caps labels.
- Left-align by default. Center only a single short line that stands alone.
- Minimum 14px, and 16px for anything longer than a line. Lines run 45 to 75 characters.
- Headlines take at most 4 lines on a phone.
- Monospace is for code only.
- One emphasis per headline at most: the gold paper highlight. No italics, underlines or gradient text for emphasis.

Older screens still use Space Grotesk. Move a screen to the new fonts when you redesign it, all at once.

## 3. Shape and depth

- Buttons and inputs: 4px radius. Product panels: 12px. Paper shapes: irregular, no radius.
- Pick a border **or** a shadow, never both.
- No card inside a card. Group with space, a rule line or a background block first. Use a card only for something that can be picked up, opened or moved.
- Vary the layout from section to section. If two neighbouring sections share a structure, change one.
- Use uneven splits (7/5, 8/4) before equal ones.

## 4. Illustration and images

- Style: flat paper-cut shapes, slightly uneven edges, crayon grain inside the fill, ink scribbles. Palette colors only.
- Character: the agama lizard, gold head and violet body. It reads, nods and sleeps. It nods for a correct answer. It never waves, gives a thumbs up, wears clothes or holds a sign, and appears at most once per screen.
- Show the real product. A panel on a marketing page must use labels and options that exist in the app.
- No glossy 3D, no generated portraits, no stock photos of people smiling at laptops, no text baked into images.
- No university crests or logos without written permission. Naming a course code is fine.
- Alt text says what the image shows. Decoration gets `aria-hidden` or an empty alt.

## 5. Icons

- **No sparkles.** Also no magic wands, star-bursts, glowing orbs, brains or robot heads. This is a firm preference of the owner. ESLint flags the Lucide versions.
- An icon must help someone find or understand something. If the label is clear alone, drop the icon.
- One set (Lucide), one stroke weight. No emoji as icons.
- To label an AI feature, say what it does: "Make a quiz", not a symbol.

## 6. Motion

Motion explains, or it rewards. It is not decoration.

**Budget for one page**
- 1 parallax scene
- 1 horizontal scroll section
- 1 marquee, showing real content, with a visible pause control
- 1 signature moment per section at most, and some sections have none

**Rules**
- Never fade every block up on scroll.
- Animate `transform`, `opacity` and `clip-path` only.
- Controls respond in 100 to 150ms. Larger transitions take 200 to 300ms. Story moments may take up to 900ms.
- Ease with `cubic-bezier(0.22, 1, 0.36, 1)`. No bounce, no elastic.
- Nothing loops forever except the marquee. No pulsing dots, blinking cursors or floating shapes.
- Content is readable with JavaScript off. Hide things from script, never from CSS.
- `prefers-reduced-motion: reduce` gets a complete, still page. No pinning, no smooth scrolling.
- Smooth scrolling (Lenis) is for marketing pages only, never the app.

## 7. Words

- Start from the student's situation: a test on Friday, a lecturer who sets questions from the slides, a photo of a friend's notebook.
- Say what happens: "Make my quiz", "See the courses". Not "Get started", "Learn more" or "Explore".
- Numbers come from code or data, and are computed where possible. If you cannot point to the source, delete the number.
- Never invent testimonials, ratings, user counts, logos or partner names.
- Do not promise a feature until you have found it working in the code.
- Avoid: seamless, powerful, robust, cutting-edge, revolutionize, unlock, empower, leverage, supercharge, elevate, effortless, game changer, journey, all-in-one, "in seconds", "like never before".
- Avoid the shapes of AI writing: "not just X, but Y", three-part lists by reflex, short dramatic fragments, a question followed by its own answer.
- No em dashes in interface or marketing copy.
- Nigerian English and light Pidgin are welcome where they are natural. Do not perform it.

## 8. Never ship these

Each one makes a page read as AI-generated. The right column is what to do instead.

| Do not | Do |
|---|---|
| Sparkle, wand or star-burst icons | A verb: "Make a quiz" |
| Purple to blue gradients, gradient text | One solid block of violet or gold |
| Pill badge above the headline | Start with the headline |
| Small uppercase label above each heading | Delete it, or put the information in the heading |
| Rounded tile with an icon above every heading | Show the feature itself |
| Three equal feature cards | One large example and supporting text, or a table |
| Card with a colored stripe down one side | A full background block or a rule line |
| Frosted glass panels, glow, neon | Solid surfaces |
| Thin border plus a wide soft shadow | One or the other |
| Everything the same radius | The scale in section 3 |
| Centered hero, subtitle, two matching buttons | Left-aligned headline, one button, one text link |
| Arrow on every button | No arrow |
| 01, 02, 03 on things with no order | No numbers. Number real sequences only |
| Decorative status dots | Remove, unless they show a status |
| Emoji in headings or lists | Remove |
| Fake dashboards, "Jane Doe", round-number stats | Real screens and real data |
| Four identical footer columns | A wide brand area and narrow link lists |
| The same spacing between every section | Tight where ideas connect, wide where they change |

Practitioner lists also name purple and cream as tells. They are our brand colors, so we keep them and avoid the gradients, glows and default layouts that usually come with them.

## 9. Every component

- Design the states that apply: hover, focus, active, disabled, loading, empty, error.
- Focus is always visible: 3px outline, offset 3px, in a color that contrasts with the surface.
- Touch targets are at least 44 by 44px. Nothing depends on hover.
- Text contrast is at least 4.5:1, and 3:1 for large text and control edges.
- Use real headings in order, real buttons for actions and real links for navigation.
- Check 360px, 768px and 1440px. Nothing scrolls sideways by accident.
- Many students are on mid-range Android phones and paid data. Compress images, load below-the-fold media lazily, and keep page data small.

## 10. Before you say it is done

- [ ] I looked at the screen at 360, 768 and 1440px
- [ ] I looked at it with reduced motion on
- [ ] I went through section 8 line by line
- [ ] The motion budget holds
- [ ] Every number and feature claim has a source in code or data
- [ ] I used it with the keyboard alone
- [ ] No new hex values, no sparkles, no em dashes in copy
- [ ] With the logo covered, it still looks like SabiLearn

## Sources

Section 8 draws on these. They are practitioner opinions, not measured studies.

- [60 signs of AI slop in UI design](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design)
- [Impeccable's 59 tells of AI-made web design](https://botmonster.com/web-dev/impeccable-design-detector-rules-59-ai-design-tells/)
- [Anti AI slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list.md)
- [12 "built with AI" signals](https://www.utsubo.com/blog/built-with-ai-trust-signals-2026)

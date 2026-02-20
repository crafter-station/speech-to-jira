# Visual Style Reference — Speech to Jira

---

## 1. Core Aesthetic

**Glitch-Brutalist Technical Poster**

A design philosophy rooted in the collision between clean Swiss typography and corrupted digital signal — information rendered through visual entropy.

- **Influences:** Jacqueline Casey MIT poster design (1979), CRT signal corruption, chromatic aberration, Swiss International Style, datamoshing
- **Hybrid:** Swiss grid precision + digital artifact chaos
- **Era feel:** Late 70s institutional modernism processed through a broken GPU

---

## 2. Color Palette

| Color | Hex | Usage |
|---|---|---|
| Deep charcoal | `#1a1a1e` | Primary background, dominant surface |
| Signal white | `#f0f0f0` | Headlines, primary text, bright glitch core |
| CRT blue | `#2a3fff` | Glitch blocks, chromatic channel shift |
| Phosphor red | `#cc2233` | Glitch edge bleed, left-channel aberration |
| Terminal green | `#33cc66` | Glitch mid-tones, right-channel aberration |
| Warm violet | `#7744aa` | Overlay blocks, shadow-channel noise |
| Scan yellow | `#cccc44` | Highlight glitch fragments, edge fringing |
| Muted slate | `#555560` | Body text, secondary information |
| Glitch warm white | `#ddeedd` | Scanline-affected bright zones |
| Noise grain | `#222225` | Film grain / CRT noise texture overlay |

**Total: 10 colors** — a restrained palette that multiplies through overlap and transparency.

---

## 3. Typography System

**Headlines**
- Family: Helvetica Neue / system grotesque sans-serif
- Weight: Bold (700)
- Scale: ~48-60px equivalent, tight leading (0.95 line-height)
- Case: Title case, no letterspacing
- Color: Pure white against dark field
- Treatment: Clean, unaffected by glitch — the anchor of legibility

**Body / Secondary**
- Family: Same grotesque sans, regular weight (400)
- Scale: ~13-14px, generous leading (1.5)
- Color: Muted off-white (`#aaaaaa` range)
- Treatment: Stacked list-style, left-aligned, no punctuation
- Role: Technical descriptors, metadata

**Hierarchy**
1. Bold headline (large, white, top-right quadrant)
2. Descriptor list (small, muted, beneath headline)
3. Visual content (glitch blocks dominate center/bottom)
4. Attribution (tiny, centered, outside poster frame)

**Special:** No decorative fonts. Typography is purely functional — all expression comes from the graphic elements.

---

## 4. Key Design Elements

**Grain / Noise Texture**
- Full-surface film grain at ~4-5% opacity
- Simulates CRT phosphor noise or analog film
- Creates tactile depth on flat digital surfaces
- Should be applied as a CSS pseudo-element or SVG filter overlay

**Chromatic Aberration Blocks**
- Rectangular shapes with RGB channel separation
- Colors offset by 2-4px to simulate misaligned CRT beams
- Blocks overlap with `mix-blend-mode: screen` or additive blending
- Staircase/diagonal composition — blocks descend from upper-right to lower-left

**Scanline Effect**
- Subtle horizontal line pattern (2px repeat)
- Very low opacity (~0.8%)
- Visible in bright glitch zones
- Reinforces CRT/monitor metaphor

**Composition Grid**
- Asymmetric layout — text occupies upper-right quadrant
- Glitch blocks form a diagonal cascade, weighted bottom-right
- Strong negative space in upper-left (breathing room)
- The "staircase" of blocks creates implicit diagonal movement
- Poster framed with black border/margin (object-in-space presentation)

**Distinctive Choices**
- Glitch is the content, not decoration — it represents the data/signal being processed
- Typography stays pristine while everything else corrupts — hierarchy through damage
- Color only exists in the glitch — the "clean" world is monochrome
- No rounded corners, no soft shadows — everything is hard-edged and rectangular

---

## 5. Visual Concept

The design bridges **institutional clarity** (MIT, laboratory, precision) with **signal corruption** (the messy reality of data transmission). The clean typography represents human intent; the glitch blocks represent machine interpretation — imperfect, colorful, alive.

**Conceptual mapping to Speech-to-Jira:**
- Clean text = the spoken word (human input)
- Glitch blocks = AI processing the signal (extraction, analysis, task creation)
- The staircase pattern = tasks cascading into existence as speech flows
- Monochrome stability + chromatic chaos = the contrast between structured kanban and raw voice

**Ideal application:**
- Dark background with subtle grain texture
- Kanban cards as hard-edged blocks with subtle color accents
- Recording state could introduce chromatic/glitch visual cues
- Typography clean and functional — let the data structure be the visual interest
- Status colors (blue for in-progress, green for done) echo the CRT channel palette

---

## 6. Implementation Notes for This Project

```
Background:    #1a1a1e (or oklch dark from current theme)
Card surface:  #222228 with 1px border at 10% white
Text primary:  #f0f0f0
Text muted:    #666670
Accent blue:   #2a3fff (in-progress)
Accent green:  #33cc66 (done)
Accent red:    #cc2233 (recording indicator)
Border radius: 0px (already set)
Grain overlay: SVG noise at 4% opacity
Font:          Geist Sans (already configured)
```

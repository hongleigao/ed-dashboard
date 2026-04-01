# Design System Specification: Medical Emergency Interface

## 1. Overview & Creative North Star

### Creative North Star: "The Clinical Sanctuary"
In the high-stakes environment of emergency healthcare, the UI must act as a source of calm and authoritative clarity. This design system moves away from the cluttered, line-heavy "legacy" GIS software often found in hospital administrations. Instead, it adopts a high-end editorial approach. 

We utilize **Asymmetric Information Density**: high-contrast, large-scale typography for critical metrics (wait times) paired with spacious, breathable layouts for secondary data. The system rejects the "boxed-in" feel of standard dashboards, using layered translucency and tonal depth to create an interface that feels like a precision instrument—trustworthy, modern, and essential for the New Brunswick medical landscape.

---

## 2. Colors

### Palette Strategy
The color system is rooted in `primary` (#003f87), an authoritative blue that signals stability. We move beyond flat color by using a logic of "Surface Evolution."

*   **Primary Core:** `primary` (#003f87) for brand presence; `primary_container` (#0056b3) for interactive states.
*   **Status Indicators:** `tertiary` (Green) for short waits, `secondary_container` (Light Blue) for medium, and `error` (Red) for long wait times.
*   **The "No-Line" Rule:** Explicitly prohibit the use of 1px solid borders to define sections. Boundaries are created through background shifts. A `surface_container_low` card must sit on a `surface` background to define its shape.
*   **Surface Hierarchy & Nesting:**
    *   **Level 0:** `surface` (#f8f9fb) – The base map or dashboard background.
    *   **Level 1:** `surface_container_low` (#f2f4f6) – Large secondary panels.
    *   **Level 2:** `surface_container_highest` (#e0e3e5) – Active hospital cards.
*   **The "Glass & Gradient" Rule:** Floating map overlays should utilize Glassmorphism. Apply `surface_container_lowest` (#ffffff) with a 70% opacity and a 12px backdrop-blur. Use a subtle linear gradient (from `primary` to `primary_container`) on primary Action Buttons to give them a tactile, premium depth.

---

## 3. Typography

The system uses a dual-font strategy to balance character with clinical precision.

*   **Display & Headlines (Manrope):** A modern, geometric sans-serif. Used for "Display-lg" (3.5rem) and "Headline" scales. Manrope’s wide apertures ensure that hospital names (e.g., *Miramichi Regional*) remain legible at any size.
*   **Body & Labels (Inter):** A high-legibility workhorse. Inter is used for all data tables, wait time digits, and hospital stats. Its tall x-height is critical for quick scanning in emergency contexts.
*   **Editorial Hierarchy:** Use `display-sm` for the primary "Wait Time" number to create a clear focal point, while `label-md` is used for category descriptors to provide a sophisticated, metadata-driven aesthetic.

---

## 4. Elevation & Depth

We avoid the "floating card" cliché of 2010s design. Depth is achieved through **Tonal Layering**.

*   **The Layering Principle:** Stack `surface_container` tiers. Place a `surface_container_lowest` hospital detail card atop a `surface_container_low` sidebar. The 1% shift in hex value creates a soft, natural edge that is easier on the eye than a hard line.
*   **Ambient Shadows:** For high-priority floating map markers or pop-overs, use a shadow with a blur of 24px and an opacity of 6%. The shadow color must be a tinted version of `on_surface` (#191c1e), ensuring the shadow feels like a natural obstruction of light.
*   **The "Ghost Border" Fallback:** If accessibility requirements demand a stroke, use a "Ghost Border": `outline_variant` (#c2c6d4) at 15% opacity. 100% opaque borders are strictly forbidden.

---

## 5. Components

### Map Markers & Data Badges
Markers are not mere pins; they are "Data Orbs." A core `primary` dot surrounded by a semi-transparent `primary_fixed` halo. Attached is a `surface_container_lowest` badge displaying the current wait time in `tertiary` or `error` text.

### Hospital Information Cards
*   **Structure:** No dividers. Use `spacing-8` (1.75rem) to separate the hospital header from the stat table.
*   **Visual Polish:** Apply a subtle `0.25rem` (DEFAULT) corner radius for a professional, "squared-off" architectural feel.

### Data Tables
*   **Style:** Forbid the use of vertical or horizontal lines. Use alternating row fills with `surface_container_low` and `surface_container_lowest`.
*   **Typography:** All numeric data should use `body-md` in Inter, with tabular-lining figures enabled for perfect vertical alignment of wait times.

### Navigation & Filters
*   **Chips:** Use `secondary_fixed` (#cbe7f5) for inactive filters and `primary` with `on_primary` text for active states. Chips should have a `full` (9999px) radius to contrast with the more structured, rectangular hospital cards.

---

## 6. Do's and Don'ts

### Do
*   **DO** use whitespace as a functional tool. Use `spacing-12` (2.75rem) to separate major functional groups.
*   **DO** use the geographical context. Subtle background watermarks of the New Brunswick coastline or topographical map layers can be used at 5% opacity to ground the application in its region.
*   **DO** ensure the most critical information—the wait time—is the largest typographic element on the card.

### Don't
*   **DON'T** use pure black (#000000) for text. Use `on_surface` (#191c1e) to maintain a soft, premium feel.
*   **DON'T** use 1px dividers to separate list items. Use the `spacing-3` (0.6rem) scale to create "implied" separation.
*   **DON'T** use standard "drop shadows" on every card. Rely on the surface color hierarchy first; only use shadows for elements that physically "hover" over the map.
*   **DON'T** use high-saturation reds. Use the `error` (#ba1a1a) token, which is calibrated for medical trust and legibility without causing visual fatigue.
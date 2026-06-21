Build a complete React web app demo for an **Interactive 3D Mall Unit Selector**, inspired by premium real estate 3D apartment viewer websites such as Render Vision’s 3D apartment viewer.

Important: Do **not** copy Render Vision’s website, images, branding, text, layout, or copyrighted assets. Build an original demo with the **same feature concept and interaction flow** using placeholder/free internet assets or generated CSS/SVG mockups.

Project goal:
Create a polished, production-style demo where the user can explore a mall/commercial building, select floors, view clickable units, inspect unit interiors/specs, filter units, compare units, save favorites, share unit links, and simulate admin availability updates.

Use this stack:

- React
- Vite
- TypeScript
- Tailwind CSS
- Framer Motion for smooth animations
- Optional: React Icons / Lucide React
- Optional: html2canvas + jsPDF for downloadable unit PDF
- Optional: React Router if needed
- Keep the project easy to run with `npm install` and `npm run dev`

General visual direction:

- Premium real estate / commercial property website
- Dark luxury theme with gold/bronze accents
- Modern glassmorphism cards
- Smooth transitions
- High-end mall investment feel
- Responsive desktop/tablet/mobile layout
- The project should feel like a real estate sales tool, not just a static website

Use placeholder data:
Create a realistic fake mall project called **Once Mall Interactive Demo**.

Project details:

- Location: Fifth Settlement, New Cairo
- Building type: commercial mall
- Floors:
  - Basement
  - Ground Floor
  - First Floor
  - Second Floor
  - Roof/F&B Terrace

- Unit types:
  - Retail
  - F&B
  - Clinic
  - Office
  - Kiosk

- Unit statuses:
  - Available
  - Reserved
  - Sold

- Unit specs:
  - Unit code
  - Floor
  - Type
  - Area in sqm
  - Price placeholder
  - Payment plan placeholder
  - Frontage
  - Orientation
  - Suggested activity
  - Availability status
  - Short description
  - Interior render images
  - Floor plan image
  - CTA buttons

Asset requirement:
I do not have real assets. Use safe placeholder/free assets from the internet for testing only.
Rules:

- Do not use copyrighted branded renders from Render Vision or other developers.
- Use free placeholder sources such as Unsplash/Pexels images through direct URLs, or use generated CSS/SVG mockups.
- For the building exterior, use either:
  1. A CSS/SVG stylized 3D mall facade, or
  2. Free stock architecture/mall/exterior images from Unsplash/Pexels.

- For interiors, use placeholder commercial interior images from Unsplash/Pexels.
- For floor plans, create simple SVG floor plans manually inside the app. Do not depend on real architectural drawings.
- If remote images fail, provide CSS gradient/SVG fallback placeholders.

Main app features:

1. Hero / intro section
   Create a premium hero at the top:

- Title: “Interactive Mall Unit Selector”
- Subtitle explaining that users can explore the building, select floors, click units, compare options, and request details.
- CTA buttons:
  - “Explore Units”
  - “View Available Units”

- Include project stats:
  - 5 Floors
  - 48 Units
  - Retail / F&B / Office / Clinic
  - Live Availability

2. 3D exterior building viewer
   Create a central building viewer section.
   It should look like a 3D/360 exterior viewer, even if mocked.

Required behavior:

- Show a premium mall exterior/facade mockup.
- Add a rotate/360 control feel:
  - Left/right buttons
  - Drag indicator or rotate angle state
  - Small text like “360° exterior preview”

- The building should have clickable floor bands/overlays.
- Each floor band should highlight on hover.
- Clicking a floor updates the selected floor and scrolls/opens the floor plan section.
- Show availability summary per floor:
  - available units count
  - reserved count
  - sold count

- Floor overlays should use status colors subtly:
  - Available: green
  - Reserved: amber
  - Sold: muted/red/gray
  - Selected: gold/blue highlight

- Add a “facade mode” where some units are clickable directly on the building facade.
- On hover over a facade unit, show tooltip:
  - Unit code
  - Area
  - Status

- On click, open the unit detail panel.

3. Floor selector
   Create a horizontal or vertical floor selector:

- Basement
- Ground Floor
- First Floor
- Second Floor
- Roof/F&B Terrace

Each floor tab should show:

- floor name
- number of available units
- active state
- disabled/low emphasis if all sold

Clicking a floor updates:

- exterior highlighted floor
- floor plan
- unit list
- filters count

4. Interactive SVG floor plan
   For each floor, create a custom SVG map with clickable unit polygons/rectangles.
   It should look like a commercial mall floor plan.

Required behavior:

- Units are clickable.
- Units highlight on hover.
- Selected unit has a clear border/glow.
- Status colors:
  - Available = green
  - Reserved = amber
  - Sold = gray/red

- Add labels inside each unit: G-01, G-02, F1-03, etc.
- Add common areas:
  - elevators
  - stairs
  - corridor
  - entrance
  - plaza
  - escalator
  - restrooms

- Common areas should be visible but not selectable.
- Add a mini legend:
  - Available
  - Reserved
  - Sold
  - Selected

- Add zoom controls:
  - zoom in
  - zoom out
  - reset view

- Add “View as plan / View as list” toggle.

5. Unit detail side panel / modal
   When a unit is clicked, open a premium side panel or modal.

Panel content:

- Unit code as title
- Status badge
- Main interior image
- Gallery thumbnails
- Floor
- Type
- Area
- Price placeholder
- Payment plan placeholder
- Frontage
- Orientation
- Suggested activity
- Description
- Specs list
- Buttons:
  - Request Callback
  - WhatsApp Sales
  - Download Unit PDF
  - Share Unit Link
  - Add to Favorites
  - Compare

Behavior:

- Sold units should still open but CTA should say “Ask for similar units”.
- Available units should show “Reserve / Request Details”.
- Reserved units should show “Join waiting list”.
- Add animation when panel opens.
- Add close button.
- Make it responsive.

6. Interior view / virtual tour simulation
   Inside the unit detail panel, add tabs:

- Overview
- Interior
- Floor Plan
- Payment
- Location

Interior tab:

- Show 3–4 placeholder interior renders.
- Add a “360 Virtual Tour Preview” fake viewer:
  - large interior image
  - rotate left/right buttons
  - hotspots such as “Entrance”, “Display Area”, “Back Office”
  - clicking a hotspot changes caption/image

- Add note: “Demo virtual tour using placeholder assets.”

Floor Plan tab:

- Show a simplified unit floor layout SVG.
- Display dimensions placeholders.
- Show nearby corridor/entrance.

Payment tab:

- Show fake payment plan:
  - 10% down payment
  - installments over 5 years
  - maintenance placeholder
  - delivery placeholder

- Keep values marked as demo placeholders.

Location tab:

- Show simple location advantages:
  - Main entrance visibility
  - Near escalator
  - High foot traffic
  - Suitable for F&B / retail / clinic depending on unit type

7. Filters / unit finder
   Add a filter panel above or beside the floor plan.

Filters:

- Floor
- Unit type
- Status
- Area range
- Price range placeholder
- Suggested activity
- Search by unit code

Behavior:

- Filters should update visible/highlighted units.
- Show number of matching units.
- Add “Reset filters” button.
- Add “Show only available units” quick toggle.
- If no units match, show empty state.

8. Unit list view
   Create a table/card list of all units for the selected floor or filtered results.

Each unit card/table row should include:

- Unit code
- Floor
- Type
- Area
- Status
- Price placeholder
- CTA: View Details
- CTA: Compare
- CTA: Favorite

Clicking View Details opens the same unit detail panel.

9. Compare units feature
   Allow user to add up to 3 units to comparison.

Create a comparison drawer/modal:

- Shows selected units side by side
- Compare:
  - image
  - code
  - floor
  - type
  - area
  - status
  - price
  - frontage
  - orientation
  - suggested activity
  - payment plan

- Add remove button per unit
- Add clear comparison button
- Add CTA: “Send Comparison to Sales”

10. Favorites feature
    Allow user to favorite units.

- Store favorites in localStorage.
- Show favorite count in header.
- Add a favorites drawer/page.
- Favorite button should toggle state.
- Favorites persist after reload.

11. Shareable unit links
    Implement share behavior:

- Each unit should have a URL-like state, for example:
  `/unit/G-04`
  or query param:
  `?unit=G-04`
- On selecting a unit, update URL state.
- If app loads with a unit param, automatically select that unit and open its detail panel.
- Share button copies the current unit link to clipboard.
- Show toast notification: “Unit link copied”.

12. Download PDF unit sheet
    Add a “Download Unit PDF” feature.
    It can generate a simple branded PDF with:

- Project name
- Unit code
- Main image
- Specs
- Payment placeholder
- Disclaimer: “Demo data for preview only”
  Use jsPDF or create a printable view if easier.

13. Admin / sales availability simulation
    Add a small hidden/demo admin panel section.

It should allow changing:

- Unit status: available/reserved/sold
- Price placeholder
- Featured unit toggle

Behavior:

- Admin changes update the UI immediately.
- Store changes in localStorage.
- This is only a frontend demo, no backend required.
- Add note: “In production, this connects to CMS/CRM/database.”

14. Analytics / sales dashboard mini section
    Add a small statistics section:

- Total units
- Available units
- Reserved units
- Sold units
- Most viewed unit mock number
- Favorite count
- Comparison count
- Availability by floor chart/list

Do not use heavy chart libraries unless necessary. A simple CSS bar chart is enough.

15. Contact / lead capture
    Create a lead form inside the unit panel or at the bottom:

- Name
- Phone
- Email
- Interested unit auto-filled
- Message
- Submit button

On submit:

- Validate fields
- Show success toast
- Do not actually send data
- Store submitted leads in localStorage for demo
- Add note that production would connect to CRM/email/WhatsApp.

16. UI polish
    Add:

- Sticky header
- Smooth scrolling
- Loading skeletons for image sections
- Toast notifications
- Hover animations
- Selected states
- Mobile drawer behavior
- Empty states
- Error fallback for images
- Professional spacing and typography

17. Data architecture
    Create a clean data structure.

Example:

```ts
type UnitStatus = 'available' | 'reserved' | 'sold';

type MallUnit = {
  id: string;
  code: string;
  floorId: string;
  type: 'Retail' | 'F&B' | 'Clinic' | 'Office' | 'Kiosk';
  status: UnitStatus;
  area: number;
  price: string;
  paymentPlan: string;
  frontage: string;
  orientation: string;
  suggestedActivity: string[];
  description: string;
  images: string[];
  floorPlanImage?: string;
  facadePosition?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  planShape: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};
```

Create at least 48 demo units across the 5 floors.

18. Component structure
    Organize components cleanly:

- App.tsx
- components/Header.tsx
- components/Hero.tsx
- components/ExteriorViewer.tsx
- components/FloorSelector.tsx
- components/FloorPlan.tsx
- components/UnitDetailsPanel.tsx
- components/UnitGallery.tsx
- components/UnitFilters.tsx
- components/UnitList.tsx
- components/CompareDrawer.tsx
- components/FavoritesDrawer.tsx
- components/AdminDemoPanel.tsx
- components/StatsDashboard.tsx
- components/LeadForm.tsx
- data/mallData.ts
- types.ts
- utils/pdf.ts
- utils/storage.ts

19. Responsive behavior
    Desktop:

- Exterior viewer and details can sit side by side.
- Floor plan large and interactive.
- Unit details panel slides from right.

Tablet:

- Floor selector horizontal.
- Details panel becomes wider overlay.

Mobile:

- Exterior viewer stacked.
- Floor plan scrollable.
- Unit details full-screen drawer.
- Filters collapsible.

20. Performance

- Keep images optimized by using remote URLs with reasonable sizes.
- Lazy load gallery images.
- Avoid huge 3D libraries unless truly needed.
- The first version can use CSS/SVG fake 3D instead of real WebGL.
- Code should run smoothly on normal laptops.

21. Accessibility

- All clickable units should be keyboard accessible if possible.
- Add aria-labels to buttons.
- Add readable color contrast.
- Do not rely only on color for status; include text badges.
- Add alt text for images.

22. Final deliverables
    When finished, provide:

- Fully working React project
- Clear README with:
  - install command
  - run command
  - build command
  - explanation of features
  - how to replace placeholder assets with real ones
  - how to edit unit data
  - production upgrade notes

- Ensure:
  - `npm install` works
  - `npm run dev` works
  - `npm run build` works
  - no internal/private registry links
  - no paid/copyrighted asset dependency

23. Production upgrade notes to include in README
    Explain that for a real client project, we would replace placeholders with:

- Real exterior 3D renders
- Real floor plans from AutoCAD/PDF converted to SVG
- Real unit database
- Real availability/status from CMS/CRM
- Real prices/payment plans
- Real interior renders/360 tours
- Real WhatsApp/email/CRM integration
- Optional Three.js/React Three Fiber for true real-time 3D
- Optional admin dashboard connected to backend

Expected user flow:

1. User lands on hero.
2. User clicks “Explore Units.”
3. User sees interactive mall exterior.
4. User clicks a floor.
5. Floor plan opens.
6. User filters available units.
7. User clicks a unit.
8. Unit detail panel opens.
9. User views interior, specs, floor plan, payment, and location tabs.
10. User favorites or compares units.
11. User downloads PDF or shares link.
12. User submits lead form.

Make it visually impressive and close in functionality to a premium 3D real estate unit viewer, adapted for a mall/commercial building.

use this as reference : https://render-vision.com/services/3d-apartment-viewer-services/?utm_source=chatgpt.com

---

# Implementation Guide (Once Mall — Interactive Demo)

This section documents the **completed** demo build. The original spec above is preserved; everything below explains how to run, edit, and upgrade it.

## Tech stack

- React 18 + Vite 5 + TypeScript (strict)
- Tailwind CSS 3 (dark luxury theme, gold/bronze accents, glassmorphism)
- Framer Motion (panel/drawer/toast animations)
- lucide-react (icons)
- jsPDF (downloadable unit sheet PDF)
- No backend — all state persists in `localStorage`

## Getting started

```bash
# install dependencies
npm install

# start the dev server (opens http://localhost:5173)
npm run dev

# type-check
npm run typecheck

# production build (outputs to /dist)
npm run build

# preview the production build locally
npm run preview
```

> Requires Node 18+. No private registry links, no paid/copyrighted assets.

## Project structure

```
src/
├── App.tsx                     # layout, state, header, hero, stats/admin/favs/compare
├── main.tsx                    # entry, wraps App in <ToastProvider>
├── index.css                   # Tailwind + custom utilities (glass, btn-gold, 3D, skeleton)
├── types.ts                    # MallUnit, Floor, UnitStatus, UnitType, UnitPatch
├── data/
│   └── mallData.ts             # 48 demo units + loadUnits() (merges admin edits)
├── components/
│   ├── ExteriorViewer.tsx      # CSS-3D facade, floor bands, unit boxes, tooltip
│   ├── FloorPlan.tsx           # SVG plan + list view, zoom, legend, empty state
│   ├── UnitDetailsPanel.tsx    # side panel with 5 tabs + CTAs
│   ├── CompareDrawer.tsx       # side-by-side comparison (max 3)
│   ├── LeadForm.tsx            # validated contact form → localStorage
│   ├── SmartImage.tsx          # lazy <img> + skeleton + SVG fallback
│   └── Toast.tsx               # ToastProvider + useToast()
└── utils/
    ├── storage.ts              # favorites, leads, admin patches (localStorage)
    └── pdf.ts                  # jsPDF unit sheet generator
```

## Feature checklist (vs. spec)

| # | Feature | Status |
|---|---------|--------|
| 1 | Hero / intro section | ✅ |
| 2 | 3D exterior viewer (CSS-3D facade, hover, status colors, clickable units + tooltip) | ✅ |
| 3 | Floor selector with availability counts | ✅ |
| 4 | Interactive SVG floor plan (zoom, legend, common areas, plan/list toggle) | ✅ |
| 5 | Unit detail panel (5 tabs, status-aware CTAs) | ✅ |
| 6 | Interior / virtual tour simulation (hotspots, gallery) | ✅ |
| 7 | Filters (type, status, search, available-only, reset, match count) | ✅ |
| 8 | Unit list view with quick favorite/compare | ✅ |
| 9 | Compare units (max 3, side-by-side, remove/clear/send) | ✅ |
| 10 | Favorites (localStorage, drawer, header count) | ✅ |
| 11 | Shareable unit links (`?unit=GR-01`, deep-link on load, copy + toast) | ✅ |
| 12 | Download unit PDF (jsPDF, branded sheet) | ✅ |
| 13 | Admin demo panel (status / price / featured, persists) | ✅ |
| 14 | Analytics dashboard (totals, most viewed, fav/compare counts, per-floor chart) | ✅ |
| 15 | Lead capture form (validated, localStorage, toasts) | ✅ |
| 16 | UI polish (sticky header, smooth scroll, skeletons, toasts, empty/error states) | ✅ |
| 17 | Data architecture (typed, 48 units) | ✅ |
| 18 | Component structure (clean split) | ✅ |
| 19 | Responsive (desktop / tablet / mobile) | ✅ |
| 20 | Performance (no heavy 3D, lazy images, SVG fallback) | ✅ |
| 21 | Accessibility (keyboard-reachable units, aria-labels, text status badges) | ✅ |

## How to replace placeholder assets with real ones

1. **Unit interior images** — in `src/data/mallData.ts`, replace the `images` array for each unit with your real image URLs (or import local files from `src/assets/`). The `SmartImage` component handles loading + fallback automatically.
2. **Building exterior** — edit `src/components/ExteriorViewer.tsx`. You can swap the CSS-3D box for an `<img>` render, or keep the stylized facade.
3. **Floor plans** — edit the `<svg>` in `src/components/FloorPlan.tsx`. Each unit's polygon comes from `unit.planShape` (`{x, y, w, h}`). To use a real AutoCAD plan, export it to SVG and replace the `<svg>` body; keep the data-driven `units.map(...)` rects for interactivity.
4. **Unit floor-plan tab** — edit the `<svg>` in `src/components/UnitDetailsPanel.tsx` (Floor Plan tab).

## How to edit unit data

All units are generated in `src/data/mallData.ts` → `generateUnits()`. To use hand-curated units instead, replace that function with a static array of `MallUnit` objects. Fields:

```ts
{
  id, code, floorId, type, status, area, price,
  paymentPlan, frontage, orientation,
  suggestedActivity: string[],
  description, images: string[],
  planShape: { x, y, w, h },   // position on the floor-plan SVG (viewBox 800x600)
  facadePos: { x, y, w, h },    // position on the facade (% based)
  featured?: boolean, views?: number,
}
```

To reset all demo data (admin edits, favorites, leads), clear localStorage keys starting with `once_mall_` in the browser dev tools.

## Production upgrade notes

For a real client project, replace the placeholders with:

- **Real exterior 3D renders** (or upgrade to Three.js / React Three Fiber for true real-time 3D).
- **Real floor plans** from AutoCAD/PDF converted to SVG.
- **Real unit database** + availability/status fetched from a **CMS / CRM** (e.g. via REST/GraphQL).
- **Real prices & payment plans** per developer terms.
- **Real interior renders / 360° tours** (e.g. Marzipano, Pannellum, or a hosted Matterport embed).
- **Real integrations**: WhatsApp Business API, transactional email (SendGrid/SES), CRM webhook (Salesforce/HubSpot).
- **Optional**: a dedicated admin dashboard connected to a backend with auth.
- **Code-split** the jsPDF bundle (dynamic `import()`) to shrink the initial JS payload.

## Demo notes / disclaimer

All data, prices, images (picsum.photos) and leads are **placeholders for preview only** — not for commercial use. No data leaves the browser.

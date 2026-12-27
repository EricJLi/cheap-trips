# Design system

Use `app/style.css` for shared rules and `app/destinations/guides.css` for guide layout. Fonts are bundled in `app/layout.tsx`.

## Typography and colour

| Role | Existing treatment |
| --- | --- |
| Body and controls | DM Sans, 15px base, 400 / 600 / 700 weights |
| Page title | DM Serif Display 400, 40–72px fluid size, 39px on small phones |
| Section heading | DM Serif Display 400, 36px desktop and 30px at 850px and below |
| Card heading and metadata | DM Sans, 21px heading and 14px secondary text |
| Text | Deep green `#162f30`, muted `#657574` |
| Actions | White on teal `#007964`, guide links `#006854` |
| Surfaces | White, pale green `#f2f8f6` for the trip prompt |

## Layout and reuse

- Explore uses 90% width capped at 1180px. Guides cap at 1060px. Share heading styles so the two views stay consistent.
- The results grid starts at three columns with 24px horizontal and 35px vertical gaps. It switches to two columns at 1070px and one at 620px. The search bar stacks at 850px. Guide columns stack at 720px.
- Reuse `.primary` for primary actions, `.outline` for secondary controls and Lucide icons for actions. Preserve visible keyboard focus and accessible names.
- Reuse `DestinationPhoto`, `DestinationLink` and `Guide` in trip details. Card photos use a 1.54 aspect ratio and 18px corners.
- Check mobile and desktop with long place names, currency changes, empty results and open dialogs. Watch for clipped labels and horizontal overflow.

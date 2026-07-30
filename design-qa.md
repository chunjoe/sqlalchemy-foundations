# Design QA: Chapter 10 N+1 visual

- Source visual truth: `/Users/chunjoe/Desktop/Screenshots/截圖 2026-07-29 下午5.52.31.png`
- Implementation URL: `http://localhost:3000/chapter/relationships-and-n-plus-one#lesson-section-2`
- Implementation screenshot: `/var/folders/lf/_4tlqlkd1v7c15dj9j9sbmy80000gn/T/sqlalchemy-ch10-header-row-desktop.png`
- Comparison image: `/var/folders/lf/_4tlqlkd1v7c15dj9j9sbmy80000gn/T/sqlalchemy-ch10-design-comparison.png`
- Desktop viewport and state: `1916 × 1062`, Python tab selected, image collapsed
- Mobile viewport and state: `390 × 844`, Python tab selected, image stacked below code

## Normalization

- Source pixels: `1916 × 1062`
- Implementation pixels: `1916 × 1062`
- CSS viewport: `1916 × 1062`
- Source comparison normalization: resized to `886 × 491`
- Implementation comparison crop: `886 × 464`
- Density handling: implementation capture matched the browser CSS viewport pixel-for-pixel; the source was proportionally resized to the implementation section width before comparison.

## Full-view comparison

The title and introductory copy now occupy the full section row. The code and illustration begin in a separate two-column row below the heading. Browser geometry confirmed that the heading width equals the section width (`886px`) and that the illustration starts below the heading (`figure y=165`, heading bottom `y=149`).

## Focused region comparison

A focused comparison was required because the requested change concerns the title/illustration alignment inside one lesson section. The normalized side-by-side comparison confirms that the title is no longer constrained to the code column and the illustration no longer intrudes into the heading row.

## Fidelity surfaces

- Fonts and typography: existing course typography, weights, wrapping, and hierarchy are unchanged.
- Spacing and layout rhythm: heading is a full-width first row; the two-column content grid starts `16px` below it.
- Colors and tokens: existing course tokens and semantic colors are unchanged.
- Image quality and asset fidelity: the original `1536 × 1024` generated asset remains unmodified and loads at its natural resolution.
- Copy and content: title, introduction, code, caption, and alternative text are unchanged.

## Interaction and responsive checks

- Image expands into the existing lightbox and renders at `1254 × 836` inside the desktop viewport.
- Lightbox closes normally and restores the page state.
- At `390 × 844`, the heading still spans the section, the illustration stacks below the code, and no horizontal page overflow occurs.
- Browser console: no warnings or errors.

## Comparison history

- Earlier P2: the heading was inside the left grid column while the illustration started beside it, so the title did not own the complete row.
- Fix: moved `.section-heading` above `.code-lesson-layout`.
- Post-fix evidence: heading and section widths both measure `886px`; the code and illustration share the next row; desktop and mobile screenshots show no clipping or overlap.

## Findings

No actionable P0, P1, or P2 fidelity issues remain. No additional focused regions were needed because typography, colors, image content, and interactive controls were not changed.

final result: passed

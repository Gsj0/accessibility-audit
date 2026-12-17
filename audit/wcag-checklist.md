# WCAG 2.2 AA checklist

A working checklist for a manual accessibility pass on a web app. Each row is a criterion, what a tester actually does, and the status from the audit of Swag Labs in `audit/report.md`. "Not tested" is written where the audit did not cover it, rather than guessed.

Reference: [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

| # | Criterion | How to check it | Status on Swag Labs |
| --- | --- | --- | --- |
| 1.1.1 | Non-text content | Every image has an `alt`; decorative images have an empty one; icon buttons have a name | Pass (axe) |
| 1.2.x | Time-based media | Captions and transcripts exist | Not applicable (no media) |
| 1.3.1 | Info and relationships | Headings form an outline; lists are lists; tables have headers; landmarks exist | Fail: no `h1` on any page, login page has no landmarks |
| 1.3.2 | Meaningful sequence | DOM order matches the visual order | Not tested |
| 1.3.4 | Orientation | The page works in portrait and landscape | Not tested (desktop only) |
| 1.3.5 | Identify input purpose | `autocomplete` on fields that collect personal data | Not tested |
| 1.4.1 | Use of colour | Colour is never the only signal | Not tested |
| 1.4.3 | Contrast (minimum) | 4.5:1 for text, 3:1 for large text | Pass (axe, five pages) |
| 1.4.4 | Resize text | Text scales to 200% without loss | Not tested |
| 1.4.10 | Reflow | At 320 px wide, no horizontal scrolling | Pass (login, inventory) |
| 1.4.11 | Non-text contrast | Controls and focus rings reach 3:1 | Not tested |
| 1.4.12 | Text spacing | Spacing overrides do not clip content | Not tested |
| 2.1.1 | Keyboard | Every function works from the keyboard | Fail: the cart control is not focusable (A11Y-01) |
| 2.1.2 | No keyboard trap | Focus never gets stuck | No trap seen in a 14-step tab-through; not a full test |
| 2.2.2 | Pause, stop, hide | No auto-moving content | Not applicable |
| 2.4.1 | Bypass blocks | A skip link or landmarks let you skip the header | Fail: no skip link, no landmarks on login (A11Y-04) |
| 2.4.2 | Page titled | Each page has a descriptive `title` | Partial: every page is titled "Swag Labs", none is specific |
| 2.4.3 | Focus order | Tab order follows the visual order | Pass (login form) |
| 2.4.4 | Link purpose | Link text says where it goes | Not tested |
| 2.4.6 | Headings and labels | Headings describe the content; labels are visible | Partial: labels pass, headings missing |
| 2.4.7 | Focus visible | A keyboard user can see where focus is | Fail: no visible focus on the login inputs (A11Y-02) |
| 2.4.11 | Focus not obscured | Focused controls are not hidden behind sticky content | Not tested |
| 2.5.1 | Pointer gestures | No multi-point or path gestures required | Not applicable |
| 2.5.7 | Dragging movements | Nothing requires dragging | Not applicable |
| 2.5.8 | Target size | Targets are at least 24x24 CSS px | Not tested |
| 3.1.1 | Language of page | `lang` is set and correct | Pass (`lang="en"` on the html element) |
| 3.2.1 | On focus | Focus alone does not change context | Not tested |
| 3.3.1 | Error identification | Errors are described in text, not just colour | Pass: error text names the problem |
| 3.3.2 | Labels or instructions | Every input has a visible label | Pass |
| 3.3.3 | Error suggestion | The message says how to fix it | Partial: names the field, no suggestion |
| 3.3.7 | Redundant entry | The form does not ask for the same data twice | Not tested |
| 3.3.8 | Accessible authentication | No puzzle or memory test at login | Pass |
| 4.1.2 | Name, role, value | Custom controls expose a name and a role | Pass, except the cart control's role without keyboard access |
| 4.1.3 | Status messages | Changes are announced without moving focus | Fail: the cart badge has no live region (A11Y-05) |

## How to use this list

Work top to bottom, and for each row write one of four things: pass, fail with the evidence, not applicable with the reason, or not tested. A checklist with no "not tested" rows is usually a checklist nobody finished.

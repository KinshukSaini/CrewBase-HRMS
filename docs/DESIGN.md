# DESIGN.md: Crewbase design system

> Values here match `app/globals.css`. If they disagree, the code wins: fix this file.

## 1. Vibe
- Feel: fresh, calm, friendly
- Looks like: Linear's clean density + a warmer, people-first accent (teal/green, not the usual SaaS purple)
- Never: gradients on UI chrome, glassmorphism, emoji as icons, stock illustrations

## 2. Color tokens (CSS variables in `app/globals.css`)
| Token | Light | Use |
|---|---|---|
| `background` | `#FAFAF9` | page background |
| `surface` | `#FFFFFF` | cards, panels, sidebar |
| `subtle` | `#F4F4F2` | hover, table header, inset areas |
| `border` | `#E7E5E1` | dividers, inputs |
| `foreground` | `#1C1B19` | primary text |
| `muted` | `#6E6A63` | secondary text |
| `primary` | `#0F766E` | main buttons, links, focus, active nav |
| `primary-soft` | `#E6F4F1` | selected states, soft badges |
| `primary-foreground` | `#FFFFFF` | text on primary |
| `success` / `success-soft` | `#15803D` / `#E8F5EC` | present, approved |
| `warning` / `warning-soft` | `#B45309` / `#FDF3E3` | pending, late |
| `danger` / `danger-soft` | `#B91C1C` / `#FCEBEB` | rejected, absent, destructive |
| `info` / `info-soft` | `#1D4ED8` / `#EAF0FD` | on leave, informational |

Rule: one accent (`primary`). Status colors only for statuses.

### Dark theme (`.dark` class on `<html>`, toggled in the top bar, saved in localStorage, defaults to the OS setting)
Deep charcoal, never pure black.
| Token | Dark |
|---|---|
| `background` / `surface` / `subtle` | `#141518` / `#1B1C20` / `#24262B` |
| `border` | `#2E3036` |
| `foreground` / `muted` | `#ECECEE` / `#9A9CA5` |
| `primary` / `primary-soft` / `primary-foreground` | `#2BB5A3` / `#16302D` / `#06201D` |
| `success` / `warning` / `danger` / `info` | `#4ADE80` / `#FBBF24` / `#F87171` / `#7AA7FA` (soft variants are tinted charcoal) |
Every screen must be checked in both themes.

## 3. Typography
- Font: Inter (UI) via `next/font`. Numbers: `tabular-nums`.
| Style | Size / line-height | Weight |
|---|---|---|
| H1 | 24/32 | 600 |
| H2 | 16/24 | 600 |
| Body | 14/20 | 400 |
| Small | 12/16 | 500 |
| Stat | 28/36 | 600 |

## 4. Spacing, radius, shadow
- Spacing: Tailwind units 1, 2, 3, 4, 5, 6, 8, 10, 12 only.
- Page padding: 24px desktop, 16px mobile. Max content width 1200px.
- Radius: `rounded-lg` (8px) buttons and inputs · `rounded-xl` (12px) cards · `rounded-full` avatars, pills.
- Shadow: cards use a border plus `shadow-xs`; `shadow-lg` only for popovers and dialogs.

## 5. Layout
- App shell: left sidebar 240px + top bar 56px + content. Mobile: sidebar becomes a drawer.
- Page header: H1 + one-line description left, one primary action right.

## 6. Components (`components/ui`)
| Component | Variants | Rules |
|---|---|---|
| Button | primary, secondary, ghost, danger · sm, md | One primary per view. Height 36px (md). |
| Card | default | `surface`, 1px `border`, `rounded-xl`, padding 20px. |
| Badge | neutral, success, warning, danger, info, primary | Statuses only. Soft bg + strong text. |
| Avatar | sm, md, lg | Initials on a tinted background derived from the name. |
| Input | default | Label above, 36px. |
| Table | default | `subtle` header, 52px rows, row hover. |
| Empty state | default | Icon + title + one line + CTA. |

## 7. Interaction
- Hover: background to `subtle`. Focus: 2px `primary` ring. Motion 150ms ease-out.

## 8. Copy
- Sentence case. Buttons are verbs. Friendly, never cute. No exclamation marks.

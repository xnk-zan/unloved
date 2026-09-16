---
name: Warm Campus Preloved
colors:
  surface: '#FFFFFF'
  surface-dim: '#e0d9d3'
  surface-bright: '#fff8f3'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#faf2ec'
  surface-container: '#f4ede6'
  surface-container-high: '#eee7e1'
  surface-container-highest: '#e8e1db'
  on-surface: '#1e1b17'
  on-surface-variant: '#504444'
  inverse-surface: '#33302c'
  inverse-on-surface: '#f7efe9'
  outline: '#827474'
  outline-variant: '#d4c2c3'
  surface-tint: '#7c5357'
  primary: '#7c5357'
  on-primary: '#ffffff'
  primary-container: '#e8b4b8'
  on-primary-container: '#6b4448'
  inverse-primary: '#eeb9bd'
  secondary: '#476458'
  on-secondary: '#ffffff'
  secondary-container: '#c7e7d7'
  on-secondary-container: '#4c695c'
  tertiary: '#5e5b7a'
  on-tertiary: '#ffffff'
  tertiary-container: '#c2bde1'
  on-tertiary-container: '#4e4b6a'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdadc'
  primary-fixed-dim: '#eeb9bd'
  on-primary-fixed: '#301216'
  on-primary-fixed-variant: '#623c40'
  secondary-fixed: '#caead9'
  secondary-fixed-dim: '#aecebe'
  on-secondary-fixed: '#032016'
  on-secondary-fixed-variant: '#304c41'
  tertiary-fixed: '#e4dfff'
  tertiary-fixed-dim: '#c7c2e6'
  on-tertiary-fixed: '#1b1833'
  on-tertiary-fixed-variant: '#464361'
  background: '#FFFBF8'
  on-background: '#1e1b17'
  surface-variant: '#e8e1db'
  primary-dark: '#C98D92'
  success: '#7FB88F'
  warning-danger: '#D98C7A'
  text-secondary: '#6B6560'
  border: '#E5DED8'
  whatsapp: '#25D366'
typography:
  headline-lg:
    fontFamily: Newsreader
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Newsreader
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Newsreader
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Newsreader
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-xs:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2.5rem
  space-2xs: 0.25rem
  space-xs: 0.5rem
  space-sm: 0.75rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
  space-3xl: 4rem
---

## Brand & Style

This design system embodies a warm, community-driven student marketplace tailored for Indonesian university life. Departing sharply from aggressive, discount-heavy commercial e-commerce platforms, the visual character is intimate, calm, and trustworthy. It reflects the ethos of peer-to-peer preloved exchanges: sustainable, mindful, and inherently collegiate.

### Aesthetic Foundation
- **Modern Minimalist & Soft Tactile**: High breathing room, clean structural frames, and gentle pastel accents reminiscent of well-cared-for second-hand objects.
- **Tone & Demeanor**: Welcoming, reliable, and humble. Typography pairs an expressive editorial serif for display headings with a clear, humanist sans-serif for functional reading.
- **Density**: Relaxed and spacious. Content is never crammed; whitespace is used purposefully to make each listing feel valued rather than liquidated.

## Colors

The color palette is rooted in soft pastels resting upon a warm, paper-like off-white canvas (`#FFFBF8`). Pure white (`#FFFFFF`) is reserved strictly for cards, modal dialogs, and elevated surfaces to create quiet, natural separation without heavy borders.

### Color Rules & Accessibility
- **Strict Contrast Protection**: Pastel tones (`#E8B4B8`, `#B8D8C8`, `#C9C4E8`) must be used exclusively as surface fills, decorative accents, borders, and badges. They are **never** used as text color over light backgrounds.
- **Typographic Neutral**: Body copy and primary text utilize warm charcoal (`#2D2A26`) to preserve soft contrast against the warm canvas while meeting WCAG AA (4.5:1+) requirements. Secondary copy utilizes `#6B6560`.
- **System States**: Success indicator `#7FB88F` signals active/available listings; `#D98C7A` conveys sold status, report warnings, and destructive actions.
- **WhatsApp Accent**: `#25D366` is deliberately retained in its native brand tone for immediate affordance and high-intent contact triggers.

## Typography

The typography pairs an authoritative, literary serif for titles (`Newsreader`) with the approachable geometry of `Plus Jakarta Sans` for interaction and prose. This duality brings editorial warmth and tactile humanity to product titles and major section headers, while navigation, data tags, and form fields retain high legibility.

### Hierarchy Guidelines
- **Product Titles & Section Headers**: Render in `Newsreader` (`headline-lg`, `headline-md`, `headline-sm`) to invoke the feeling of an authentic boutique or student notice board.
- **Numerical Pricing**: Render using `Plus Jakarta Sans` at `body-lg` weight 600 in `primary-dark` (`#C98D92`) for clear, punchy scannability.
- **Labels & Microcopy**: Render in `label-sm` or `label-xs` using uppercase or sentence case with positive letter-spacing for category pills and status tags.

## Layout & Spacing

Layouts follow a strict 4px horizontal and vertical baseline rhythm: `4px (2xs)`, `8px (xs)`, `12px (sm)`, `16px (md)`, `24px (lg)`, `32px (xl)`, `48px (2xl)`, and `64px (3xl)`.

### Grid & Breakpoints
- **Mobile (<640px)**: 4-column layout with `margin: 1rem` (16px) and `gutter: 1rem` (16px). Cards span 2 columns in catalog view for rapid thumb-driven visual scanning.
- **Tablet (640px - 1024px)**: 8-column layout with `margin-tablet: 1.5rem` (24px) and `gutter: 1.25rem` (20px). Cards span 2 or 4 columns.
- **Desktop (>1024px)**: 12-column layout bounded by a maximum container width of `1200px` centered with `margin-desktop: 2.5rem` (40px) and `gutter-desktop: 1.5rem` (24px). Catalog grid displays 4 distinct items per row.

## Elevation & Depth

Depth is established through low-opacity ambient shadows combined with delicate 1px border lines rather than heavy drop shadows.

### Shadow Tiers
- **Flat / Base**: `border: 1px solid #E5DED8; box-shadow: none;` Used for text inputs, idle cards in dense lists, and table rows.
- **Card Ambient (Resting)**: `box-shadow: 0 2px 8px rgba(45, 42, 38, 0.06); border: 1px solid #E5DED8;` Subtle warm charcoal dispersion that gently lifts white surfaces off the off-white `#FFFBF8` canvas.
- **Card Elevated (Hover / Active)**: `box-shadow: 0 8px 20px rgba(45, 42, 38, 0.08); transform: translateY(-2px);` Smooth 180ms ease transition on card hover.
- **Modal / Floating Sheet**: `box-shadow: 0 16px 36px rgba(45, 42, 38, 0.12);` Used for bottom sheets on mobile, image lightboxes, and confirmation dialogs.

## Shapes

The design system employs consistent radii calibrated for high touch-friendliness and visual softness:
- **Small Controls (8px)**: Inputs, action buttons, filter tags, and thumbnail photo previews.
- **Containers & Cards (12px)**: Listing cards, item gallery showcases, dialog cards, and callout banners.
- **Full Rounded (999px)**: Category pills, verification badges, status chips, and user profile avatars.

## Components

### Buttons
- **Primary CTA ("Jual Barang", "Simpan Listing")**: Background `#E8B4B8`, text `#2D2A26`, radius 8px, font weight 600, padding `10px 20px`. Hover transitions to `#C98D92`.
- **WhatsApp Action Button**: Background `#25D366`, text `#FFFFFF`, radius 8px, minimum height 48px for effortless thumb tapping. Pairs official WhatsApp icon with `title-md` or `label-md` bold typography.
- **Secondary / Ghost**: Outline `1px solid #E5DED8`, background transparent, text `#2D2A26`. Hover state fills with `rgba(232, 180, 184, 0.15)`.
- **Destructive**: Outline or text in `#D98C7A`, background `rgba(217, 140, 122, 0.08)`.

### Cards (Product Listing)
- Pure white (`#FFFFFF`) surface with 12px radius and 1px `#E5DED8` border.
- Media ratio: 1:1 square or 4:5 portrait ratio with `object-fit: cover` and subtle 8px inner top corner radii.
- Information stack: Category badge anchored top-left or directly above title; Title in `Newsreader` (`headline-sm`); Price in `Plus Jakarta Sans` (`body-lg`, `#C98D92`).

### Chips & Badges
- **Category Badge**: Background `#B8D8C8`, text `#2D2A26`, radius 999px, padding `4px 10px`, font `label-sm`.
- **Status "Tersedia"**: Background `rgba(127, 184, 143, 0.16)`, text `#4A855B`, border `1px solid rgba(127, 184, 143, 0.35)`.
- **Status "Terjual"**: Background `rgba(217, 140, 122, 0.16)`, text `#B55B47`, border `1px solid rgba(217, 140, 122, 0.35)`.

### Input Fields & Selects
- Height 44px (minimum touch target), 8px border radius, border `1px solid #E5DED8`, background `#FFFFFF`.
- Placeholder colored in `#6B6560` at 60% opacity.
- Focused state: Border transitions to `#E8B4B8` with an outer soft halo `box-shadow: 0 0 0 3px rgba(232, 180, 184, 0.35)`.

### Checkboxes & Radio Buttons
- 20px size with 4px border radius (checkbox) or circular (radio), border `1.5px solid #E5DED8`. Checked state fills with `#E8B4B8` featuring a `#2D2A26` inner check indicator.

### Empty & Loading States
- **Empty States**: Soft line-art graphics, centered copy in `text-secondary`, complemented by an immediate primary action button.
- **Loading Skeleton**: Shimmer pulse animation over rectangles with matching border radii (12px for cards, 8px for lines) utilizing `#E5DED8` transitioning to `#FFFBF8`.
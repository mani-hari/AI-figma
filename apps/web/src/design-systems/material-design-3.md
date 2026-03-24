# Google Material Design 3

## Theme
- Style: Google Material Design 3 (Material You)
- Mode: Light and Dark (support both, default to light)
- Shape: Rounded (Material 3 shape system — small: 8px, medium: 12px, large: 16px, extra-large: 28px)
- Elevation: Material 3 tonal elevation system (surface tint + shadow)
- Motion: Material 3 easing (emphasized, standard) with duration tokens

## Colors
### Primary
- primary: #6750A4
- on-primary: #FFFFFF
- primary-container: #EADDFF
- on-primary-container: #21005D

### Secondary
- secondary: #625B71
- on-secondary: #FFFFFF
- secondary-container: #E8DEF8
- on-secondary-container: #1D192B

### Tertiary
- tertiary: #7D5260
- on-tertiary: #FFFFFF
- tertiary-container: #FFD8E4
- on-tertiary-container: #31111D

### Error
- error: #B3261E
- on-error: #FFFFFF
- error-container: #F9DEDC
- on-error-container: #410E0B

### Surface
- surface: #FEF7FF
- on-surface: #1D1B20
- surface-variant: #E7E0EC
- on-surface-variant: #49454F
- surface-container-lowest: #FFFFFF
- surface-container-low: #F7F2FA
- surface-container: #F3EDF7
- surface-container-high: #ECE6F0
- surface-container-highest: #E6E0E9

### Outline
- outline: #79747E
- outline-variant: #CAC4D0

## Typography
- Font: Google Sans (fallback: Roboto, sans-serif)
- Display Large: 57px / 64px line-height, -0.25 tracking
- Display Medium: 45px / 52px
- Display Small: 36px / 44px
- Headline Large: 32px / 40px
- Headline Medium: 28px / 36px
- Headline Small: 24px / 32px
- Title Large: 22px / 28px, weight 400
- Title Medium: 16px / 24px, weight 500
- Title Small: 14px / 20px, weight 500
- Body Large: 16px / 24px
- Body Medium: 14px / 20px
- Body Small: 12px / 16px
- Label Large: 14px / 20px, weight 500
- Label Medium: 12px / 16px, weight 500
- Label Small: 11px / 16px, weight 500

## Component Styles

### Buttons
- Filled: primary bg, on-primary text, 20px height (40px touch), 24px horizontal padding, full-rounded ends (20px radius)
- Outlined: transparent bg, 1px outline border, primary text
- Text: no bg, no border, primary text
- Tonal: secondary-container bg, on-secondary-container text
- FAB: 56x56, large-rounded (16px), surface-container-high bg, primary icon
- Extended FAB: auto-width, 56px height, icon + label

### Cards
- Elevated: surface bg, level-1 shadow, 12px radius
- Filled: surface-variant bg, no shadow, 12px radius
- Outlined: surface bg, 1px outline, 12px radius

### Navigation
- Top App Bar: surface bg, on-surface title, 64px height
- Navigation Rail: 80px width, surface-container bg, icons + optional labels
- Navigation Bar (bottom): 80px height, 3-5 destinations, indicator pill on active
- Navigation Drawer: 360px width, surface-container-low bg

### Inputs
- TextField: outlined (1px outline, primary on focus, 56px height, 16px padding) or filled (surface-container-highest bg, bottom border only)
- Search Bar: 56px height, surface-container-high bg, full-rounded

### Lists
- Single-line: 56px height
- Two-line: 72px height
- Three-line: 88px height
- Leading: avatar (40px), icon (24px), or image
- Trailing: text, icon, checkbox, switch

### Chips
- Assist, Filter, Input, Suggestion
- 32px height, 8px radius, 1px outline

### Dialogs
- 280-560px width, 28px radius, surface-container-high bg
- Title + content + actions (right-aligned text buttons)

### Bottom Sheets
- Standard or modal, 28px top radius, drag handle (32x4px, centered)

### Switches, Checkboxes, Radio
- Switch: 52x32px track, 28px handle (24px unchecked)
- Checkbox: 18x18px, 2px radius
- Radio: 20x20px circle

## Layout Principles
- Use 8px grid for all spacing
- Content margins: 16px (compact), 24px (medium), 24px (expanded)
- Max content width: 1200px centered on expanded layouts
- Card grids: 8-16px gap
- Responsive columns: 4 (compact < 600px), 8 (medium 600-840px), 12 (expanded > 840px)
- Navigation: bottom bar for compact, rail for medium, drawer for expanded

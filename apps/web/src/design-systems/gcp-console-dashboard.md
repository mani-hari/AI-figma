# Google Cloud Platform — Console Dashboard

## Theme
- Style: Google Cloud Material Design
- Mode: Light (GCP default) with dark mode support
- Primary: #1A73E8 (Google Blue)
- Surface: #FFFFFF
- Background: #F8F9FA (GCP gray)

## Layout
- Top bar: 64px, white, Google Cloud logo + project selector + search + user avatar
- Left nav: 256px collapsible navigation drawer with icon + label items grouped by category (Compute, Storage, Networking, etc.)
- Main content: fluid width with 24px padding
- Breadcrumb below top bar

## Component Patterns
- Resource cards: outlined card with resource icon, name, status badge, region, and actions dropdown
- Metric cards: stat-card with sparkline, value, label, and trend percentage
- Resource tables: full-width with checkbox selection, sortable columns, filter chips above, pagination below
- Status indicators: green dot (running), yellow (warning), red (error), gray (stopped)
- Action bar: sticky top with "Create" primary button + filter chips + search

## Typical Page Structure
1. Page header with title + "Create [Resource]" button
2. Filter bar with chips for status, region, type
3. Summary metric cards (4-column grid)
4. Main resource table
5. Pagination

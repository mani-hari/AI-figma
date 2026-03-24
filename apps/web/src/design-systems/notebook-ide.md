# Cloud Notebook / Jupyter-Style IDE

## Theme
- Style: Light theme with code-friendly fonts
- Background: #FFFFFF
- Surface: #F8F9FA
- Cell background: #FFFFFF
- Cell border: #E8EAED
- Active cell border-left: 3px solid #1A73E8
- Running cell indicator: blue pulsing left border
- Output background: #F8F9FA
- Code font: JetBrains Mono / Source Code Pro, 14px
- UI font: Google Sans / Roboto, 14px

## Layout
- Top bar: 48px, notebook title (editable), save status, runtime indicator (connected/disconnected), share button, user avatar
- Toolbar: 40px, cell controls (+ Code, + Text, Run, Stop, Restart, Clear Outputs, cell type dropdown)
- Cell list: vertical stack, full-width with 24px horizontal padding, 12px gap between cells
- Right sidebar (optional): table of contents auto-generated from markdown headings, collapsible

## Component Patterns
- Code cell: line numbers (gray), syntax highlighted content, Run button (play icon) on hover at top-left, execution count label [3], output area below (collapsible)
- Markdown cell: rendered markdown by default, double-click to edit, supports headers, lists, latex, images
- Output types: text (monospace), table (pandas DataFrame rendering), chart (matplotlib/plotly embed), image, error (red traceback with expandable frames)
- Cell actions: drag handle (left edge), run, move up/down, delete, convert type, add above/below
- Variable inspector: right panel table showing variable name, type, shape, value preview
- Runtime status: top-right indicator — green dot (connected), orange (busy), gray (disconnected) + RAM/GPU usage bar

## Typical Page Structure
1. Top bar with notebook metadata
2. Toolbar with cell actions
3. Markdown cell: title + description
4. Code cell: import statements → output: confirmation
5. Code cell: data loading → output: DataFrame table preview
6. Code cell: visualization → output: embedded chart
7. Markdown cell: analysis notes
8. Code cell: model training → output: progress bar + metrics table

# Web-Based IDE Interface

## Theme
- Style: Dark theme (VS Code inspired)
- Background: #1E1E1E
- Surface: #252526
- Surface border: #3C3C3C
- Active tab: #1E1E1E (matches editor bg)
- Inactive tab: #2D2D2D
- Text: #CCCCCC
- Accent: #007ACC (blue)
- Success: #4EC9B0
- Warning: #DCDCAA
- Error: #F44747
- String: #CE9178
- Keyword: #569CD6
- Comment: #6A9955

## Layout
- Top bar: 36px, #3C3C3C, menu items (File, Edit, View, Run, Terminal, Help) + window controls
- Activity bar: 48px left column, icon buttons (Explorer, Search, Git, Extensions, Settings)
- Primary sidebar: 260px, file explorer tree with folder/file icons
- Editor area: fluid, tabbed with file tabs at top (35px), code content below
- Panel area (bottom): collapsible, 200px default, tabs for Terminal, Problems, Output, Debug Console
- Status bar: 22px, #007ACC bg, branch name, encoding, language, line:col

## Component Patterns
- File tree: indented list with expand/collapse arrows, file-type icons, context menu on right-click
- Editor tabs: 35px height, close button on hover, dirty indicator (dot), draggable
- Terminal: monospace font (Cascadia Code / Menlo), dark bg (#1E1E1E), colored prompt
- Minimap: 60px wide code overview on right edge of editor
- Breadcrumb: file path segments below tabs, clickable
- Command palette: centered modal, search input at top, filtered list below (Cmd+Shift+P)
- Split panes: vertical or horizontal, drag to resize

## Typical Page Structure
1. Top menu bar
2. Activity bar (left) + Sidebar (file explorer) + Editor area (center) + Minimap (right edge)
3. Bottom panel (terminal/problems)
4. Status bar

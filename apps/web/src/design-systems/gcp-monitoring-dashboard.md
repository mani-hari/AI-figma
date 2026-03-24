# GCP Cloud Monitoring Dashboard

## Theme
- Extends: gcp-console-dashboard.md
- Specialized for data visualization and operational monitoring

## Layout
- Same GCP shell (top bar + left nav)
- Dashboard toolbar: title + time range selector (dropdown) + auto-refresh toggle + "Add widget" button
- Widget grid: 12-column responsive grid, widgets snap to grid
- Each widget is a card with: title bar (drag handle + title + overflow menu), content area, optional legend

## Component Patterns
- Time-series chart: line chart with multiple series, Y-axis label, hover tooltip with values, time on X-axis
- Gauge widget: circular gauge with value, label, and color thresholds (green/yellow/red)
- Stat tile: large number, label, trend arrow (up/down), sparkline background
- Log viewer: monospace table, severity column (colored), timestamp, message, expandable details
- Alert timeline: horizontal timeline with colored dots for incidents (red=critical, orange=warning)
- SLO ring: donut chart showing SLO budget remaining (green=healthy, yellow=burning, red=violated)
- Heatmap: grid cells colored by intensity for latency/error distribution
- Resource utilization bar: horizontal stacked bar with CPU/memory/disk segments

## Typical Page Structure
1. Dashboard toolbar with time controls
2. Top row: 4 stat tiles (requests/sec, error rate, latency p99, active instances)
3. Middle row: 2 time-series charts (traffic + errors) side by side
4. Bottom row: 1 wide log viewer or alert timeline

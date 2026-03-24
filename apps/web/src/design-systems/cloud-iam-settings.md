# Cloud IAM & Admin Settings Page

## Theme
- Extends: gcp-console-dashboard.md
- Specialized for identity, access management, and configuration interfaces

## Layout
- Same GCP shell
- Left content nav: vertical tab list (Principals, Roles, Service Accounts, Org Policies, Audit Logs, etc.)
- Main content: form-heavy layouts with tables

## Component Patterns
- Principals table: avatar + email + name, role chip(s), type badge (User/Service Account/Group), actions (edit, remove)
- Role picker: search input + categorized list (Basic roles, Predefined roles, Custom roles) with description tooltip
- Permission tree: expandable tree with checkboxes, grouped by service (Compute Engine, Cloud Storage, BigQuery)
- Condition builder: form with resource type dropdown, attribute dropdown, operator dropdown, value input — add condition button
- Service account card: robot avatar, email, key count, status, created date, last activity
- Policy editor: JSON/YAML code editor with syntax highlighting for IAM policy documents
- Audit log table: timestamp, principal email, action, resource, status badge (success/denied)

## Typical Page Structure
1. Page header: "IAM & Admin" + description text
2. Left nav: section list with active indicator
3. Top action bar: "Grant Access" primary button + search + filter chips
4. Main: full-width data table with inline editing
5. Slide-over panel (right): role details or principal editing form, 480px wide

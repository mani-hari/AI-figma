export interface DesignSystemTemplate {
  id: string
  name: string
  description: string
  category: 'design-system' | 'template'
  file: string
}

// Import raw markdown content
import materialDesign3Raw from './material-design-3.md?raw'
import gcpConsoleDashboardRaw from './gcp-console-dashboard.md?raw'
import webIdeInterfaceRaw from './web-ide-interface.md?raw'
import gcpMonitoringDashboardRaw from './gcp-monitoring-dashboard.md?raw'
import cloudIamSettingsRaw from './cloud-iam-settings.md?raw'
import notebookIdeRaw from './notebook-ide.md?raw'

export const DESIGN_SYSTEM_TEMPLATES: DesignSystemTemplate[] = [
  {
    id: 'material-design-3',
    name: 'Google Material Design 3',
    description: 'Material You design system with full M3 token specification',
    category: 'design-system',
    file: 'material-design-3.md',
  },
  {
    id: 'gcp-console-dashboard',
    name: 'GCP Console Dashboard',
    description: 'Google Cloud Platform console with resource tables, metrics, and navigation',
    category: 'template',
    file: 'gcp-console-dashboard.md',
  },
  {
    id: 'web-ide-interface',
    name: 'Web IDE Interface',
    description: 'VS Code-inspired dark theme IDE with file explorer, editor tabs, and terminal',
    category: 'template',
    file: 'web-ide-interface.md',
  },
  {
    id: 'gcp-monitoring-dashboard',
    name: 'GCP Monitoring Dashboard',
    description: 'Cloud monitoring with time-series charts, gauges, stat tiles, and log viewer',
    category: 'template',
    file: 'gcp-monitoring-dashboard.md',
  },
  {
    id: 'cloud-iam-settings',
    name: 'Cloud IAM & Admin Settings',
    description: 'Identity and access management with principals table, role picker, and policy editor',
    category: 'template',
    file: 'cloud-iam-settings.md',
  },
  {
    id: 'notebook-ide',
    name: 'Cloud Notebook IDE',
    description: 'Jupyter-style notebook with code cells, markdown, outputs, and variable inspector',
    category: 'template',
    file: 'notebook-ide.md',
  },
]

/** Map of template ID to raw markdown content */
export const DESIGN_SYSTEM_CONTENT: Record<string, string> = {
  'material-design-3': materialDesign3Raw,
  'gcp-console-dashboard': gcpConsoleDashboardRaw,
  'web-ide-interface': webIdeInterfaceRaw,
  'gcp-monitoring-dashboard': gcpMonitoringDashboardRaw,
  'cloud-iam-settings': cloudIamSettingsRaw,
  'notebook-ide': notebookIdeRaw,
}

/** Get raw markdown content for a template by ID */
export function getDesignSystemContent(id: string): string | undefined {
  return DESIGN_SYSTEM_CONTENT[id]
}

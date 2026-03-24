import { useState, useRef, useCallback } from 'react'
import { MessageSquare, Layers, FileText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useCanvasStore } from '@/stores/canvas-store'
import AIChatSidebarContent from './ai-chat-sidebar-content'
import LayerPanelContent from './layer-panel-content'
import PageTabs from '@/components/editor/page-tabs'

export type LeftSidebarTab = 'chat' | 'layers' | 'pages'

const SIDEBAR_MIN_WIDTH = 280
const SIDEBAR_MAX_WIDTH = 480
const SIDEBAR_DEFAULT_WIDTH = 320

export default function LeftSidebar() {
  const { t } = useTranslation()
  const activeTab = useCanvasStore((s) => s.leftSidebarTab)
  const setActiveTab = useCanvasStore((s) => s.setLeftSidebarTab)
  const [width, setWidth] = useState(SIDEBAR_DEFAULT_WIDTH)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const startWidth = useRef(0)

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDragging.current = true
    startX.current = e.clientX
    startWidth.current = width

    const handleMouseMove = (ev: MouseEvent) => {
      if (!isDragging.current) return
      const delta = ev.clientX - startX.current
      const newWidth = Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, startWidth.current + delta))
      setWidth(newWidth)
    }

    const handleMouseUp = () => {
      isDragging.current = false
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [width])

  const tabs: { key: LeftSidebarTab; icon: typeof MessageSquare; label: string }[] = [
    { key: 'chat', icon: MessageSquare, label: t('sidebar.chat') },
    { key: 'layers', icon: Layers, label: t('sidebar.layers') },
    { key: 'pages', icon: FileText, label: t('sidebar.pages') },
  ]

  return (
    <div className="bg-card border-r border-border flex flex-col shrink-0 relative" style={{ width }}>
      {/* Resize handle */}
      <div
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/30 active:bg-primary/50 z-10"
        onMouseDown={handleResizeMouseDown}
      />

      {/* Tab bar */}
      <div className="flex items-center border-b border-border shrink-0">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 h-9 text-xs font-medium transition-colors border-b-2',
                isActive
                  ? 'text-foreground border-primary'
                  : 'text-muted-foreground hover:text-foreground border-transparent hover:border-border',
              )}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {activeTab === 'chat' && <AIChatSidebarContent />}
        {activeTab === 'layers' && <LayerPanelContent />}
        {activeTab === 'pages' && <PageTabs />}
      </div>
    </div>
  )
}

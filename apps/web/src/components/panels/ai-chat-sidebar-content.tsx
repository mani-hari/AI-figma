import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Plus, ChevronUp, Check, Loader2, Paperclip, X, Square, Zap, Search } from 'lucide-react'
import { nanoid } from 'nanoid'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useAIStore } from '@/stores/ai-store'
import { useCanvasStore } from '@/stores/canvas-store'
import { useAgentSettingsStore } from '@/stores/agent-settings-store'
import {
  extractAndApplyDesign,
} from '@/services/ai/design-generator'
import type { AIProviderType } from '@/types/agent-settings'
import ClaudeLogo from '@/components/icons/claude-logo'
import OpenAILogo from '@/components/icons/openai-logo'
import OpenCodeLogo from '@/components/icons/opencode-logo'
import CopilotLogo from '@/components/icons/copilot-logo'
import GeminiLogo from '@/components/icons/gemini-logo'
import ChatMessage from './chat-message'
import { useChatHandlers } from './ai-chat-handlers'
import { FixedChecklist } from './ai-chat-checklist'

const PROVIDER_ICON: Record<AIProviderType, typeof ClaudeLogo> = {
  anthropic: ClaudeLogo,
  openai: OpenAILogo,
  opencode: OpenCodeLogo,
  copilot: CopilotLogo,
  gemini: GeminiLogo,
}

const QUICK_ACTIONS = [
  {
    labelKey: 'ai.quickAction.loginScreen',
    prompt: 'Design a modern mobile login screen with email input, password input, login button, and social login options',
  },
  {
    labelKey: 'ai.quickAction.foodApp',
    prompt: 'Generate a well-designed food mobile app homepage',
  },
  {
    labelKey: 'ai.quickAction.bottomNav',
    prompt: 'Design a mobile app bottom navigation bar with 5 tabs: Home, Search, Add, Messages, Profile',
  },
  {
    labelKey: 'ai.quickAction.colorPalette',
    prompt: 'Suggest a modern color palette for a pet care app',
  },
]

function resolveNextModel(
  models: Array<{ value: string }>,
  currentModel: string,
  preferredModel: string,
): string | null {
  if (models.length === 0) return null
  if (models.some((m) => m.value === currentModel)) return currentModel
  if (models.some((m) => m.value === preferredModel)) return preferredModel
  return models[0].value
}

function ConcurrencyButton() {
  const concurrency = useAIStore((s) => s.concurrency)
  const setConcurrency = useAIStore((s) => s.setConcurrency)
  const isStreaming = useAIStore((s) => s.isStreaming)

  const handleClick = () => {
    setConcurrency(concurrency >= 6 ? 1 : concurrency + 1)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isStreaming}
      title={`Parallel sub-agents: ${concurrency}x (click to cycle)`}
      className={cn(
        'flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-md transition-colors shrink-0',
        concurrency > 1
          ? 'text-primary bg-primary/10 hover:bg-primary/20'
          : 'text-muted-foreground/50 hover:text-muted-foreground hover:bg-secondary',
      )}
    >
      <Zap size={10} />
      <span>{concurrency}x</span>
    </button>
  )
}

/**
 * AI Chat content adapted for the left sidebar layout.
 * Fills the sidebar width and full height. No floating/drag behavior.
 */
export default function AIChatSidebarContent() {
  const { t } = useTranslation()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const messages = useAIStore((s) => s.messages)
  const isStreaming = useAIStore((s) => s.isStreaming)
  const clearMessages = useAIStore((s) => s.clearMessages)
  const chatTitle = useAIStore((s) => s.chatTitle)
  const selectedIds = useCanvasStore((s) => s.selection.selectedIds)
  const stopStreaming = useAIStore((s) => s.stopStreaming)
  const hydrateModelPreference = useAIStore((s) => s.hydrateModelPreference)
  const model = useAIStore((s) => s.model)
  const setModel = useAIStore((s) => s.setModel)
  const selectModel = useAIStore((s) => s.selectModel)
  const availableModels = useAIStore((s) => s.availableModels)
  const setAvailableModels = useAIStore((s) => s.setAvailableModels)
  const modelGroups = useAIStore((s) => s.modelGroups)
  const setModelGroups = useAIStore((s) => s.setModelGroups)
  const isLoadingModels = useAIStore((s) => s.isLoadingModels)
  const setLoadingModels = useAIStore((s) => s.setLoadingModels)
  const providers = useAgentSettingsStore((s) => s.providers)
  const providersHydrated = useAgentSettingsStore((s) => s.isHydrated)
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false)
  const [modelSearch, setModelSearch] = useState('')
  const modelSearchRef = useRef<HTMLInputElement>(null)
  const pendingAttachments = useAIStore((s) => s.pendingAttachments)
  const addPendingAttachment = useAIStore((s) => s.addPendingAttachment)
  const removePendingAttachment = useAIStore((s) => s.removePendingAttachment)
  const { input, setInput, handleSend } = useChatHandlers()
  const noAvailableModels = !isLoadingModels && availableModels.length === 0
  const canUseModel = !isLoadingModels && availableModels.length > 0
  const canSendMessage = canUseModel && !isStreaming && (!!input.trim() || pendingAttachments.length > 0)
  const quickActionsDisabled = !canUseModel || isStreaming

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    hydrateModelPreference()
  }, [hydrateModelPreference])

  useEffect(() => {
    if (!providersHydrated) {
      setLoadingModels(true)
      return
    }

    const connectedProviders = (Object.keys(providers) as AIProviderType[]).filter(
      (p) => providers[p].isConnected && (providers[p].models?.length ?? 0) > 0,
    )

    if (connectedProviders.length > 0) {
      const providerNames: Record<AIProviderType, string> = {
        anthropic: 'Anthropic',
        openai: 'OpenAI',
        opencode: 'OpenCode',
        copilot: 'GitHub Copilot',
        gemini: 'Google Gemini',
      }
      const groups = connectedProviders.map((p) => ({
        provider: p,
        providerName: providerNames[p],
        models: providers[p].models,
      }))
      const flat = groups.flatMap((g) =>
        g.models.map((m) => ({
          value: m.value,
          displayName: m.displayName,
          description: m.description,
        })),
      )
      setModelGroups(groups)
      setAvailableModels(flat)
      const { model: currentModel, preferredModel } = useAIStore.getState()
      const nextModel = resolveNextModel(flat, currentModel, preferredModel)
      if (nextModel && nextModel !== currentModel) {
        setModel(nextModel)
      }
      setLoadingModels(false)
      return
    }

    setModelGroups([])
    setAvailableModels([])
    setLoadingModels(false)
  }, [providers, providersHydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!modelDropdownOpen) {
      setModelSearch('')
      return
    }
    requestAnimationFrame(() => modelSearchRef.current?.focus())
    const handler = (e: MouseEvent) => {
      const panel = panelRef.current
      if (panel && !panel.contains(e.target as Node)) {
        setModelDropdownOpen(false)
      }
    }
    document.addEventListener('pointerdown', handler)
    return () => document.removeEventListener('pointerdown', handler)
  }, [modelDropdownOpen])

  const handleApplyDesign = useCallback((jsonString: string) => {
    const count = extractAndApplyDesign('```json\n' + jsonString + '\n```')
    if (count > 0) {
      useAIStore.setState((s) => {
        const msgs = [...s.messages]
        for (let i = msgs.length - 1; i >= 0; i--) {
          if (msgs[i].role === 'assistant' && msgs[i].content.includes(jsonString.slice(0, 50))) {
            if (!msgs[i].content.includes('\u2705') && !msgs[i].content.includes('<!-- APPLIED -->')) {
              msgs[i] = {
                ...msgs[i],
                content: msgs[i].content + `\n\n<!-- APPLIED -->`,
              }
            }
            break
          }
        }
        return { messages: msgs }
      })
    }
  }, [])

  const processImageFiles = useCallback((files: File[]) => {
    const maxSize = 5 * 1024 * 1024
    const maxCount = 4
    const currentCount = useAIStore.getState().pendingAttachments.length
    const remaining = maxCount - currentCount
    if (remaining <= 0) return

    files.filter((f) => f.type.startsWith('image/') && f.size <= maxSize)
      .slice(0, remaining)
      .forEach((file) => {
        const reader = new FileReader()
        reader.onload = () => {
          const dataUrl = reader.result as string
          const base64 = dataUrl.split(',')[1]
          if (!base64) return
          addPendingAttachment({
            id: nanoid(),
            name: file.name || 'pasted-image.png',
            mediaType: file.type,
            data: base64,
            size: file.size,
          })
        }
        reader.readAsDataURL(file)
      })
  }, [addPendingAttachment])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    processImageFiles(Array.from(files))
    e.target.value = ''
  }, [processImageFiles])

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const files = Array.from(e.clipboardData?.files ?? [])
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (images.length === 0) return
    e.preventDefault()
    processImageFiles(images)
  }, [processImageFiles])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  /** Focus the input — called by Cmd+J when chat tab is already active */
  useEffect(() => {
    const handler = () => {
      inputRef.current?.focus()
    }
    window.addEventListener('ux-nova-focus-chat-input', handler)
    return () => window.removeEventListener('ux-nova-focus-chat-input', handler)
  }, [])

  return (
    <div ref={panelRef} className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm font-medium text-foreground truncate" title={chatTitle}>
            {chatTitle}
          </span>
          {isStreaming && <Loader2 size={13} className="animate-spin text-muted-foreground shrink-0" />}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={clearMessages}
          title={t('ai.newChat')}
        >
          <Plus size={14} />
        </Button>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 overflow-y-auto bg-background/80 px-3.5 py-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-4">
            <p className="text-xs text-muted-foreground mb-4">
              {t('ai.tryExample')}
            </p>
            <div className="flex flex-col gap-2 w-full px-2">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.labelKey}
                  type="button"
                  onClick={() => handleSend(action.prompt)}
                  className={cn(
                    'text-xs text-left px-3.5 py-1 rounded-full bg-secondary/50 border border-border text-muted-foreground transition-colors',
                    quickActionsDisabled
                      ? 'cursor-default'
                      : 'hover:bg-secondary hover:text-foreground',
                  )}
                >
                  {t(action.labelKey)}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground/50 mt-5">
              {t('ai.tipSelectElements')}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              role={msg.role}
              content={msg.content}
              isStreaming={msg.isStreaming && isStreaming}
              onApplyDesign={handleApplyDesign}
              attachments={msg.attachments}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Fixed Checklist */}
      <FixedChecklist messages={messages} isStreaming={isStreaming} />

      {/* Input area */}
      <div className="relative border-t border-border bg-card shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Attachment preview strip */}
        {pendingAttachments.length > 0 && (
          <div className="flex items-center gap-1.5 px-3 pt-2 pb-1 overflow-x-auto">
            {pendingAttachments.map((att) => (
              <div key={att.id} className="relative group shrink-0">
                <img
                  src={`data:${att.mediaType};base64,${att.data}`}
                  alt={att.name}
                  className="w-8 h-8 rounded object-cover border border-border"
                />
                <button
                  type="button"
                  onClick={() => removePendingAttachment(att.id)}
                  className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-foreground text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={8} />
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={isStreaming ? t('ai.generating') : t('ai.designWithAgent')}
          disabled={isStreaming}
          rows={2}
          className="w-full bg-transparent text-sm text-foreground placeholder-muted-foreground px-3.5 pt-3 pb-2 resize-none outline-none max-h-28 min-h-[52px]"
        />

        {/* Bottom bar: model selector + actions */}
        <div className="relative flex items-center justify-between px-2 pb-2">
          {/* Model selector */}
          <button
            type="button"
            onClick={() => setModelDropdownOpen((v) => !v)}
            disabled={isLoadingModels || availableModels.length === 0}
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors px-1.5 py-1 rounded-md hover:bg-secondary"
          >
            {(() => {
              const currentProvider = modelGroups.find((g) =>
                g.models.some((m) => m.value === model),
              )?.provider
              if (currentProvider) {
                const ProvIcon = PROVIDER_ICON[currentProvider]
                return <ProvIcon className="w-3.5 h-3.5 shrink-0" />
              }
              return null
            })()}
            <span className="truncate max-w-[100px]">
              {isLoadingModels
                ? t('ai.loadingModels')
                : noAvailableModels
                  ? t('ai.noModelsConnected')
                  : availableModels.find((m) => m.value === model)?.displayName ?? model}
            </span>
            <ChevronUp size={10} className="shrink-0" />
          </button>

          <div className="flex items-center gap-1 w-full">
            <ConcurrencyButton />

            <span
              className={cn(
                'ml-1 shrink-0 whitespace-nowrap text-[10px] select-none',
                selectedIds.length > 0 ? 'text-muted-foreground/80' : 'text-muted-foreground/40',
              )}
            >
              {t('common.selected', { count: selectedIds.length })}
            </span>

            <div className="ml-auto flex items-center gap-0.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isStreaming || pendingAttachments.length >= 4}
                title={t('ai.attachImage')}
                className="shrink-0 rounded-lg h-7 w-7"
              >
                <Paperclip size={13} />
              </Button>
              {isStreaming ? (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={stopStreaming}
                  title={t('ai.stopGenerating')}
                  className="shrink-0 rounded-lg h-7 w-7 text-destructive hover:text-destructive hover:scale-110 active:scale-95 transition-all duration-150"
                >
                  <Square size={10} fill="currentColor" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleSend()}
                  disabled={!canSendMessage}
                  title={t('ai.sendMessage')}
                  className={cn(
                    'shrink-0 rounded-lg h-7 w-7 transition-all duration-150',
                    canSendMessage
                      ? 'text-foreground hover:text-primary hover:scale-110 active:scale-95'
                      : 'text-muted-foreground/30',
                  )}
                >
                  <Send size={13} />
                </Button>
              )}
            </div>
          </div>

          {/* Upward model dropdown */}
          {modelDropdownOpen && availableModels.length > 0 && (
            <div className="absolute bottom-full left-0 right-0 mb-1 z-[60] rounded-lg border border-border bg-card shadow-xl py-1 max-h-72 flex flex-col">
              <div className="px-2 pt-1 pb-1.5 border-b border-border shrink-0">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary/50">
                  <Search size={12} className="text-muted-foreground shrink-0" />
                  <input
                    ref={modelSearchRef}
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setModelDropdownOpen(false)
                      }
                    }}
                    placeholder={t('ai.searchModels')}
                    className="w-full bg-transparent text-xs text-foreground placeholder-muted-foreground outline-none"
                  />
                  {modelSearch && (
                    <button
                      type="button"
                      onClick={() => setModelSearch('')}
                      className="text-muted-foreground hover:text-foreground shrink-0"
                    >
                      <X size={10} />
                    </button>
                  )}
                </div>
              </div>
              <div className="overflow-y-auto">
                {(() => {
                  const q = modelSearch.toLowerCase().trim()
                  if (modelGroups.length > 0) {
                    const filtered = modelGroups
                      .map((group) => ({
                        ...group,
                        models: group.models.filter(
                          (m) =>
                            !q ||
                            m.displayName.toLowerCase().includes(q) ||
                            m.value.toLowerCase().includes(q) ||
                            group.providerName.toLowerCase().includes(q),
                        ),
                      }))
                      .filter((group) => group.models.length > 0)

                    if (filtered.length === 0) {
                      return (
                        <div className="px-3 py-4 text-xs text-muted-foreground text-center">
                          {t('ai.noModelsFound')}
                        </div>
                      )
                    }

                    return filtered.map((group) => {
                      const GIcon = PROVIDER_ICON[group.provider]
                      return (
                        <div key={group.provider}>
                          <div className="flex items-center gap-1.5 px-3 pt-2.5 pb-1">
                            <GIcon className="w-3 h-3 text-muted-foreground" />
                            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                              {group.providerName}
                            </span>
                          </div>
                          {group.models.map((m, idx) => {
                            const isSelected = m.value === model
                            return (
                              <button
                                key={m.value}
                                type="button"
                                onClick={() => {
                                  selectModel(m.value)
                                  setModelDropdownOpen(false)
                                }}
                                className={cn(
                                  'w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors',
                                  isSelected
                                    ? 'bg-secondary text-foreground'
                                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                                )}
                              >
                                <span className="w-3.5 shrink-0">
                                  {isSelected && <Check size={12} />}
                                </span>
                                <span className="font-medium">{m.displayName}</span>
                                {idx === 0 && !q && (
                                  <span className="text-[9px] text-muted-foreground bg-secondary px-1 py-0.5 rounded ml-auto">
                                    {t('common.best')}
                                  </span>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      )
                    })
                  }

                  const filtered = availableModels.filter(
                    (m) =>
                      !q ||
                      m.displayName.toLowerCase().includes(q) ||
                      m.value.toLowerCase().includes(q),
                  )

                  if (filtered.length === 0) {
                    return (
                      <div className="px-3 py-4 text-xs text-muted-foreground text-center">
                        {t('ai.noModelsFound')}
                      </div>
                    )
                  }

                  return filtered.map((m) => {
                    const isSelected = m.value === model
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => {
                          selectModel(m.value)
                          setModelDropdownOpen(false)
                        }}
                        className={cn(
                          'w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors',
                          isSelected
                            ? 'bg-secondary text-foreground'
                            : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                        )}
                      >
                        <span className="w-3.5 shrink-0">
                          {isSelected && <Check size={12} />}
                        </span>
                        <span className="font-medium">{m.displayName}</span>
                      </button>
                    )
                  })
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

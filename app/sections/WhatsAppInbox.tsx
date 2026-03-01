'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { HiOutlineArrowPath, HiOutlinePaperAirplane, HiOutlineSparkles, HiOutlineChatBubbleLeftRight } from 'react-icons/hi2'

interface WAMessage {
  id: string
  from: string
  contactName: string
  preview: string
  body: string
  timestamp: string
  conversationId: string
  isRead: boolean
}

interface WADraft {
  to: string
  contactName: string
  body: string
  conversationId: string
}

interface WhatsAppInboxProps {
  messages: WAMessage[]
  loading: boolean
  draftLoading: boolean
  sendLoading: boolean
  draft: WADraft | null
  statusMsg: { text: string; type: 'success' | 'error' } | null
  activeAgentId: string | null
  onFetchMessages: () => void
  onSelectMessage: (msg: WAMessage) => void
  onDraftReply: (msg: WAMessage) => void
  onSendReply: (draft: WADraft) => void
  onUpdateDraft: (body: string) => void
  selectedMessage: WAMessage | null
}

export default function WhatsAppInbox({
  messages,
  loading,
  draftLoading,
  sendLoading,
  draft,
  statusMsg,
  activeAgentId,
  onFetchMessages,
  onSelectMessage,
  onDraftReply,
  onSendReply,
  onUpdateDraft,
  selectedMessage,
}: WhatsAppInboxProps) {
  const formatTime = (ts: string) => {
    if (!ts) return ''
    try {
      const d = new Date(ts)
      if (isNaN(d.getTime())) return ts
      return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    } catch { return ts }
  }

  const getInitials = (name: string) => {
    if (!name) return '?'
    const parts = name.split(/[\s]+/)
    return (parts[0]?.[0] ?? '').toUpperCase() + (parts[1]?.[0]?.toUpperCase() ?? '')
  }

  return (
    <div className="flex h-full">
      {/* Left panel - Conversation list */}
      <div className="w-[35%] min-w-[280px] border-r border-border/50 flex flex-col">
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Messages</h2>
          <Button
            size="sm"
            variant="outline"
            onClick={onFetchMessages}
            disabled={loading}
            className="rounded-xl text-xs gap-1.5 backdrop-blur-[16px] bg-white/75 border-white/[0.18]"
          >
            <HiOutlineArrowPath className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            Fetch Messages
          </Button>
        </div>

        <ScrollArea className="flex-1">
          {loading && messages.length === 0 ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-6">
              <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center mb-3">
                <HiOutlineChatBubbleLeftRight className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground mb-1">No messages yet</p>
              <p className="text-xs text-muted-foreground">Click Fetch Messages to load your conversations.</p>
            </div>
          ) : (
            <div className="p-2">
              {messages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => onSelectMessage(msg)}
                  className={cn(
                    "w-full text-left p-3 rounded-xl mb-1 transition-all duration-200",
                    selectedMessage?.id === msg.id
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-secondary/60 border border-transparent"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0",
                      msg.isRead === false ? "bg-emerald-600 text-white" : "bg-secondary text-muted-foreground"
                    )}>
                      {getInitials(msg.contactName || msg.from)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className={cn("text-sm truncate", msg.isRead === false ? "font-semibold text-foreground" : "font-medium text-muted-foreground")}>
                          {msg.contactName || msg.from || 'Unknown'}
                        </span>
                        <span className="text-[10px] text-muted-foreground flex-shrink-0">{formatTime(msg.timestamp)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{msg.preview || msg.body || ''}</p>
                    </div>
                    {msg.isRead === false && (
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right panel - Chat detail */}
      <div className="flex-1 flex flex-col">
        {!selectedMessage ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
              <HiOutlineChatBubbleLeftRight className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-base font-medium text-foreground mb-1">Select a conversation</p>
            <p className="text-sm text-muted-foreground">Choose a message to view the full conversation.</p>
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-border/50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-semibold text-white">
                {getInitials(selectedMessage.contactName || selectedMessage.from)}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{selectedMessage.contactName || selectedMessage.from || 'Unknown'}</h3>
                <p className="text-xs text-muted-foreground">{selectedMessage.from ?? ''}</p>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              {/* Incoming WhatsApp message */}
              <div className="max-w-[85%] mb-6">
                <div className="bg-white border border-border/30 shadow-sm rounded-2xl rounded-tl-md p-4">
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{selectedMessage.body || selectedMessage.preview || ''}</p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 ml-2">{formatTime(selectedMessage.timestamp)}</p>
              </div>

              {/* Draft reply */}
              {draft && draft.conversationId === selectedMessage.conversationId && (
                <div className="flex justify-end mb-4">
                  <div className="max-w-[85%]">
                    <div className="bg-emerald-600/10 border border-emerald-500/20 rounded-2xl rounded-tr-md p-4">
                      <p className="text-xs font-medium text-emerald-700 mb-2 flex items-center gap-1.5">
                        <HiOutlineSparkles className="w-3.5 h-3.5" />
                        AI-Generated Reply
                      </p>
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{draft.body ?? ''}</p>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>

            {/* Draft editor area */}
            <div className="p-4 border-t border-border/50">
              {!draft || draft.conversationId !== selectedMessage.conversationId ? (
                <Button
                  onClick={() => onDraftReply(selectedMessage)}
                  disabled={draftLoading}
                  className="w-full rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700"
                >
                  {draftLoading ? (
                    <HiOutlineArrowPath className="w-4 h-4 animate-spin" />
                  ) : (
                    <HiOutlineSparkles className="w-4 h-4" />
                  )}
                  {draftLoading ? 'Generating draft...' : 'Generate AI Reply'}
                </Button>
              ) : (
                <div className="space-y-3">
                  <Textarea
                    value={draft.body ?? ''}
                    onChange={(e) => onUpdateDraft(e.target.value)}
                    rows={4}
                    className="rounded-xl text-sm resize-none backdrop-blur-[16px] bg-white/75 border-white/[0.18]"
                    placeholder="Edit the AI-generated reply..."
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{(draft.body ?? '').length} characters</span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onDraftReply(selectedMessage)}
                        disabled={draftLoading}
                        className="rounded-xl text-xs gap-1.5"
                      >
                        <HiOutlineArrowPath className={cn("w-3.5 h-3.5", draftLoading && "animate-spin")} />
                        Regenerate
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onSendReply(draft)}
                        disabled={sendLoading || !draft.body}
                        className="rounded-xl text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                      >
                        {sendLoading ? (
                          <HiOutlineArrowPath className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <HiOutlinePaperAirplane className="w-3.5 h-3.5" />
                        )}
                        {sendLoading ? 'Sending...' : 'Send Reply'}
                      </Button>
                    </div>
                  </div>
                  {statusMsg && (
                    <p className={cn("text-xs mt-1", statusMsg.type === 'success' ? 'text-emerald-600' : 'text-red-500')}>
                      {statusMsg.text}
                    </p>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

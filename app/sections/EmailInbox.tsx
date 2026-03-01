'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { HiOutlineArrowPath, HiOutlinePaperAirplane, HiOutlineSparkles, HiOutlineEnvelope } from 'react-icons/hi2'

interface Email {
  id: string
  from: string
  subject: string
  preview: string
  body: string
  timestamp: string
  threadId: string
  isRead: boolean
}

interface Draft {
  to: string
  subject: string
  body: string
  threadId: string
}

interface EmailInboxProps {
  emails: Email[]
  loading: boolean
  draftLoading: boolean
  sendLoading: boolean
  draft: Draft | null
  statusMsg: { text: string; type: 'success' | 'error' } | null
  activeAgentId: string | null
  onFetchEmails: () => void
  onSelectEmail: (email: Email) => void
  onDraftReply: (email: Email) => void
  onSendReply: (draft: Draft) => void
  onUpdateDraft: (body: string) => void
  selectedEmail: Email | null
}

export default function EmailInbox({
  emails,
  loading,
  draftLoading,
  sendLoading,
  draft,
  statusMsg,
  activeAgentId,
  onFetchEmails,
  onSelectEmail,
  onDraftReply,
  onSendReply,
  onUpdateDraft,
  selectedEmail,
}: EmailInboxProps) {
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
    const parts = name.split(/[\s@]+/)
    return parts[0]?.[0]?.toUpperCase() ?? '?'
  }

  return (
    <div className="flex h-full">
      {/* Left panel - Conversation list */}
      <div className="w-[35%] min-w-[280px] border-r border-border/50 flex flex-col">
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Inbox</h2>
          <Button
            size="sm"
            variant="outline"
            onClick={onFetchEmails}
            disabled={loading}
            className="rounded-xl text-xs gap-1.5 backdrop-blur-[16px] bg-white/75 border-white/[0.18]"
          >
            <HiOutlineArrowPath className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            Fetch Emails
          </Button>
        </div>

        <ScrollArea className="flex-1">
          {loading && emails.length === 0 ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : emails.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-6">
              <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center mb-3">
                <HiOutlineEnvelope className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground mb-1">No emails yet</p>
              <p className="text-xs text-muted-foreground">Click Fetch Emails to load your inbox.</p>
            </div>
          ) : (
            <div className="p-2">
              {emails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => onSelectEmail(email)}
                  className={cn(
                    "w-full text-left p-3 rounded-xl mb-1 transition-all duration-200",
                    selectedEmail?.id === email.id
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-secondary/60 border border-transparent"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold flex-shrink-0",
                      email.isRead === false ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                    )}>
                      {getInitials(email.from)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className={cn("text-sm truncate", email.isRead === false ? "font-semibold text-foreground" : "font-medium text-muted-foreground")}>
                          {email.from ?? 'Unknown'}
                        </span>
                        <span className="text-[10px] text-muted-foreground flex-shrink-0">{formatTime(email.timestamp)}</span>
                      </div>
                      <p className={cn("text-xs truncate mb-0.5", email.isRead === false ? "font-medium text-foreground" : "text-muted-foreground")}>
                        {email.subject ?? 'No subject'}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{email.preview ?? ''}</p>
                    </div>
                    {email.isRead === false && (
                      <Badge variant="default" className="text-[10px] px-1.5 py-0 h-4 rounded-full bg-primary flex-shrink-0">New</Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right panel - Email detail */}
      <div className="flex-1 flex flex-col">
        {!selectedEmail ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
              <HiOutlineEnvelope className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-base font-medium text-foreground mb-1">Select a conversation</p>
            <p className="text-sm text-muted-foreground">Choose an email from the inbox to view its details.</p>
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-border/50">
              <h3 className="text-base font-semibold text-foreground mb-1">{selectedEmail.subject ?? 'No subject'}</h3>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>From: <span className="font-medium text-foreground">{selectedEmail.from ?? 'Unknown'}</span></span>
                <span className="text-border">|</span>
                <span>{formatTime(selectedEmail.timestamp)}</span>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              {/* Incoming message */}
              <div className="max-w-[85%] mb-6">
                <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm rounded-2xl rounded-tl-md p-4">
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{selectedEmail.body ?? selectedEmail.preview ?? ''}</p>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 ml-2">{formatTime(selectedEmail.timestamp)}</p>
              </div>

              {/* Draft reply */}
              {draft && draft.threadId === selectedEmail.threadId && (
                <div className="flex justify-end mb-4">
                  <div className="max-w-[85%]">
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl rounded-tr-md p-4">
                      <p className="text-xs font-medium text-primary mb-2 flex items-center gap-1.5">
                        <HiOutlineSparkles className="w-3.5 h-3.5" />
                        AI-Generated Draft
                      </p>
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{draft.body ?? ''}</p>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>

            {/* Draft editor area */}
            <div className="p-4 border-t border-border/50">
              {!draft || draft.threadId !== selectedEmail.threadId ? (
                <Button
                  onClick={() => onDraftReply(selectedEmail)}
                  disabled={draftLoading}
                  className="w-full rounded-xl gap-2"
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
                        onClick={() => onDraftReply(selectedEmail)}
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
                        className="rounded-xl text-xs gap-1.5"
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

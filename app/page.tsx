'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import Sidebar, { type TabId } from './sections/Sidebar'
import EmailInbox from './sections/EmailInbox'
import WhatsAppInbox from './sections/WhatsAppInbox'
import KnowledgeBase from './sections/KnowledgeBase'
import Settings from './sections/Settings'

const EMAIL_AGENT_ID = '69a3e59a1fca737d2fcfdeef'
const WHATSAPP_AGENT_ID = '69a3e58703492e644552d55d'

// -- Types --
interface Email {
  id: string; from: string; subject: string; preview: string; body: string;
  timestamp: string; threadId: string; isRead: boolean;
}
interface EmailDraft { to: string; subject: string; body: string; threadId: string; }

interface WAMessage {
  id: string; from: string; contactName: string; preview: string; body: string;
  timestamp: string; conversationId: string; isRead: boolean;
}
interface WADraft { to: string; contactName: string; body: string; conversationId: string; }

// -- Sample data --
const SAMPLE_EMAILS: Email[] = [
  { id: '1', from: 'Sarah Johnson', subject: 'Order #4521 - Shipping Delay', preview: 'Hi, I placed an order last week and it still hasn\'t shipped...', body: 'Hi,\n\nI placed an order last week (Order #4521) and it still hasn\'t shipped. The estimated delivery was supposed to be yesterday. Can you please look into this and let me know the current status?\n\nThank you,\nSarah Johnson', timestamp: '2026-03-01T14:30:00Z', threadId: 't1', isRead: false },
  { id: '2', from: 'Michael Chen', subject: 'Product Return Request', preview: 'I\'d like to return the wireless headphones I purchased...', body: 'Hello,\n\nI\'d like to return the wireless headphones I purchased on Feb 20th. They are not working as expected - the right earbud has intermittent audio. Order #4498.\n\nPlease send me the return instructions.\n\nBest,\nMichael Chen', timestamp: '2026-03-01T11:15:00Z', threadId: 't2', isRead: false },
  { id: '3', from: 'Emily Rodriguez', subject: 'Billing Question', preview: 'I was charged twice for my subscription renewal...', body: 'Hi Support,\n\nI noticed I was charged twice ($29.99 each) for my subscription renewal on Feb 28th. Could you please refund the duplicate charge?\n\nMy account email is emily.r@example.com\n\nThanks,\nEmily', timestamp: '2026-02-28T16:45:00Z', threadId: 't3', isRead: true },
]

const SAMPLE_WA: WAMessage[] = [
  { id: 'w1', from: '+1-555-0101', contactName: 'David Kim', preview: 'Hey, is the store open on Sundays?', body: 'Hey, is the store open on Sundays? I need to pick up my online order in person.', timestamp: '2026-03-01T13:20:00Z', conversationId: 'c1', isRead: false },
  { id: 'w2', from: '+1-555-0202', contactName: 'Priya Sharma', preview: 'Can I change the color of my order?', body: 'Hi! I just placed order #4530 but I selected the wrong color. Can I change it to Navy Blue instead of Black before it ships?', timestamp: '2026-03-01T10:05:00Z', conversationId: 'c2', isRead: false },
  { id: 'w3', from: '+1-555-0303', contactName: 'Alex Turner', preview: 'Thanks for the quick response!', body: 'Thanks for the quick response! The issue with my account has been resolved. Great customer service!', timestamp: '2026-02-28T09:30:00Z', conversationId: 'c3', isRead: true },
]

// -- ErrorBoundary --
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// -- Parse helper --
function parseAgentResult(result: any) {
  let parsed = result?.response?.result
  if (typeof parsed === 'string') {
    try { parsed = parseLLMJson(parsed) } catch { /* fallback */ }
  }
  const message = parsed?.message ?? result?.response?.message ?? ''
  return { parsed, message }
}

// -- Page --
export default function Page() {
  const [activeTab, setActiveTab] = useState<TabId>('email')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)

  // Email state
  const [emails, setEmails] = useState<Email[]>([])
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [emailDraft, setEmailDraft] = useState<EmailDraft | null>(null)
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailDraftLoading, setEmailDraftLoading] = useState(false)
  const [emailSendLoading, setEmailSendLoading] = useState(false)
  const [emailStatus, setEmailStatus] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // WhatsApp state
  const [waMessages, setWaMessages] = useState<WAMessage[]>([])
  const [selectedWA, setSelectedWA] = useState<WAMessage | null>(null)
  const [waDraft, setWaDraft] = useState<WADraft | null>(null)
  const [waLoading, setWaLoading] = useState(false)
  const [waDraftLoading, setWaDraftLoading] = useState(false)
  const [waSendLoading, setWaSendLoading] = useState(false)
  const [waStatus, setWaStatus] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const showEmailStatus = (text: string, type: 'success' | 'error') => {
    setEmailStatus({ text, type })
    setTimeout(() => setEmailStatus(null), 5000)
  }
  const showWaStatus = (text: string, type: 'success' | 'error') => {
    setWaStatus({ text, type })
    setTimeout(() => setWaStatus(null), 5000)
  }

  // Unread counts
  const emailUnread = sampleMode
    ? SAMPLE_EMAILS.filter((e) => !e.isRead).length
    : emails.filter((e) => !e.isRead).length
  const waUnread = sampleMode
    ? SAMPLE_WA.filter((m) => !m.isRead).length
    : waMessages.filter((m) => !m.isRead).length

  // Email handlers
  const handleFetchEmails = useCallback(async () => {
    if (sampleMode) { setEmails(SAMPLE_EMAILS); return }
    setEmailLoading(true)
    setActiveAgentId(EMAIL_AGENT_ID)
    try {
      const result = await callAIAgent('Fetch my recent incoming emails', EMAIL_AGENT_ID)
      if (result?.success) {
        const { parsed } = parseAgentResult(result)
        const fetchedEmails = Array.isArray(parsed?.emails) ? parsed.emails : []
        setEmails(fetchedEmails)
        if (fetchedEmails.length === 0) showEmailStatus('No emails found.', 'success')
      } else {
        showEmailStatus('Failed to fetch emails. Please try again.', 'error')
      }
    } catch {
      showEmailStatus('Error fetching emails.', 'error')
    } finally {
      setEmailLoading(false)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  const handleEmailDraft = useCallback(async (email: Email) => {
    if (sampleMode) {
      setEmailDraft({
        to: email.from,
        subject: `Re: ${email.subject ?? ''}`,
        body: `Dear ${email.from?.split(/[\s@]/)?.[0] ?? 'Customer'},\n\nThank you for reaching out. I understand your concern regarding "${email.subject ?? ''}".\n\nI have looked into this matter and would like to assure you that we are actively working to resolve it. Please allow 1-2 business days for a complete resolution.\n\nIf you have any further questions, please do not hesitate to reach out.\n\nBest regards,\nOmniServe Support Team`,
        threadId: email.threadId,
      })
      return
    }
    setEmailDraftLoading(true)
    setActiveAgentId(EMAIL_AGENT_ID)
    try {
      const msg = `Draft a reply to this email from ${email.from ?? 'unknown'} about ${email.subject ?? 'no subject'}. Email body: ${email.body ?? email.preview ?? ''}`
      const result = await callAIAgent(msg, EMAIL_AGENT_ID)
      if (result?.success) {
        const { parsed } = parseAgentResult(result)
        const draft = parsed?.draft
        if (draft) {
          setEmailDraft({
            to: draft.to ?? email.from ?? '',
            subject: draft.subject ?? `Re: ${email.subject ?? ''}`,
            body: draft.body ?? '',
            threadId: draft.threadId ?? email.threadId ?? '',
          })
        } else {
          showEmailStatus('Could not generate draft. Try again.', 'error')
        }
      } else {
        showEmailStatus('Failed to generate draft.', 'error')
      }
    } catch {
      showEmailStatus('Error generating draft.', 'error')
    } finally {
      setEmailDraftLoading(false)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  const handleEmailSend = useCallback(async (draft: EmailDraft) => {
    if (sampleMode) {
      showEmailStatus('Reply sent successfully!', 'success')
      setEmailDraft(null)
      return
    }
    setEmailSendLoading(true)
    setActiveAgentId(EMAIL_AGENT_ID)
    try {
      const msg = `Send this reply to ${draft.to ?? 'unknown'} with subject "${draft.subject ?? ''}": ${draft.body ?? ''}`
      const result = await callAIAgent(msg, EMAIL_AGENT_ID)
      if (result?.success) {
        showEmailStatus('Reply sent successfully!', 'success')
        setEmailDraft(null)
      } else {
        showEmailStatus('Failed to send reply.', 'error')
      }
    } catch {
      showEmailStatus('Error sending reply.', 'error')
    } finally {
      setEmailSendLoading(false)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  // WhatsApp handlers
  const handleFetchWA = useCallback(async () => {
    if (sampleMode) { setWaMessages(SAMPLE_WA); return }
    setWaLoading(true)
    setActiveAgentId(WHATSAPP_AGENT_ID)
    try {
      const result = await callAIAgent('Fetch recent WhatsApp messages', WHATSAPP_AGENT_ID)
      if (result?.success) {
        const { parsed } = parseAgentResult(result)
        const msgs = Array.isArray(parsed?.messages) ? parsed.messages : []
        setWaMessages(msgs)
        if (msgs.length === 0) showWaStatus('No messages found.', 'success')
      } else {
        showWaStatus('Failed to fetch messages.', 'error')
      }
    } catch {
      showWaStatus('Error fetching messages.', 'error')
    } finally {
      setWaLoading(false)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  const handleWADraft = useCallback(async (msg: WAMessage) => {
    if (sampleMode) {
      setWaDraft({
        to: msg.from,
        contactName: msg.contactName ?? '',
        body: `Hi ${msg.contactName?.split(' ')?.[0] ?? 'there'}!\n\nThank you for your message. Regarding your inquiry - "${msg.preview ?? msg.body ?? ''}" - I am happy to help.\n\nLet me look into this right away and get back to you with an update shortly.\n\nThank you for your patience!`,
        conversationId: msg.conversationId,
      })
      return
    }
    setWaDraftLoading(true)
    setActiveAgentId(WHATSAPP_AGENT_ID)
    try {
      const prompt = `Draft a WhatsApp reply to ${msg.contactName ?? msg.from ?? 'contact'} about: ${msg.body ?? msg.preview ?? ''}`
      const result = await callAIAgent(prompt, WHATSAPP_AGENT_ID)
      if (result?.success) {
        const { parsed } = parseAgentResult(result)
        const draft = parsed?.draft
        if (draft) {
          setWaDraft({
            to: draft.to ?? msg.from ?? '',
            contactName: draft.contactName ?? msg.contactName ?? '',
            body: draft.body ?? '',
            conversationId: draft.conversationId ?? msg.conversationId ?? '',
          })
        } else {
          showWaStatus('Could not generate draft. Try again.', 'error')
        }
      } else {
        showWaStatus('Failed to generate draft.', 'error')
      }
    } catch {
      showWaStatus('Error generating draft.', 'error')
    } finally {
      setWaDraftLoading(false)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  const handleWASend = useCallback(async (draft: WADraft) => {
    if (sampleMode) {
      showWaStatus('Reply sent successfully!', 'success')
      setWaDraft(null)
      return
    }
    setWaSendLoading(true)
    setActiveAgentId(WHATSAPP_AGENT_ID)
    try {
      const msg = `Send this WhatsApp reply to ${draft.contactName ?? draft.to ?? 'contact'}: ${draft.body ?? ''}`
      const result = await callAIAgent(msg, WHATSAPP_AGENT_ID)
      if (result?.success) {
        showWaStatus('Reply sent successfully!', 'success')
        setWaDraft(null)
      } else {
        showWaStatus('Failed to send reply.', 'error')
      }
    } catch {
      showWaStatus('Error sending reply.', 'error')
    } finally {
      setWaSendLoading(false)
      setActiveAgentId(null)
    }
  }, [sampleMode])

  const displayEmails = sampleMode ? SAMPLE_EMAILS : emails
  const displayWA = sampleMode ? SAMPLE_WA : waMessages

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex font-sans" style={{ background: 'linear-gradient(135deg, hsl(160, 40%, 94%) 0%, hsl(180, 35%, 93%) 30%, hsl(160, 35%, 95%) 60%, hsl(140, 40%, 94%) 100%)' }}>
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} emailUnread={emailUnread} whatsappUnread={waUnread} />
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-border/50 backdrop-blur-[16px] bg-white/60">
            <div>
              <h2 className="text-base font-semibold text-foreground capitalize">
                {activeTab === 'email' ? 'Email Inbox' : activeTab === 'whatsapp' ? 'WhatsApp Messages' : activeTab === 'knowledge' ? 'Knowledge Base' : 'Settings'}
              </h2>
              {activeAgentId && (
                <p className="text-xs text-primary flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Agent processing...
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'email' && (
              <EmailInbox
                emails={displayEmails}
                loading={emailLoading}
                draftLoading={emailDraftLoading}
                sendLoading={emailSendLoading}
                draft={emailDraft}
                statusMsg={emailStatus}
                activeAgentId={activeAgentId}
                onFetchEmails={handleFetchEmails}
                onSelectEmail={setSelectedEmail}
                onDraftReply={handleEmailDraft}
                onSendReply={handleEmailSend}
                onUpdateDraft={(body) => setEmailDraft((prev) => prev ? { ...prev, body } : prev)}
                selectedEmail={selectedEmail}
              />
            )}
            {activeTab === 'whatsapp' && (
              <WhatsAppInbox
                messages={displayWA}
                loading={waLoading}
                draftLoading={waDraftLoading}
                sendLoading={waSendLoading}
                draft={waDraft}
                statusMsg={waStatus}
                activeAgentId={activeAgentId}
                onFetchMessages={handleFetchWA}
                onSelectMessage={setSelectedWA}
                onDraftReply={handleWADraft}
                onSendReply={handleWASend}
                onUpdateDraft={(body) => setWaDraft((prev) => prev ? { ...prev, body } : prev)}
                selectedMessage={selectedWA}
              />
            )}
            {activeTab === 'knowledge' && <KnowledgeBase />}
            {activeTab === 'settings' && <Settings />}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}

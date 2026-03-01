'use client'

import { cn } from '@/lib/utils'
import { HiOutlineEnvelope, HiOutlineChatBubbleLeftRight, HiOutlineBookOpen, HiOutlineCog6Tooth, HiOutlineSquares2X2 } from 'react-icons/hi2'

export type TabId = 'email' | 'whatsapp' | 'knowledge' | 'settings'

interface SidebarProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  emailUnread: number
  whatsappUnread: number
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; description: string }[] = [
  { id: 'email', label: 'Email', icon: HiOutlineEnvelope, description: 'Gmail inbox' },
  { id: 'whatsapp', label: 'WhatsApp', icon: HiOutlineChatBubbleLeftRight, description: 'WhatsApp messages' },
  { id: 'knowledge', label: 'Knowledge Base', icon: HiOutlineBookOpen, description: 'Documents & training' },
  { id: 'settings', label: 'Settings', icon: HiOutlineCog6Tooth, description: 'Configuration' },
]

export default function Sidebar({ activeTab, onTabChange, emailUnread, whatsappUnread }: SidebarProps) {
  const getUnread = (id: TabId) => {
    if (id === 'email') return emailUnread
    if (id === 'whatsapp') return whatsappUnread
    return 0
  }

  return (
    <div className="w-64 h-screen flex flex-col backdrop-blur-[16px] bg-white/75 border-r border-white/[0.18] shadow-md">
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <HiOutlineSquares2X2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground tracking-tight">OmniServe</h1>
            <p className="text-xs text-muted-foreground">Customer Service</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id
          const unread = getUnread(item.id)
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium flex-1">{item.label}</span>
              {unread > 0 && (
                <span className={cn(
                  "min-w-[20px] h-5 flex items-center justify-center rounded-full text-xs font-semibold px-1.5",
                  isActive ? "bg-white/25 text-primary-foreground" : "bg-primary text-primary-foreground"
                )}>
                  {unread}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="p-4 mx-3 mb-3 rounded-xl bg-secondary/60">
        <p className="text-xs font-medium text-foreground mb-1">Agents Status</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-muted-foreground">Email Support Agent</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-muted-foreground">WhatsApp Support Agent</span>
          </div>
        </div>
      </div>
    </div>
  )
}

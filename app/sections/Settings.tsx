'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HiOutlineCog6Tooth, HiOutlineCheckCircle, HiOutlineEnvelope, HiOutlineChatBubbleLeftRight } from 'react-icons/hi2'

export default function Settings() {
  const [waEndpoint, setWaEndpoint] = useState('')
  const [waApiKey, setWaApiKey] = useState('')
  const [tone, setTone] = useState('professional')
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('omniserve_settings')
      if (saved) {
        const parsed = JSON.parse(saved)
        setWaEndpoint(parsed?.waEndpoint ?? '')
        setWaApiKey(parsed?.waApiKey ?? '')
        setTone(parsed?.tone ?? 'professional')
      }
    } catch { /* ignore */ }
  }, [])

  const showStatus = (text: string, type: 'success' | 'error') => {
    setStatusMsg({ text, type })
    setTimeout(() => setStatusMsg(null), 5000)
  }

  const handleSave = () => {
    try {
      localStorage.setItem('omniserve_settings', JSON.stringify({
        waEndpoint,
        waApiKey,
        tone,
      }))
      showStatus('Settings saved successfully.', 'success')
    } catch {
      showStatus('Failed to save settings.', 'error')
    }
  }

  return (
    <div className="h-full p-6 max-w-2xl">
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-1">Settings</h2>
        <p className="text-sm text-muted-foreground">Configure your OmniServe integrations and preferences.</p>
      </div>

      {/* Connection Status */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-foreground mb-3">Connection Status</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <HiOutlineEnvelope className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Gmail</p>
              <p className="text-xs text-muted-foreground">Email Support Agent</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-emerald-600">Connected</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/10 flex items-center justify-center">
              <HiOutlineChatBubbleLeftRight className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">WhatsApp</p>
              <p className="text-xs text-muted-foreground">WhatsApp Support Agent</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-emerald-600">Connected</span>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp API Config */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-foreground mb-3">WhatsApp API Configuration</h3>
        <div className="space-y-4 p-4 rounded-xl backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm">
          <div className="space-y-1.5">
            <Label htmlFor="wa-endpoint" className="text-xs">Endpoint URL</Label>
            <Input
              id="wa-endpoint"
              placeholder="https://api.whatsapp.com/v1/..."
              value={waEndpoint}
              onChange={(e) => setWaEndpoint(e.target.value)}
              className="rounded-xl text-sm backdrop-blur-[16px] bg-white/50 border-white/[0.18]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wa-key" className="text-xs">API Key</Label>
            <Input
              id="wa-key"
              type="password"
              placeholder="Enter your API key"
              value={waApiKey}
              onChange={(e) => setWaApiKey(e.target.value)}
              className="rounded-xl text-sm backdrop-blur-[16px] bg-white/50 border-white/[0.18]"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            WhatsApp integration requires manual setup via Custom Tools or MCP Server.
          </p>
        </div>
      </div>

      {/* Agent Preferences */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-foreground mb-3">Agent Preferences</h3>
        <div className="space-y-4 p-4 rounded-xl backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm">
          <div className="space-y-1.5">
            <Label className="text-xs">Response Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger className="rounded-xl text-sm backdrop-blur-[16px] bg-white/50 border-white/[0.18]">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="friendly">Friendly</SelectItem>
                <SelectItem value="concise">Concise</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground">
            This affects how agents draft replies to customer messages.
          </p>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="rounded-xl gap-1.5">
          <HiOutlineCheckCircle className="w-4 h-4" />
          Save Settings
        </Button>
        {statusMsg && (
          <p className={cn("text-sm", statusMsg.type === 'success' ? 'text-emerald-600' : 'text-red-500')}>
            {statusMsg.text}
          </p>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { uploadAndTrainDocument, getDocuments, deleteDocuments } from '@/lib/ragKnowledgeBase'
import { HiOutlineCloudArrowUp, HiOutlineDocumentText, HiOutlineTrash, HiOutlineArrowPath, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi2'

const RAG_ID = '69a3e56600c2d274880f7f91'

interface KBDocument {
  id?: string
  fileName: string
  fileType: string
  fileSize?: number
  status?: string
  uploadedAt?: string
  documentCount?: number
}

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState<KBDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const showStatus = (text: string, type: 'success' | 'error') => {
    setStatusMsg({ text, type })
    setTimeout(() => setStatusMsg(null), 5000)
  }

  const fetchDocs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getDocuments(RAG_ID)
      if (res?.success && Array.isArray(res.documents)) {
        setDocuments(res.documents)
      } else {
        setDocuments([])
      }
    } catch {
      showStatus('Failed to load documents.', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDocs()
  }, [fetchDocs])

  const handleUpload = async (files: FileList | File[]) => {
    const fileArr = Array.from(files)
    if (fileArr.length === 0) return
    setUploading(true)
    let successCount = 0
    let failCount = 0
    for (const file of fileArr) {
      try {
        await uploadAndTrainDocument(RAG_ID, file)
        successCount++
      } catch {
        failCount++
      }
    }
    setUploading(false)
    if (successCount > 0) showStatus(`${successCount} file(s) uploaded successfully.`, 'success')
    if (failCount > 0) showStatus(`${failCount} file(s) failed to upload.`, 'error')
    fetchDocs()
  }

  const handleDelete = async (fileName: string) => {
    setDeleting(fileName)
    try {
      await deleteDocuments(RAG_ID, [fileName])
      showStatus(`"${fileName}" deleted.`, 'success')
      setDeleteConfirm(null)
      fetchDocs()
    } catch {
      showStatus(`Failed to delete "${fileName}".`, 'error')
    } finally {
      setDeleting(null)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files) {
      handleUpload(e.dataTransfer.files)
    }
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-1">Knowledge Base</h2>
        <p className="text-sm text-muted-foreground">Upload documents to train your support agents with business-specific information.</p>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 mb-6",
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-secondary/30",
          uploading && "pointer-events-none opacity-60"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={(e) => { if (e.target.files) handleUpload(e.target.files) }}
        />
        <div className="flex flex-col items-center">
          {uploading ? (
            <HiOutlineArrowPath className="w-10 h-10 text-primary mb-3 animate-spin" />
          ) : (
            <HiOutlineCloudArrowUp className="w-10 h-10 text-muted-foreground mb-3" />
          )}
          <p className="text-sm font-medium text-foreground mb-1">
            {uploading ? 'Uploading and training...' : 'Drop files here or click to upload'}
          </p>
          <p className="text-xs text-muted-foreground">Accepted formats: PDF, DOCX, TXT</p>
        </div>
      </div>

      {statusMsg && (
        <div className={cn(
          "flex items-center gap-2 p-3 rounded-xl mb-4 text-sm",
          statusMsg.type === 'success' ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
        )}>
          {statusMsg.type === 'success' ? (
            <HiOutlineCheckCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <HiOutlineXCircle className="w-4 h-4 flex-shrink-0" />
          )}
          {statusMsg.text}
        </div>
      )}

      {/* Document Table */}
      <div className="flex-1 backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Documents</h3>
          <Button size="sm" variant="ghost" onClick={fetchDocs} disabled={loading} className="text-xs gap-1.5 rounded-xl">
            <HiOutlineArrowPath className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        <ScrollArea className="h-[calc(100%-48px)]">
          {loading && documents.length === 0 ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3">
                  <Skeleton className="w-8 h-8 rounded-lg" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-6">
              <HiOutlineDocumentText className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">No documents yet</p>
              <p className="text-xs text-muted-foreground">Upload documents above to get started.</p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {documents.map((doc) => (
                <div key={doc.fileName} className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/30 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                    <HiOutlineDocumentText className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{doc.fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'Unknown date'}
                    </p>
                  </div>
                  <Badge variant={doc.status === 'active' ? 'default' : 'secondary'} className={cn(
                    "text-[10px] rounded-full",
                    doc.status === 'active' ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""
                  )}>
                    {doc.status ?? 'processing'}
                  </Badge>
                  {deleteConfirm === doc.fileName ? (
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(doc.fileName)}
                        disabled={deleting === doc.fileName}
                        className="h-7 text-xs rounded-lg px-2"
                      >
                        {deleting === doc.fileName ? 'Deleting...' : 'Confirm'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteConfirm(null)}
                        className="h-7 text-xs rounded-lg px-2"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteConfirm(doc.fileName)}
                      className="h-7 w-7 p-0 rounded-lg text-muted-foreground hover:text-red-500"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

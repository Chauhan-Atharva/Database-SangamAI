// src/components/shared/CitationBadge.tsx
'use client'
import * as Tooltip from '@radix-ui/react-tooltip'
import { FileTextIcon } from 'lucide-react'

interface Props {
  sourceId: string
  text?: string
}

export function CitationBadge({ sourceId, text }: Props) {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-mono
                           bg-indigo-950 text-indigo-300 cursor-help border border-indigo-800
                           hover:bg-indigo-900 transition-colors">
            <FileTextIcon className="w-3 h-3" />
            <span>[{sourceId.substring(0, 8)}]</span>
          </span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className="bg-slate-800 text-slate-200 text-[10px] rounded-lg p-3 max-w-xs
                       border border-slate-700 shadow-2xl z-50 animate-in fade-in zoom-in duration-200"
            sideOffset={4}
          >
            <div className="space-y-1">
              <p className="font-mono text-indigo-400 font-bold uppercase tracking-widest border-b border-slate-700 pb-1 mb-2 text-[8px]">
                Knowledge Base Entry: {sourceId}
              </p>
              <p className="leading-relaxed">{text || "Verified intelligence record from the BharatSangam knowledge graph."}</p>
            </div>
            <Tooltip.Arrow className="fill-slate-800" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}

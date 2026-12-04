import React, { useState } from 'react';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SelectorHeader({ icon: Icon, title, pills = [], selectedKey, onSelect, action, onBack, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-card border border-border rounded-2xl mb-4 overflow-hidden">
      <div className="flex items-center gap-3 p-4">
        {onBack && (
          <button onClick={onBack} className="h-11 w-11 rounded-lg bg-muted flex items-center justify-center shrink-0" aria-label="Back">
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
        )}
        <div className="h-11 w-11 rounded-lg bg-secondary flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
        <h1 className="flex-1 text-lg font-semibold text-foreground">{title}</h1>
        {action}
        <button
          onClick={() => setOpen((o) => !o)}
          className="h-11 w-11 flex items-center justify-center rounded-full bg-muted text-foreground"
          aria-label="Toggle filters"
        >
          <ChevronDown className={cn('h-5 w-5 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      {open && pills.length > 0 && (
        <div className="px-4 pb-4 space-y-2">
          {pills.map((p) => (
            <button
              key={p.key}
              onClick={() => onSelect?.(p.key)}
              className={cn(
                'w-full min-h-11 flex items-center text-left text-sm transition',
                selectedKey === p.key ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      {open && children && <div className="border-t border-border">{children}</div>}
    </div>
  );
}
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { EASE } from '@/utils/motion';

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  side?: 'right' | 'left';
  className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  side = 'right',
  className,
}: SheetProps) {
  const reduce = useReducedMotion();
  const slideOffset = side === 'right' ? '100%' : '-100%';

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild>
              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                className="fixed inset-0 z-[70] bg-teal-deep/50 backdrop-blur-sm"
              />
            </DialogPrimitive.Overlay>

            <DialogPrimitive.Content asChild>
              <motion.div
                initial={reduce ? { opacity: 1 } : { x: slideOffset }}
                animate={{ x: 0 }}
                exit={reduce ? { opacity: 0 } : { x: slideOffset }}
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                className={cn(
                  'fixed inset-y-0 z-[80] flex w-full max-w-md flex-col bg-mist shadow-2xl outline-none',
                  side === 'right'
                    ? 'right-0 border-l border-aqua/40'
                    : 'left-0 border-r border-aqua/40',
                  className
                )}
              >
                <div className="flex items-start justify-between gap-4 border-b border-aqua/35 bg-white px-5 py-4 sm:px-6">
                  <div>
                    <DialogPrimitive.Title className="font-display text-lg font-bold tracking-tight text-teal-deep">
                      {title}
                    </DialogPrimitive.Title>
                    {description && (
                      <DialogPrimitive.Description className="mt-0.5 text-xs text-ink-muted">
                        {description}
                      </DialogPrimitive.Description>
                    )}
                  </div>
                  <DialogPrimitive.Close
                    aria-label="Close panel"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-aqua/40 bg-mist text-teal-deep transition-colors hover:border-teal hover:bg-teal hover:text-white"
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </DialogPrimitive.Close>
                </div>

                <div className="flex-1 overflow-y-auto">{children}</div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

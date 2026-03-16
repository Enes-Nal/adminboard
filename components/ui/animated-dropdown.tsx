'use client'

import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/src/lib/utils'

export interface AnimatedDropdownItem {
  value?: string
  name: React.ReactNode
  link?: string
  icon?: React.ReactNode
  disabled?: boolean
  variant?: 'default' | 'danger'
  onSelect?: () => void
}

export interface AnimatedDropdownProps {
  items?: AnimatedDropdownItem[]
  text?: string
  className?: string
  trigger?: React.ReactNode
  children?: React.ReactNode
  align?: 'left' | 'center' | 'right'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeOnSelect?: boolean
  selectedValues?: string[]
  panelClassName?: string
  buttonClassName?: string
  itemClassName?: string
}

function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [handler, ref])
}

export default function AnimatedDropdown({
  items = [],
  text = 'Select option',
  className,
  trigger,
  children,
  align = 'center',
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  selectedValues = [],
  panelClassName,
  buttonClassName,
  itemClassName,
}: AnimatedDropdownProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isOpen = open ?? internalOpen
  const wrapperRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()

  const setIsOpen = (nextOpen: boolean) => {
    if (open === undefined) {
      setInternalOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
  }

  useClickOutside(wrapperRef, () => setIsOpen(false))

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen])

  const panelPosition = useMemo(() => {
    if (align === 'left') {
      return 'left-0'
    }

    if (align === 'right') {
      return 'right-0'
    }

    return 'left-1/2 -translate-x-1/2'
  }, [align])

  const hasItems = items.length > 0

  return (
    <div
      ref={wrapperRef}
      data-state={isOpen ? 'open' : 'closed'}
      className={cn('group relative inline-block', className)}
    >
      {trigger ? (
        <div
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          onClick={() => setIsOpen(!isOpen)}
          className="cursor-pointer"
        >
          {trigger}
        </div>
      ) : (
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'inline-flex h-10 w-full items-center justify-between gap-3 rounded-[1.1rem] border border-neutral-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,247,245,0.98))] px-4 py-2 text-left text-sm text-neutral-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-[transform,box-shadow,border-color,background-color,color] duration-200 hover:border-neutral-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:bg-neutral-0',
            buttonClassName,
          )}
        >
          <span className="min-w-0 truncate">{text}</span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="shrink-0 text-neutral-400"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </button>
      )}

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            id={listboxId}
            role="listbox"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={cn(
              'absolute top-[calc(100%+0.5rem)] z-50 min-w-full overflow-hidden rounded-[1.35rem] border border-neutral-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,244,240,0.98))] p-1.5 shadow-[0_24px_60px_-34px_rgba(17,24,39,0.45)] backdrop-blur-xl',
              panelPosition,
              panelClassName,
            )}
          >
            {hasItems ? (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  visible: {
                    transition: {
                      staggerChildren: 0.03,
                    },
                  },
                }}
              >
                {items.map((item, index) => {
                  const isSelected = item.value ? selectedValues.includes(item.value) : false
                  const content = (
                    <>
                      <span className="flex min-w-0 items-center gap-3">
                        {item.icon ? <span className="shrink-0 opacity-75">{item.icon}</span> : null}
                        <span className="truncate">{item.name}</span>
                      </span>
                      {isSelected ? <Check className="h-4 w-4 shrink-0 text-neutral-900" /> : null}
                    </>
                  )

                  const baseClassName = cn(
                    'flex w-full items-center justify-between gap-3 rounded-[1rem] px-3 py-2.5 text-sm transition-colors duration-150',
                    item.variant === 'danger'
                      ? 'text-error-text hover:bg-error-bg/80'
                      : 'text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-900',
                    item.disabled && 'cursor-not-allowed opacity-50',
                    itemClassName,
                  )

                  const handleSelect = () => {
                    if (item.disabled) {
                      return
                    }
                    item.onSelect?.()
                    if (closeOnSelect) {
                      setIsOpen(false)
                    }
                  }

                  if (item.link) {
                    return (
                      <motion.a
                        key={item.value ?? index}
                        href={item.link}
                        variants={{
                          hidden: { opacity: 0, x: -20 },
                          visible: { opacity: 1, x: 0 },
                        }}
                        className={cn(baseClassName, 'no-underline')}
                        onClick={handleSelect}
                      >
                        {content}
                      </motion.a>
                    )
                  }

                  return (
                    <motion.button
                      key={item.value ?? index}
                      type="button"
                      variants={{
                        hidden: { opacity: 0, x: -20 },
                        visible: { opacity: 1, x: 0 },
                      }}
                      className={baseClassName}
                      onClick={handleSelect}
                      disabled={item.disabled}
                    >
                      {content}
                    </motion.button>
                  )
                })}
              </motion.div>
            ) : (
              children
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

'use client'

import { ReactNode } from 'react'

interface AdminPageHeaderProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  actionIcon?: ReactNode
  containerClassName?: string
  titleClassName?: string
  descriptionClassName?: string
  buttonClassName?: string
}

export const AdminPageHeader = ({
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  containerClassName,
  titleClassName,
  descriptionClassName,
  buttonClassName,
}: AdminPageHeaderProps) => {
  return (
    <div
      className={
        containerClassName ||
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6'
      }
    >
      <div>
        <h1
          className={
            titleClassName ||
            'text-3xl font-black text-slate-900 tracking-tight uppercase'
          }
        >
          {title}
        </h1>
        <p className={descriptionClassName || 'text-slate-500 font-medium'}>
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <button
          className={
            buttonClassName ||
            'flex items-center gap-2 rounded-lg bg-brand-mint px-6 py-4 text-sm font-black text-white hover:bg-brand-mint/90 transition-all'
          }
          onClick={onAction}
        >
          {actionIcon}
          {actionLabel}
        </button>
      )}
    </div>
  )
}

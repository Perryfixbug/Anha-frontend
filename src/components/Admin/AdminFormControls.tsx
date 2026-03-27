'use client'

import { ComponentProps, ReactNode } from 'react'

const mergeClasses = (...parts: Array<string | undefined>) =>
  parts.filter(Boolean).join(' ')

interface AdminFormFieldProps {
  label: string
  required?: boolean
  children: ReactNode
  className?: string
}

export const AdminFormField = ({
  label,
  required,
  children,
  className,
}: AdminFormFieldProps) => {
  return (
    <div className={mergeClasses('space-y-1', className)}>
      <p className="text-[10px] font-black text-slate-500 uppercase ml-1">
        {label}
        {required ? ' *' : ''}
      </p>
      {children}
    </div>
  )
}

type AdminFormInputProps = ComponentProps<'input'>

export const AdminFormInput = ({
  className,
  ...props
}: AdminFormInputProps) => {
  return (
    <input
      className={mergeClasses(
        'w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all',
        className,
      )}
      {...props}
    />
  )
}

type AdminFormSelectProps = ComponentProps<'select'>

export const AdminFormSelect = ({
  className,
  ...props
}: AdminFormSelectProps) => {
  return (
    <select
      className={mergeClasses(
        'w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all',
        className,
      )}
      {...props}
    />
  )
}

type AdminFormTextareaProps = ComponentProps<'textarea'>

export const AdminFormTextarea = ({
  className,
  ...props
}: AdminFormTextareaProps) => {
  return (
    <textarea
      className={mergeClasses(
        'w-full bg-slate-50 border-2 border-transparent px-5 py-3.5 font-medium resize-none focus:bg-white focus:border-brand-mint/20 outline-none transition-all',
        className,
      )}
      {...props}
    />
  )
}

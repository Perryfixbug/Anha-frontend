'use client'

import { ComponentProps, ReactNode } from 'react'
import {
  AdminFormField,
  AdminFormInput,
  AdminFormSelect,
  AdminFormTextarea,
} from '@/components/Admin/AdminFormControls'

interface FieldOption {
  value: string
  label: string
}

interface BaseFieldConfig {
  key: string
  label: string
  required?: boolean
  wrapperClassName?: string
  note?: ReactNode
}

interface InputFieldConfig extends BaseFieldConfig {
  kind: 'input'
  inputProps: ComponentProps<'input'>
}

interface SelectFieldConfig extends BaseFieldConfig {
  kind: 'select'
  selectProps: ComponentProps<'select'>
  options: FieldOption[]
}

interface TextareaFieldConfig extends BaseFieldConfig {
  kind: 'textarea'
  textareaProps: ComponentProps<'textarea'>
}

interface CustomFieldConfig extends BaseFieldConfig {
  kind: 'custom'
  render: () => ReactNode
}

export type AdminDynamicFormFieldConfig =
  | InputFieldConfig
  | SelectFieldConfig
  | TextareaFieldConfig
  | CustomFieldConfig

export interface AdminDynamicFormSectionConfig {
  key: string
  columns?: 1 | 2 | 3
  fields: AdminDynamicFormFieldConfig[]
  className?: string
}

interface AdminDynamicFormProps {
  sections: AdminDynamicFormSectionConfig[]
  className?: string
}

const sectionColumnsClass = (columns: 1 | 2 | 3 = 1) => {
  if (columns === 3) return 'grid grid-cols-3 gap-4'
  if (columns === 2) return 'grid grid-cols-2 gap-4'
  return 'space-y-4'
}

const renderField = (field: AdminDynamicFormFieldConfig) => {
  switch (field.kind) {
    case 'input':
      return <AdminFormInput {...field.inputProps} />
    case 'select':
      return (
        <AdminFormSelect {...field.selectProps}>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </AdminFormSelect>
      )
    case 'textarea':
      return <AdminFormTextarea {...field.textareaProps} />
    case 'custom':
      return field.render()
    default:
      return null
  }
}

export const AdminDynamicForm = ({
  sections,
  className,
}: AdminDynamicFormProps) => {
  return (
    <div className={className || 'space-y-4'}>
      {sections.map((section) => (
        <div
          key={section.key}
          className={section.className || sectionColumnsClass(section.columns)}
        >
          {section.fields.map((field) => (
            <AdminFormField
              key={field.key}
              className={field.wrapperClassName}
              label={field.label}
              required={field.required}
            >
              {renderField(field)}
              {field.note}
            </AdminFormField>
          ))}
        </div>
      ))}
    </div>
  )
}

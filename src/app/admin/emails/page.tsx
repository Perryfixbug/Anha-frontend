'use client'

/* eslint-disable jsx-a11y/label-has-associated-control */
import { FormEvent, useMemo, useState } from 'react'
import { Mail, Megaphone, Send, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'

import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { BroadcastEmailPayload, emailModel } from '@/services/models/emailModel'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

type CampaignType = NonNullable<BroadcastEmailPayload['campaignType']>

interface BroadcastFormState {
  campaignType: CampaignType
  ctaLabel: string
  ctaUrl: string
  imageUrl: string
  message: string
  preheader: string
  productName: string
  productUrl: string
  subject: string
  testEmail: string
  title: string
  voucherCode: string
}

const initialForm: BroadcastFormState = {
  campaignType: 'voucher',
  ctaLabel: 'Mua ngay',
  ctaUrl: 'http://localhost:3000/products',
  imageUrl: '',
  message:
    'Một ưu đãi mới đang chờ bạn. Dùng chiến dịch này để giới thiệu voucher, sản phẩm mới hoặc bộ sưu tập theo mùa.',
  preheader: 'Ưu đãi mới từ Anhà Furni',
  productName: '',
  productUrl: '',
  subject: 'Ưu đãi mới từ Anhà Furni',
  testEmail: '',
  title: 'Làm mới không gian sống cùng Anhà Furni',
  voucherCode: '',
}

const fieldClass =
  'w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-brand-mint focus:ring-1 focus:ring-brand-mint'

const textareaClass = `${fieldClass} min-h-32 resize-y leading-6`

export default function AdminEmailsPage() {
  const [form, setForm] = useState<BroadcastFormState>(initialForm)
  const [isSending, setIsSending] = useState(false)

  const preview = useMemo(
    () => ({
      ctaLabel: form.ctaLabel || 'Shop now',
      title: form.title || 'Broadcast title',
      message: form.message || 'Broadcast message',
    }),
    [form.ctaLabel, form.message, form.title],
  )

  const updateField = (
    field: keyof BroadcastFormState,
    value: string | CampaignType,
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const buildPayload = (testOnly: boolean): BroadcastEmailPayload => ({
    campaignType: form.campaignType,
    ctaLabel: form.ctaLabel.trim() || undefined,
    ctaUrl: form.ctaUrl.trim() || undefined,
    imageUrl: form.imageUrl.trim() || undefined,
    message: form.message.trim(),
    preheader: form.preheader?.trim() || undefined,
    productName: form.productName?.trim() || undefined,
    productUrl: form.productUrl?.trim() || undefined,
    subject: form.subject.trim(),
    testEmail: testOnly ? form.testEmail.trim() : undefined,
    title: form.title.trim(),
    voucherCode: form.voucherCode?.trim().toUpperCase() || undefined,
  })

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await submit(false)
  }

  const submit = async (testOnly: boolean) => {
    if (!form.subject.trim() || !form.title.trim() || !form.message.trim()) {
      toast.error('Vui lòng nhập tiêu đề email, tiêu đề nội dung và nội dung')
      return
    }

    if (testOnly && !form.testEmail.trim()) {
      toast.error('Vui lòng nhập email test trước')
      return
    }

    setIsSending(true)
    const [result, error] = await emailModel.broadcast(buildPayload(testOnly))
    setIsSending(false)

    if (error || !result) {
      toast.error(error?.message || 'Không thể đưa email vào hàng chờ gửi')
      return
    }

    toast.success(
      result.mode === 'test'
        ? `Đã đưa email test tới ${form.testEmail} vào hàng chờ`
        : `Đã đưa broadcast tới ${result.queued} người đăng ký vào hàng chờ`,
    )
  }

  return (
    <div className="mx-auto max-w-[1180px] space-y-8">
      <AdminPageHeader
        actionIcon={<Megaphone className="h-5 w-5" />}
        actionLabel="Gửi broadcast"
        description="Tạo chiến dịch email cho voucher, sản phẩm mới và thông báo cửa hàng."
        title="Email broadcast"
        onAction={() => submit(false)}
      />

      <form
        className="grid gap-6 lg:grid-cols-[1fr_380px]"
        onSubmit={handleSend}
      >
        <section className="space-y-5 rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Loại chiến dịch
              </span>
              <select
                className={fieldClass}
                value={form.campaignType}
                onChange={(event) =>
                  updateField(
                    'campaignType',
                    event.target.value as CampaignType,
                  )
                }
              >
                <option value="voucher">Voucher</option>
                <option value="product">Sản phẩm mới</option>
                <option value="announcement">Thông báo</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Tiêu đề email
              </span>
              <input
                className={fieldClass}
                value={form.subject}
                onChange={(event) => updateField('subject', event.target.value)}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
              Dòng xem trước
            </span>
            <input
              className={fieldClass}
              value={form.preheader}
              onChange={(event) => updateField('preheader', event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
              Tiêu đề nội dung
            </span>
            <input
              className={fieldClass}
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
              Nội dung
            </span>
            <textarea
              className={textareaClass}
              value={form.message}
              onChange={(event) => updateField('message', event.target.value)}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Mã voucher
              </span>
              <input
                className={`${fieldClass} uppercase`}
                placeholder="SALE20"
                value={form.voucherCode}
                onChange={(event) =>
                  updateField('voucherCode', event.target.value.toUpperCase())
                }
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Tên sản phẩm
              </span>
              <input
                className={fieldClass}
                placeholder="Bộ sưu tập sofa mới"
                value={form.productName}
                onChange={(event) =>
                  updateField('productName', event.target.value)
                }
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                URL hình ảnh
              </span>
              <input
                className={fieldClass}
                placeholder="https://..."
                value={form.imageUrl}
                onChange={(event) =>
                  updateField('imageUrl', event.target.value)
                }
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Link nút bấm
              </span>
              <input
                className={fieldClass}
                value={form.ctaUrl}
                onChange={(event) => updateField('ctaUrl', event.target.value)}
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Chữ trên nút
              </span>
              <input
                className={fieldClass}
                value={form.ctaLabel}
                onChange={(event) =>
                  updateField('ctaLabel', event.target.value)
                }
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-500">
                Email test
              </span>
              <input
                className={fieldClass}
                placeholder="you@example.com"
                type="email"
                value={form.testEmail}
                onChange={(event) =>
                  updateField('testEmail', event.target.value)
                }
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              disabled={isSending}
              type="button"
              onClick={() => submit(true)}
            >
              <Mail className="h-4 w-4" />
              Gửi test
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-mint px-5 py-3 text-sm font-black text-white transition hover:bg-brand-mintHover disabled:opacity-50"
              disabled={isSending}
              type="submit"
            >
              <Send className="h-4 w-4" />
              Gửi tới người đã đăng ký
            </button>
          </div>
        </section>

        <aside className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <Sparkles className="h-5 w-5 text-brand-mint" />
            <h2 className="text-sm font-black uppercase tracking-wide">
              Xem trước
            </h2>
          </div>
          <div className="overflow-hidden rounded-md border border-slate-200">
            {form.imageUrl && (
              <img
                alt=""
                className="aspect-[16/9] w-full object-cover"
                src={optimizeCloudinaryUrl(form.imageUrl)}
              />
            )}
            <div className="space-y-4 p-5">
              <p className="text-xs font-black uppercase tracking-wider text-brand-mint">
                {form.campaignType}
              </p>
              <h3 className="text-2xl font-black leading-tight text-slate-950">
                {preview.title}
              </h3>
              <p className="text-sm font-medium leading-6 text-slate-500">
                {preview.message}
              </p>
              {form.voucherCode && (
                <div className="rounded-md border border-dashed border-brand-mint bg-brand-mint/10 p-3">
                  <p className="text-[11px] font-black uppercase text-slate-500">
                    Mã voucher
                  </p>
                  <p className="mt-1 text-xl font-black tracking-wider text-slate-900">
                    {form.voucherCode}
                  </p>
                </div>
              )}
              <button
                className="rounded-md bg-brand-mint px-4 py-3 text-sm font-black text-white"
                type="button"
              >
                {preview.ctaLabel}
              </button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  )
}

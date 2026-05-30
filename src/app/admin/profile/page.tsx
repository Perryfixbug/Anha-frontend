'use client'

import { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import {
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { ROUTES } from '@/constants/routes'
import { useAuthContext } from '@/context/auth'
import { userModel } from '@/services/models/userModel'
import { ROLE } from '@/types'
import { optimizeCloudinaryUrl } from '@/utils/cloudinary'

export default function AdminProfilePage() {
  const router = useRouter()
  const { user, fetchProfile } = useAuthContext()
  const [profileForm, setProfileForm] = useState({
    email: user?.email || '',
    name: user?.name || '',
    phone: user?.phone || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    confirm_password: '',
    current_password: '',
    new_password: '',
  })
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)

  const displayName = user?.name?.trim() || user?.email || 'Admin'
  const isGoogleAccount = user?.auth_provider === 'google'
  const isProtectedAdmin = user?.role === ROLE.ADMIN

  useEffect(() => {
    setProfileForm({
      email: user?.email || '',
      name: user?.name || '',
      phone: user?.phone || '',
    })
  }, [user?.email, user?.name, user?.phone])

  const handleSaveProfile = async () => {
    if (!user?.public_id) return

    const name = profileForm.name.trim()
    const email = profileForm.email.trim()
    const phone = profileForm.phone.trim()

    if (!name || !email) {
      toast.error('Vui lòng nhập tên và email')
      return
    }

    setIsSavingProfile(true)
    const [, error] = await userModel.update(
      {
        email,
        name,
        phone: phone || null,
      },
      user.public_id,
    )
    setIsSavingProfile(false)

    if (error) {
      toast.error(error.message || 'Không thể cập nhật hồ sơ')
      return
    }

    await fetchProfile()
    toast.success('Đã cập nhật hồ sơ')
  }

  const handleChangePassword = async () => {
    if (isGoogleAccount) return
    if (!passwordForm.current_password || !passwordForm.new_password) {
      toast.error('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới')
      return
    }
    if (passwordForm.new_password.length < 8) {
      toast.error('Mật khẩu mới phải có ít nhất 8 ký tự')
      return
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('Mật khẩu xác nhận không khớp')
      return
    }

    setIsChangingPassword(true)
    const [, error] = await userModel.changeMyPassword({
      current_password: passwordForm.current_password,
      new_password: passwordForm.new_password,
    })
    setIsChangingPassword(false)

    if (error) {
      toast.error(error.message || 'Không thể đổi mật khẩu')
      return
    }

    setPasswordForm({
      confirm_password: '',
      current_password: '',
      new_password: '',
    })
    toast.success('Đã đổi mật khẩu')
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Xóa vĩnh viễn tài khoản admin này? Hành động này không thể hoàn tác.',
    )
    if (!confirmed) return

    setIsDeletingAccount(true)
    const [, error] = await userModel.deleteMyAccount()
    setIsDeletingAccount(false)

    if (error) {
      toast.error(error.message || 'Không thể xóa tài khoản')
      return
    }

    toast.success('Đã xóa tài khoản')
    router.replace(ROUTES.LOGIN)
    window.location.reload()
  }

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-brand-mint text-2xl font-bold text-white">
              {user?.avatar_url ? (
                <img
                  alt={displayName}
                  className="h-full w-full object-cover"
                  src={optimizeCloudinaryUrl(user.avatar_url)}
                />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-950">
                Hồ sơ admin
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                {displayName} · {user?.role || 'admin'}
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-mint/10 px-4 py-2 text-sm font-bold text-brand-mint">
            <ShieldCheck className="h-4 w-4" />
            Tài khoản quản trị
          </span>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <SectionTitle
            description="Cập nhật thông tin hiển thị trong trang quản trị."
            icon={UserRound}
            title="Thông tin tài khoản"
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <AdminField htmlFor="admin-profile-name" label="Tên hiển thị">
              <input
                className="admin-profile-input"
                id="admin-profile-name"
                value={profileForm.name}
                onChange={(event) =>
                  setProfileForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
            </AdminField>
            <AdminField htmlFor="admin-profile-email" label="Email">
              <input
                className="admin-profile-input"
                id="admin-profile-email"
                type="email"
                value={profileForm.email}
                onChange={(event) =>
                  setProfileForm((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
              />
            </AdminField>
            <AdminField htmlFor="admin-profile-phone" label="Số điện thoại">
              <input
                className="admin-profile-input"
                id="admin-profile-phone"
                value={profileForm.phone}
                onChange={(event) =>
                  setProfileForm((current) => ({
                    ...current,
                    phone: event.target.value,
                  }))
                }
              />
            </AdminField>
            <div className="grid gap-3 rounded-md bg-slate-50 p-4 text-sm font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {user?.email || 'Chưa có email'}
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {user?.phone || 'Chưa có số điện thoại'}
              </span>
            </div>
          </div>
          <button
            className="mt-5 rounded-md bg-brand-mint px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-mintHover disabled:opacity-60"
            disabled={isSavingProfile}
            type="button"
            onClick={handleSaveProfile}
          >
            {isSavingProfile ? 'Đang lưu...' : 'Lưu hồ sơ'}
          </button>
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <SectionTitle
            description="Đổi mật khẩu hoặc xem phương thức đăng nhập của tài khoản."
            icon={KeyRound}
            title="Bảo mật"
          />
          {isGoogleAccount ? (
            <div className="mt-6 rounded-md border border-brand-mint/20 bg-brand-mint/10 p-4 text-sm font-bold text-brand-mint">
              Đăng nhập bằng Google
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <AdminField
                htmlFor="admin-profile-current-password"
                label="Mật khẩu hiện tại"
              >
                <input
                  className="admin-profile-input"
                  id="admin-profile-current-password"
                  type="password"
                  value={passwordForm.current_password}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      current_password: event.target.value,
                    }))
                  }
                />
              </AdminField>
              <AdminField
                htmlFor="admin-profile-new-password"
                label="Mật khẩu mới"
              >
                <input
                  className="admin-profile-input"
                  id="admin-profile-new-password"
                  type="password"
                  value={passwordForm.new_password}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      new_password: event.target.value,
                    }))
                  }
                />
              </AdminField>
              <AdminField
                htmlFor="admin-profile-confirm-password"
                label="Xác nhận mật khẩu"
              >
                <input
                  className="admin-profile-input"
                  id="admin-profile-confirm-password"
                  type="password"
                  value={passwordForm.confirm_password}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      confirm_password: event.target.value,
                    }))
                  }
                />
              </AdminField>
              <button
                className="rounded-md border border-brand-mint px-5 py-3 text-sm font-bold text-brand-mint transition hover:bg-brand-mint hover:text-white disabled:opacity-60"
                disabled={isChangingPassword}
                type="button"
                onClick={handleChangePassword}
              >
                {isChangingPassword ? 'Đang lưu...' : 'Đổi mật khẩu'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-md border border-rose-200 bg-white p-6 shadow-sm">
          <SectionTitle
            description="Xóa tài khoản admin và gỡ quyền truy cập trang quản trị."
            icon={Trash2}
            title="Vùng nguy hiểm"
            danger
          />
          {isProtectedAdmin && (
            <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
              Tài khoản admin không thể tự xóa trong phần hồ sơ.
            </p>
          )}
          <button
            className="mt-6 rounded-md border border-rose-300 px-5 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
            disabled={isDeletingAccount || isProtectedAdmin}
            type="button"
            onClick={handleDeleteAccount}
          >
            {isDeletingAccount ? 'Đang xóa tài khoản...' : 'Xóa tài khoản'}
          </button>
        </div>
      </section>
    </div>
  )
}

function SectionTitle({
  danger,
  description,
  icon: Icon,
  title,
}: {
  danger?: boolean
  description: string
  icon: LucideIcon
  title: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
          danger
            ? 'bg-rose-50 text-rose-600'
            : 'bg-brand-mint/10 text-brand-mint'
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2
          className={`text-lg font-black ${
            danger ? 'text-rose-700' : 'text-slate-950'
          }`}
        >
          {title}
        </h2>
        <p className="mt-1 text-sm font-medium text-slate-500">{description}</p>
      </div>
    </div>
  )
}

function AdminField({
  children,
  htmlFor,
  label,
}: {
  children: ReactNode
  htmlFor: string
  label: string
}) {
  return (
    <div className="space-y-2">
      <label
        className="block text-xs font-black uppercase tracking-wide text-slate-500"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
    </div>
  )
}

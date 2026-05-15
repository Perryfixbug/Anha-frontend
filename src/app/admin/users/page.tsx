'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import {
  UserPlus,
  Shield,
  Trash2,
  Loader2,
  Edit,
  Ban,
  User as UserIcon,
  Eye,
} from 'lucide-react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

import { userModel } from '@/services/models/userModel'
import { User, ROLE } from '@/types'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/Dialog'
import { AdminSearchToolbar } from '@/components/Admin/AdminSearchToolbar'
import { AdminPageHeader } from '@/components/Admin/AdminPageHeader'
import { AdminTableSection } from '@/components/Admin/AdminTableSection'
import {
  AdminDynamicForm,
  AdminDynamicFormSectionConfig,
} from '@/components/Admin/AdminDynamicForm'

const PAGE_SIZE = 10

const extractUsers = (data: any): User[] => {
  if (Array.isArray(data)) return data as User[]
  const items =
    (data as any)?.data || (data as any)?.items || (data as any)?.results || []
  return Array.isArray(items) ? (items as User[]) : []
}

const isUserBlocked = (user?: User | null) => {
  return !!user?.block_until && dayjs(user.block_until).isAfter(dayjs())
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [page, setPage] = useState(1)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [isBanOpen, setIsBanOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [banDays, setBanDays] = useState(7)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    const [data, requestError] = await userModel.getAll({ limit: 100 })
    if (requestError) {
      toast.error(requestError.message || 'Lỗi tải dữ liệu')
    } else if (data) {
      setUsers(extractUsers(data))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  useEffect(() => {
    setPage(1)
  }, [searchTerm, roleFilter])

  /* ---------- Actions ---------- */
  const handleToggleBan = useCallback(
    async (targetUser?: User | null) => {
      const user = targetUser || selectedUser
      if (!user) return
      if (!user.public_id) {
        toast.error('Thiếu public_id tài khoản, không thể chặn/mở chặn.')
        return
      }

      setIsSubmitting(true)

      const isCurrentlyBanned = isUserBlocked(user)
      const action = isCurrentlyBanned
        ? userModel.unban(String(user.public_id))
        : userModel.ban(String(user.public_id))

      const [, err] = await action
      if (err) {
        toast.error(err.message || 'Thao tác thất bại')
      } else {
        toast.success(isCurrentlyBanned ? 'Đã bỏ chặn' : 'Đã chặn người dùng')
        setIsBanOpen(false)
        loadUsers()
      }
      setIsSubmitting(false)
    },
    [loadUsers, selectedUser],
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const form = e.currentTarget
    const formData = new FormData(form)
    const rawData: any = {}
    formData.forEach((value, key) => {
      rawData[key] = value
    })

    const userData: any = {
      name: String(rawData.name),
      email: String(rawData.email),
      role: rawData.role as ROLE,
    }

    if (!selectedUser && String(rawData.password).length < 8) {
      toast.error('Mật khẩu tối thiểu 8 ký tự!')
      setIsSubmitting(false)
      return
    }
    if (!selectedUser) userData.password = String(rawData.password)

    const action = selectedUser
      ? userModel.update(userData, String(selectedUser.public_id))
      : userModel.create(userData)
    const [, err] = await action

    if (err) {
      toast.error(err.message || 'Lỗi hệ thống')
    } else {
      toast.success('Thành công!')
      setIsDialogOpen(false)
      loadUsers()
    }
    setIsSubmitting(false)
  }

  const confirmDelete = async () => {
    if (!selectedUser?.public_id) return
    setIsSubmitting(true)
    const [, err] = await userModel.delete(String(selectedUser.public_id))
    if (err) {
      toast.error(err.message || 'Xóa thất bại')
    } else {
      toast.success('Đã xóa')
      setIsDeleteOpen(false)
      loadUsers()
    }
    setIsSubmitting(false)
  }

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchRole = roleFilter === 'all' || u.role === roleFilter
      return matchSearch && matchRole
    })
  }, [users, searchTerm, roleFilter])

  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filteredUsers.slice(start, start + PAGE_SIZE)
  }, [filteredUsers, page])

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE)),
    [filteredUsers.length],
  )

  const columns = useMemo(
    () => [
      {
        name: 'Người dùng',
        render: (u: User) => (
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
              {u.avatar_url ? (
                <img
                  alt=""
                  className="h-full w-full object-cover rounded-full"
                  src={u.avatar_url}
                />
              ) : (
                <UserIcon className="h-4 w-4 text-slate-300" />
              )}
            </div>
            <div className="overflow-hidden text-left">
              <p className="font-bold text-slate-900 truncate">{u.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
            </div>
          </div>
        ),
      },
      {
        name: 'Vai trò',
        render: (u: User) => (
          <div className="flex items-center gap-2 w-[120px] text-left">
            <Shield
              className={`h-3.5 w-3.5 ${
                u.role === ROLE.ADMIN ? 'text-brand-mint' : 'text-slate-400'
              }`}
            />
            <span className="capitalize text-xs font-bold text-slate-600">
              {u.role}
            </span>
          </div>
        ),
      },
      {
        name: 'Trạng thái',
        render: (u: User) => (
          <div className="w-[130px] text-left">
            <Badge
              className="text-[10px] px-2 py-0.5 font-bold"
              type={isUserBlocked(u) ? 'error' : 'success'}
            >
              {isUserBlocked(u) ? 'Đã chặn' : 'Hoạt động'}
            </Badge>
          </div>
        ),
      },
      {
        name: 'Thao tác',
        headerClassName: 'text-left w-[160px]',
        render: (u: User) => {
          const blocked = isUserBlocked(u)
          return (
            <div className="flex items-center justify-start gap-1 w-[160px]">
              <button
                className="p-2 text-slate-400 hover:text-brand-mint transition-colors"
                type="button"
                onClick={() => {
                  setSelectedUser(u)
                  setIsViewOpen(true)
                }}
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                className={`p-2 rounded-md transition-colors ${
                  blocked
                    ? 'text-green-500 hover:bg-green-50'
                    : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50'
                }`}
                type="button"
                onClick={() => {
                  setSelectedUser(u)
                  if (blocked) {
                    handleToggleBan(u)
                  } else {
                    setIsBanOpen(true)
                  }
                }}
              >
                {blocked ? (
                  <Shield className="h-4 w-4 opacity-50" />
                ) : (
                  <Ban className="h-4 w-4" />
                )}
              </button>
              <button
                className="p-2 text-slate-400 hover:text-blue-500 transition-colors"
                type="button"
                onClick={() => {
                  setSelectedUser(u)
                  setIsDialogOpen(true)
                }}
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                type="button"
                onClick={() => {
                  setSelectedUser(u)
                  setIsDeleteOpen(true)
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )
        },
      },
    ],
    [handleToggleBan],
  )

  const userFormSections = useMemo<AdminDynamicFormSectionConfig[]>(
    () => [
      {
        key: 'identity',
        fields: [
          {
            key: 'name',
            kind: 'input',
            label: 'Họ và tên',
            required: true,
            inputProps: {
              id: 'input-name',
              name: 'name',
              defaultValue: selectedUser?.name,
              required: true,
            },
          },
          {
            key: 'email',
            kind: 'input',
            label: 'Email liên hệ',
            required: true,
            inputProps: {
              id: 'input-email',
              name: 'email',
              type: 'email',
              defaultValue: selectedUser?.email,
              required: true,
            },
          },
        ],
      },
      {
        key: 'password',
        fields: selectedUser
          ? []
          : [
              {
                key: 'password',
                kind: 'input' as const,
                label: 'Mật khẩu khởi tạo',
                required: true,
                inputProps: {
                  id: 'input-password',
                  name: 'password',
                  type: 'password',
                  minLength: 8,
                  required: true,
                  placeholder: '••••••••',
                },
              },
            ],
      },
      {
        key: 'role',
        fields: [
          {
            key: 'role',
            kind: 'select',
            label: 'Vai trò hệ thống',
            selectProps: {
              id: 'input-role',
              name: 'role',
              defaultValue: selectedUser?.role || ROLE.USER,
            },
            options: [
              { value: ROLE.USER, label: 'User' },
              { value: ROLE.MANAGER, label: 'Manager' },
              { value: ROLE.ADMIN, label: 'Admin' },
            ],
          },
        ],
      },
    ],
    [selectedUser],
  )

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <AdminPageHeader
        actionIcon={<UserPlus className="h-5 w-5 stroke-[2.5px]" />}
        actionLabel="THÊM THÀNH VIÊN"
        description="Quản lý tài khoản và phân quyền."
        title="HỆ THỐNG NHÂN SỰ"
        onAction={() => {
          setSelectedUser(null)
          setIsDialogOpen(true)
        }}
      />
      <AdminSearchToolbar
        filters={[
          {
            id: 'role-filter',
            ariaLabel: 'Lọc theo vai trò',
            value: roleFilter,
            onChange: setRoleFilter,
            allLabel: 'Tất cả vai trò',
            allValue: 'all',
            options: [
              { label: 'Người dùng', value: ROLE.USER },
              { label: 'Quản lý', value: ROLE.MANAGER },
              { label: 'Quản trị viên', value: ROLE.ADMIN },
            ],
            widthClassName: 'sm:w-72',
          },
        ]}
        resultCount={filteredUsers.length}
        resultLabel="thành viên"
        searchAriaLabel="Tìm kiếm thành viên"
        searchPlaceholder="Tìm theo tên hoặc email..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <AdminTableSection
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      >
        <Table
          columns={columns}
          data={paginatedUsers}
          isFirstLoading={loading}
        />
      </AdminTableSection>

      {/* MODAL CHI TIẾT */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-md rounded-md p-8 border-none">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="h-24 w-24 rounded-full border-4 border-slate-50 shadow-inner overflow-hidden">
              {selectedUser?.avatar_url ? (
                <img
                  alt=""
                  className="h-full w-full object-cover"
                  src={selectedUser.avatar_url}
                />
              ) : (
                <div className="h-full w-full bg-slate-100 flex items-center justify-center">
                  <UserIcon className="h-10 w-10 text-slate-300" />
                </div>
              )}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {selectedUser?.name}
              </h2>
              <Badge
                className="mt-1 uppercase text-[9px] font-black"
                type="success"
              >
                {selectedUser?.role}
              </Badge>
            </div>
          </div>
          <div className="mt-8 space-y-3 bg-slate-50 p-5 rounded-md">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400 font-black uppercase text-[10px]">
                Email:
              </span>
              <span className="font-bold text-slate-700">
                {selectedUser?.email}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400 font-black uppercase text-[10px]">
                Ngày tạo:
              </span>
              <span className="font-bold text-slate-700">
                {dayjs(selectedUser?.createdAt).format('DD/MM/YYYY')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400 font-black uppercase text-[10px]">
                Trạng thái:
              </span>
              <span
                className={`font-bold ${
                  selectedUser?.block_until ? 'text-red-500' : 'text-green-500'
                }`}
              >
                {selectedUser?.block_until ? 'Đang bị chặn' : 'Hoạt động'}
              </span>
            </div>
          </div>
          <button
            className="w-full mt-6 py-4 bg-slate-900 text-white rounded-md font-black text-sm uppercase transition-all hover:bg-slate-800"
            onClick={() => setIsViewOpen(false)}
          >
            Đóng
          </button>
        </DialogContent>
      </Dialog>

      {/* MODAL THÊM/SỬA */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md rounded-md p-8 border-none">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase text-slate-900 tracking-tight">
              {selectedUser ? 'Chỉnh sửa' : 'Tạo mới'}
            </DialogTitle>
          </DialogHeader>
          <form className="space-y-5 mt-4 text-left" onSubmit={handleSubmit}>
            <AdminDynamicForm
              sections={userFormSections.filter(
                (section) => section.fields.length > 0,
              )}
            />
            <DialogFooter className="pt-4 border-t border-slate-100 flex gap-3">
              <button
                className="flex-1 py-3 text-sm font-black text-slate-400 uppercase"
                type="button"
                onClick={() => setIsDialogOpen(false)}
              >
                Hủy
              </button>
              <button
                className="flex-[2] py-3 bg-slate-900 text-white rounded-md font-black text-sm uppercase shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}{' '}
                {selectedUser ? 'Lưu thay đổi' : 'Tạo nhân sự'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL BAN */}
      <Dialog open={isBanOpen} onOpenChange={setIsBanOpen}>
        <DialogContent className="max-w-sm rounded-md p-8 border-none text-center">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Ban className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 uppercase">
            Chặn nhân sự
          </h3>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            Chọn số ngày muốn chặn <b>{selectedUser?.name}</b>:
          </p>
          <div className="grid grid-cols-3 gap-2 mt-6">
            {[3, 7, 30].map((d) => (
              <button
                key={d}
                className={`py-2 text-xs font-black rounded-md border-2 transition-all ${
                  banDays === d
                    ? 'bg-rose-500 border-rose-500 text-white'
                    : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'
                }`}
                type="button"
                onClick={() => setBanDays(d)}
              >
                {d} ngày
              </button>
            ))}
          </div>
          <div className="flex gap-3 mt-8">
            <button
              className="flex-1 py-3 text-xs font-black text-slate-400 uppercase"
              type="button"
              onClick={() => setIsBanOpen(false)}
            >
              Hủy
            </button>
            <button
              className="flex-[2] py-3 bg-rose-500 text-white rounded-md font-black text-xs uppercase shadow-lg shadow-rose-500/30"
              disabled={isSubmitting}
              type="button"
              onClick={() => handleToggleBan()}
            >
              Xác nhận chặn
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL XÓA */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm rounded-md p-8 border-none text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 uppercase">
            Xác nhận xóa?
          </h3>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            Tài khoản của <b>{selectedUser?.name}</b> sẽ bị xóa vĩnh viễn.
          </p>
          <div className="flex gap-3 mt-8">
            <button
              className="flex-1 py-3 text-xs font-black text-slate-400 uppercase"
              type="button"
              onClick={() => setIsDeleteOpen(false)}
            >
              Hủy
            </button>
            <button
              className="flex-[2] py-3 bg-red-500 text-white rounded-md font-black text-xs uppercase shadow-lg shadow-red-500/30"
              disabled={isSubmitting}
              type="button"
              onClick={confirmDelete}
            >
              Xóa ngay
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

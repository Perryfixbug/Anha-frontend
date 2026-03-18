'use client'

import { useEffect, useState, useCallback } from 'react'
import { UserPlus, Search, Filter, Shield, Trash2, Loader2, Edit } from 'lucide-react'
import toast from 'react-hot-toast'

import { userModel } from '@/services/models/userModel'
import { User } from '@/types'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/Dialog'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  // State cho Modal Thêm/Sửa
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // State cho Modal Xóa
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    const [data, requestError] = await userModel.getAll({
      limit: 100,
    })

    if (requestError) {
      setError(requestError.message || 'Không tải được người dùng')
    } else if (!data) {
      setError('Không có dữ liệu người dùng')
    } else if (Array.isArray(data)) {
      setUsers(data as User[])
    } else if ('results' in data && Array.isArray(data.results)) {
      setUsers(data.results as User[])
    } else if ('data' in data && Array.isArray((data as any).data)) {
      setUsers((data as any).data as User[])
    } else {
      setUsers([])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  /* ---------- Actions ---------- */

  const handleOpenAdd = () => {
    setSelectedUser(null)
    setIsDialogOpen(true)
  }

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user)
    setIsDialogOpen(true)
  }

  const handleOpenDelete = (user: User) => {
    setUserToDelete(user)
    setIsDeleteDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    const formData = new FormData(e.currentTarget)
    const userData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as string,
      status: formData.get('status') as string,
      title: formData.get('title') as string,
      department: formData.get('department') as string,
    }

    try {
      let error = null
      if (selectedUser?.id) {
        [, error] = await userModel.update(userData, String(selectedUser.id))
      } else {
        [, error] = await userModel.create(userData)
      }

      if (error) throw new Error(error.message || 'Thao tác thất bại')

      toast.success(selectedUser ? 'Cập nhật thành công!' : 'Thêm mới thành công!')
      setIsDialogOpen(false)
      loadUsers()
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi')
    } finally {
      setIsSubmitting(false)
    }
  }

  const confirmDelete = async () => {
    if (!userToDelete?.id) return
    setIsSubmitting(true)
    try {
      const [, error] = await userModel.delete(String(userToDelete.id))
      if (error) throw new Error(error.message || 'Xóa thất bại')
      
      toast.success('Đã xóa người dùng')
      setIsDeleteDialogOpen(false)
      loadUsers()
    } catch (err: any) {
      toast.error(err.message || 'Đã xảy ra lỗi khi xóa')
    } finally {
      setIsSubmitting(false)
    }
  }

  /* ---------- Table Columns ---------- */

  const columns = [
    {
      name: 'Người dùng',
      render: (user: User) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden border border-slate-200 shadow-sm">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs font-bold uppercase">{user.name?.substring(0, 2)}</span>
            )}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      name: 'Chức danh / Phòng ban',
      render: (user: User) => (
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-slate-700">{user.title || '-'}</p>
          <p className="text-xs text-slate-500">{user.department || '-'}</p>
        </div>
      ),
    },
    {
      name: 'Vai trò',
      render: (user: User) => {
        const isAdmin = user.role === 'admin'
        return (
          <div className="flex items-center gap-2">
            <Shield className={isAdmin ? 'h-4 w-4 text-brand-mint' : 'h-4 w-4 text-slate-400'} />
            <span className={isAdmin ? 'font-bold text-slate-900' : 'text-slate-600 capitalize'}>
              {user.role || 'User'}
            </span>
          </div>
        )
      },
    },
    {
      name: 'Trạng thái',
      render: (user: User) => {
        const isActive = user.status === 'active'
        return (
          <Badge type={isActive ? 'success' : 'warning'}>
            {isActive ? 'Hoạt động' : 'Tạm khóa'}
          </Badge>
        )
      },
    },
    {
      name: 'Thao tác',
      className: 'text-right',
      render: (user: User) => (
        <div className="flex items-center justify-end gap-2">
          <button 
            onClick={() => handleOpenEdit(user)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-colors shadow-sm bg-white border border-slate-100"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleOpenDelete(user)}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors shadow-sm bg-white border border-slate-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý người dùng</h1>
          <p className="text-sm text-slate-500">Quản lý tài khoản và phân quyền nhân sự</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-xl bg-brand-mint px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-mint/20 transition-all hover:bg-brand-mint/90 active:scale-95"
        >
          <UserPlus className="h-4 w-4" />
          Thêm người dùng mới
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm người dùng..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-brand-mint focus:outline-none focus:ring-1 focus:ring-brand-mint"
            />
          </div>
          <p className="text-sm text-slate-500 font-medium">
            Tổng cộng: <span className="font-bold text-slate-900">{users.length}</span> người dùng
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden min-h-[400px]">
        {error ? (
          <div className="p-12 text-center text-red-500 font-medium">{error}</div>
        ) : (
          <Table
            columns={columns}
            data={users}
            isFirstLoading={loading}
            className="text-sm"
          />
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Họ và tên *</label>
              <input 
                name="name" 
                defaultValue={selectedUser?.name || ''} 
                required 
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:ring-1 focus:ring-brand-mint outline-none"
                placeholder="Nguyễn Văn A..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Email *</label>
              <input 
                name="email" 
                type="email"
                defaultValue={selectedUser?.email || ''} 
                required 
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:ring-1 focus:ring-brand-mint outline-none"
                placeholder="example@gmail.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Chức danh</label>
                <input 
                  name="title" 
                  defaultValue={selectedUser?.title || ''} 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:ring-1 focus:ring-brand-mint outline-none"
                  placeholder="Manager..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Phòng ban</label>
                <input 
                  name="department" 
                  defaultValue={selectedUser?.department || ''} 
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:ring-1 focus:ring-brand-mint outline-none"
                  placeholder="HR..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Vai trò</label>
                <select 
                  name="role"
                  defaultValue={selectedUser?.role || 'user'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:ring-1 focus:ring-brand-mint outline-none appearance-none"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="moderator">Moderator</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Trạng thái</label>
                <select 
                  name="status"
                  defaultValue={selectedUser?.status || 'active'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:ring-1 focus:ring-brand-mint outline-none appearance-none"
                >
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Tạm khóa</option>
                </select>
              </div>
            </div>
            
            <DialogFooter className="pt-4 border-t">
              <button 
                type="button" 
                onClick={() => setIsDialogOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700"
              >
                Hủy bỏ
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl bg-brand-mint px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-mint/20 hover:bg-brand-mint/90 active:scale-95 disabled:opacity-70"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {selectedUser ? 'Cập nhật' : 'Lưu lại'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Xác nhận xóa người dùng
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-slate-600">
              Bạn có chắc chắn muốn xóa người dùng <span className="font-bold text-slate-900">{userToDelete?.name}</span>? Dữ liệu sẽ không thể khôi phục.
            </p>
          </div>
          <DialogFooter>
            <button 
              type="button" 
              onClick={() => setIsDeleteDialogOpen(false)}
              className="px-4 py-2 text-sm font-semibold text-slate-500"
            >
              Hủy
            </button>
            <button 
              onClick={confirmDelete}
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-red-500 px-6 py-2 text-sm font-bold text-white shadow-lg shadow-red-500/20 hover:bg-red-600 active:scale-95 disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Xác nhận xóa
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

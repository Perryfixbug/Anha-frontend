'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { 
  UserPlus, Search, Shield, Trash2, Loader2, Edit, 
  Ban, User as UserIcon, Eye, Filter
} from 'lucide-react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

import { userModel } from '@/services/models/userModel'
import { User, ROLE } from '@/types'
import { Table } from '@/components/Table'
import { Badge } from '@/components/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/Dialog'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')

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
      const items = Array.isArray(data) ? data : (data as any).items || (data as any).results || []
      setUsers(items)
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  /* ---------- Actions ---------- */
  const handleToggleBan = async () => {
    if (!selectedUser) return
    setIsSubmitting(true)
    
    const isCurrentlyBanned = !!selectedUser.block_until && dayjs(selectedUser.block_until).isAfter(dayjs())
    const action = isCurrentlyBanned 
      ? userModel.unban(String(selectedUser.id)) 
      : userModel.ban(String(selectedUser.id))
    
    const [, err] = await action
    if (err) {
      toast.error(err.message || 'Thao tác thất bại')
    } else {
      toast.success(isCurrentlyBanned ? 'Đã bỏ chặn' : 'Đã chặn người dùng')
      setIsBanOpen(false)
      loadUsers()
    }
    setIsSubmitting(false)
  }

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

    if (!selectedUser && String(rawData.password).length < 6) {
      toast.error('Mật khẩu tối thiểu 6 ký tự!')
      setIsSubmitting(false); return
    }
    if (!selectedUser) userData.password = String(rawData.password)

    const action = selectedUser ? userModel.update(userData, String(selectedUser.id)) : userModel.create(userData)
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
    if (!selectedUser?.id) return
    setIsSubmitting(true)
    const [, err] = await userModel.delete(String(selectedUser.id))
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
    return users.filter(u => {
      const matchSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchRole = roleFilter === 'all' || u.role === roleFilter
      return matchSearch && matchRole
    })
  }, [users, searchTerm, roleFilter])

  /* ---------- Cột Bảng ---------- */
  const columns = [
    {
      name: 'Người dùng',
      render: (u: User) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
            {u.avatar_url ? <img src={u.avatar_url} alt="" className="h-full w-full object-cover rounded-full" /> : <UserIcon className="h-4 w-4 text-slate-300" />}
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
          <Shield className={`h-3.5 w-3.5 ${u.role === ROLE.ADMIN ? 'text-brand-mint' : 'text-slate-400'}`} />
          <span className="capitalize text-xs font-bold text-slate-600">{u.role}</span>
        </div>
      ),
    },
    {
      name: 'Trạng thái',
      render: (u: User) => {
        const isBlocked = u.block_until && dayjs(u.block_until).isAfter(dayjs())
        return (
          <div className="w-[130px] text-left">
            <Badge type={isBlocked ? 'error' : 'success'} className="text-[10px] px-2 py-0.5 font-bold">
              {isBlocked ? 'Đã chặn' : 'Hoạt động'}
            </Badge>
          </div>
        )
      },
    },
    {
      name: 'Thao tác',
      headerClassName: 'text-left w-[160px]', 
      render: (u: User) => {
        const isBlocked = u.block_until && dayjs(u.block_until).isAfter(dayjs())
        return (
          <div className="flex items-center justify-start gap-1 w-[160px]">
            <button type="button" onClick={() => { setSelectedUser(u); setIsViewOpen(true); }} className="p-2 text-slate-400 hover:text-brand-mint transition-colors"><Eye className="h-4 w-4" /></button>
            <button 
              type="button" 
              onClick={() => {
                setSelectedUser(u)
                if (isBlocked) {
                  handleToggleBan()
                } else {
                  setIsBanOpen(true)
                }
              }} 
              className={`p-2 rounded-lg transition-colors ${isBlocked ? 'text-green-500 hover:bg-green-50' : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50'}`}
            >
              {isBlocked ? <Shield className="h-4 w-4 opacity-50" /> : <Ban className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => { setSelectedUser(u); setIsDialogOpen(true); }} className="p-2 text-slate-400 hover:text-blue-500 transition-colors"><Edit className="h-4 w-4" /></button>
            <button type="button" onClick={() => { setSelectedUser(u); setIsDeleteOpen(true); }} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="h-4 w-4" /></button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 border-slate-100">
        <div className="text-left">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Hệ thống nhân sự</h1>
          <p className="text-sm text-slate-500 font-medium">Quản lý tài khoản và phân quyền.</p>
        </div>
        <button onClick={() => { setSelectedUser(null); setIsDialogOpen(true); }} className="flex items-center gap-2 rounded-2xl bg-brand-mint px-6 py-3 text-sm font-black text-white shadow-xl shadow-brand-mint/20 hover:bg-brand-mint/90 transition-all">
          <UserPlus className="h-5 w-5 stroke-[2.5px]" /> THÊM THÀNH VIÊN
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input type="text" placeholder="Tìm kiếm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-brand-mint/10 transition-all font-medium" />
        </div>
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-full appearance-none rounded-2xl border border-slate-100 bg-slate-50 py-3.5 pl-12 pr-10 text-sm font-bold text-slate-600 outline-none focus:bg-white transition-all cursor-pointer">
            <option value="all">Tất cả vai trò</option>
            <option value={ROLE.USER}>Người dùng</option>
            <option value={ROLE.MANAGER}>Quản lý</option>
            <option value={ROLE.ADMIN}>Quản trị viên</option>
          </select>
        </div>
        <div className="flex items-center justify-end px-2">
          <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Tổng: {filteredUsers.length}</span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <Table columns={columns} data={filteredUsers} isFirstLoading={loading} />
      </div>

      {/* MODAL CHI TIẾT */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-md rounded-3xl p-8 border-none">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="h-24 w-24 rounded-full border-4 border-slate-50 shadow-inner overflow-hidden">
              {selectedUser?.avatar_url ? <img src={selectedUser.avatar_url} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-slate-100 flex items-center justify-center"><UserIcon className="h-10 w-10 text-slate-300" /></div>}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">{selectedUser?.name}</h2>
              <Badge type="success" className="mt-1 uppercase text-[9px] font-black">{selectedUser?.role}</Badge>
            </div>
          </div>
          <div className="mt-8 space-y-3 bg-slate-50 p-5 rounded-2xl">
            <div className="flex justify-between text-sm"><span className="text-slate-400 font-black uppercase text-[10px]">Email:</span><span className="font-bold text-slate-700">{selectedUser?.email}</span></div>
            <div className="flex justify-between text-sm"><span className="text-slate-400 font-black uppercase text-[10px]">Ngày tạo:</span><span className="font-bold text-slate-700">{dayjs(selectedUser?.createdAt).format('DD/MM/YYYY')}</span></div>
            <div className="flex justify-between text-sm"><span className="text-slate-400 font-black uppercase text-[10px]">Trạng thái:</span><span className={`font-bold ${selectedUser?.block_until ? 'text-red-500' : 'text-green-500'}`}>{selectedUser?.block_until ? 'Đang bị chặn' : 'Hoạt động'}</span></div>
          </div>
          <button onClick={() => setIsViewOpen(false)} className="w-full mt-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase transition-all hover:bg-slate-800">Đóng</button>
        </DialogContent>
      </Dialog>

      {/* MODAL THÊM/SỬA */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md rounded-3xl p-8 border-none">
          <DialogHeader><DialogTitle className="text-xl font-black uppercase text-slate-900 tracking-tight">{selectedUser ? 'Chỉnh sửa' : 'Tạo mới'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-4 text-left">
            <div className="space-y-1">
              <label htmlFor="input-name" className="text-[10px] font-black text-slate-400 uppercase ml-1">Họ và tên *</label>
              <input id="input-name" name="name" defaultValue={selectedUser?.name} required className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3 text-sm font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all" />
            </div>
            <div className="space-y-1">
              <label htmlFor="input-email" className="text-[10px] font-black text-slate-400 uppercase ml-1">Email liên hệ *</label>
              <input id="input-email" name="email" type="email" defaultValue={selectedUser?.email} required className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3 text-sm font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all" />
            </div>
            {!selectedUser && (
              <div className="space-y-1">
                <label htmlFor="input-password" className="text-[10px] font-black text-slate-400 uppercase ml-1">Mật khẩu khởi tạo *</label>
                <input id="input-password" name="password" type="password" required minLength={6} className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3 text-sm font-bold focus:bg-white focus:border-brand-mint/20 outline-none transition-all" placeholder="••••••••" />
              </div>
            )}
            <div className="space-y-1">
              <label htmlFor="input-role" className="text-[10px] font-black text-slate-400 uppercase ml-1">Vai trò hệ thống</label>
              <select id="input-role" name="role" defaultValue={selectedUser?.role || ROLE.USER} className="w-full rounded-2xl bg-slate-50 border-2 border-transparent px-5 py-3 text-sm font-bold outline-none focus:bg-white transition-all cursor-pointer">
                <option value={ROLE.USER}>User</option>
                <option value={ROLE.MANAGER}>Manager</option>
                <option value={ROLE.ADMIN}>Admin</option>
              </select>
            </div>
            <DialogFooter className="pt-4 border-t border-slate-100 flex gap-3">
              <button type="button" onClick={() => setIsDialogOpen(false)} className="flex-1 py-3 text-sm font-black text-slate-400 uppercase">Hủy</button>
              <button type="submit" disabled={isSubmitting} className="flex-[2] py-3 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />} {selectedUser ? 'Lưu thay đổi' : 'Tạo nhân sự'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL BAN */}
      <Dialog open={isBanOpen} onOpenChange={setIsBanOpen}>
        <DialogContent className="max-w-sm rounded-3xl p-8 border-none text-center">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4"><Ban className="h-8 w-8" /></div>
          <h3 className="text-xl font-black text-slate-900 uppercase">Chặn nhân sự</h3>
          <p className="text-sm text-slate-500 mt-2 font-medium">Chọn số ngày muốn chặn <b>{selectedUser?.name}</b>:</p>
          <div className="grid grid-cols-3 gap-2 mt-6">
            {[3, 7, 30].map(d => (
              <button key={d} type="button" onClick={() => setBanDays(d)} className={`py-2 text-xs font-black rounded-xl border-2 transition-all ${banDays === d ? 'bg-rose-500 border-rose-500 text-white' : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'}`}>{d} ngày</button>
            ))}
          </div>
          <div className="flex gap-3 mt-8">
            <button type="button" onClick={() => setIsBanOpen(false)} className="flex-1 py-3 text-xs font-black text-slate-400 uppercase">Hủy</button>
            <button type="button" onClick={handleToggleBan} disabled={isSubmitting} className="flex-[2] py-3 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase shadow-lg shadow-rose-500/30">Xác nhận chặn</button>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL XÓA */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm rounded-3xl p-8 border-none text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 className="h-8 w-8" /></div>
          <h3 className="text-xl font-black text-slate-900 uppercase">Xác nhận xóa?</h3>
          <p className="text-sm text-slate-500 mt-2 font-medium">Tài khoản của <b>{selectedUser?.name}</b> sẽ bị xóa vĩnh viễn.</p>
          <div className="flex gap-3 mt-8">
            <button type="button" onClick={() => setIsDeleteOpen(false)} className="flex-1 py-3 text-xs font-black text-slate-400 uppercase">Hủy</button>
            <button type="button" onClick={confirmDelete} disabled={isSubmitting} className="flex-[2] py-3 bg-red-500 text-white rounded-2xl font-black text-xs uppercase shadow-lg shadow-red-500/30">Xóa ngay</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
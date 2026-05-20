'use client'

import {
  Package,
  Users,
  ShoppingBag,
  TrendingUp,
  ArrowRight,
  Plus,
} from 'lucide-react'
import Link from 'next/link'

import StatCard from '@/components/Admin/StatCard'
import { ROUTES } from '@/constants/routes'

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 lg:text-3xl">
            Chào mừng trở lại, quản trị viên! 👋
          </h1>
          <p className="mt-1 text-slate-500">
            Dưới đây là tổng quan về hoạt động của hệ thống Anhà hôm nay.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50"
            href={ROUTES.ADMIN_PRODUCTS}
          >
            <Plus className="h-4 w-4" />
            Thêm sản phẩm
          </Link>
          <Link
            className="flex items-center gap-2 rounded-xl bg-brand-mint px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-mint/20 transition-all hover:bg-brand-mint/90"
            href={ROUTES.ADMIN_DASHBOARD}
          >
            Xuất báo cáo
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          color="mint"
          icon={TrendingUp}
          title="Tổng doanh thu"
          trend={{ value: 12.5, isUp: true }}
          value="450,000,000đ"
        />
        <StatCard
          color="blue"
          icon={ShoppingBag}
          title="Đơn hàng mới"
          trend={{ value: 8.2, isUp: true }}
          value="128"
        />
        <StatCard
          color="purple"
          description="24 sản phẩm mới tháng này"
          icon={Package}
          title="Sản phẩm"
          value="1,240"
        />
        <StatCard
          color="orange"
          icon={Users}
          title="Người dùng"
          trend={{ value: 5.4, isUp: true }}
          value="8,542"
        />
      </div>

      {/* Recent Activity & Charts Placeholder */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Products */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">
              Sản phẩm vừa cập nhật
            </h3>
            <Link
              className="group flex items-center gap-1 text-sm font-semibold text-brand-mint"
              href={ROUTES.ADMIN_PRODUCTS}
            >
              Xem tất cả
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-slate-50 p-3 transition-colors hover:bg-slate-50/50"
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                    <Package className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      Sofa Bắc Âu - Mẫu {i}
                    </p>
                    <p className="text-xs text-slate-500">
                      Danh mục: Phòng khách • SKU: NH-00{i}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">12,500,000đ</p>
                  <p className="text-xs text-emerald-500 font-medium">
                    Còn hàng (12)
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Tips/Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-6 text-lg font-bold text-slate-900">
            Ghi chú nhanh
          </h3>
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 border-l-4 border-brand-mint">
              <p className="text-sm font-medium text-slate-900">
                Kiểm tra tồn kho
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Có 5 sản phẩm sắp hết hàng trong danh mục Phòng ngủ.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 border-l-4 border-blue-500">
              <p className="text-sm font-medium text-slate-900">
                Khuyến mãi mới
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Chương trình 'Chào Hè' sẽ kết thúc sau 2 ngày nữa.
              </p>
            </div>
            <div className="mt-8">
              <textarea
                className="w-full h-32 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-brand-mint focus:outline-none focus:ring-1 focus:ring-brand-mint"
                placeholder="Viết ghi chú nhanh ở đây..."
              />
              <button className="mt-2 w-full rounded-xl bg-slate-900 py-2 text-sm font-bold text-white transition-all hover:bg-slate-800">
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

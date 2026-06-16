import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/services'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { TrendingUp, TrendingDown, ShoppingCart, Search, Package, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

function MetricCard({
  label, value, change, icon: Icon, color = 'blue'
}: {
  label: string; value: string; change?: number; icon: any; color?: string
}) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
  }
  const isPositive = change !== undefined && change >= 0
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
              {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {isPositive ? '+' : ''}{change}% bu ay
            </div>
          )}
        </div>
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon size={16} />
        </div>
      </div>
    </div>
  )
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-50 text-yellow-700',
  CONFIRMED: 'bg-blue-50 text-blue-700',
  PROCESSING: 'bg-purple-50 text-purple-700',
  SHIPPED: 'bg-indigo-50 text-indigo-700',
  DELIVERED: 'bg-green-50 text-green-700',
  CANCELLED: 'bg-red-50 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-600',
}

const statusLabels: Record<string, string> = {
  PENDING: 'Bekliyor', CONFIRMED: 'Onaylandı', PROCESSING: 'Hazırlanıyor',
  SHIPPED: 'Kargoda', DELIVERED: 'Teslim', CANCELLED: 'İptal', REFUNDED: 'İade',
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.getStats,
    refetchInterval: 60_000,
  })

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 h-24 animate-pulse bg-gray-50" />
          ))}
        </div>
      </div>
    )
  }

  const stats = data!

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">
            {format(new Date(), "MMMM yyyy", { locale: tr })} özeti
          </p>
        </div>
        <div className="text-xs text-gray-400">Son güncelleme: {format(new Date(), 'HH:mm')}</div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Toplam gelir"
          value={`₺${(stats.totalRevenue / 1000).toFixed(1)}K`}
          change={Math.round(stats.revenueChangePercent)}
          icon={TrendingUp}
          color="green"
        />
        <MetricCard
          label="Sipariş sayısı"
          value={stats.totalOrders.toLocaleString()}
          change={Math.round(stats.orderChangePercent)}
          icon={ShoppingCart}
          color="blue"
        />
        <MetricCard
          label="SEO skoru"
          value={`${stats.seoScore}/100`}
          change={stats.seoScoreChange}
          icon={Search}
          color="purple"
        />
        <MetricCard
          label="Organik trafik"
          value={stats.organicTraffic.toLocaleString()}
          change={stats.trafficChangePercent}
          icon={TrendingUp}
          color="amber"
        />
      </div>

      {/* Alerts row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-amber-50 rounded-xl p-3 flex items-center gap-3 border border-amber-100">
          <AlertTriangle size={15} className="text-amber-600 flex-shrink-0" />
          <div>
            <p className="text-xs font-medium text-amber-800">{stats.lowStockProducts} ürün stok az</p>
            <p className="text-xs text-amber-600">Acil stok güncellemesi</p>
          </div>
        </div>
        <div className={`rounded-xl p-3 flex items-center gap-3 border ${stats.crawlErrors > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
          <Search size={15} className={stats.crawlErrors > 0 ? 'text-red-600' : 'text-green-600'} />
          <div>
            <p className={`text-xs font-medium ${stats.crawlErrors > 0 ? 'text-red-800' : 'text-green-800'}`}>
              {stats.crawlErrors} crawl hatası
            </p>
            <p className={`text-xs ${stats.crawlErrors > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {stats.crawlErrors > 0 ? 'SEO incelemesi gerekli' : 'Temiz'}
            </p>
          </div>
        </div>
        <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-3 border border-blue-100">
          <Package size={15} className="text-blue-600 flex-shrink-0" />
          <div>
            <p className="text-xs font-medium text-blue-800">{stats.activeProducts} aktif ürün</p>
            <p className="text-xs text-blue-600">Shopify mağazasında</p>
          </div>
        </div>
      </div>

      {/* Chart + Recent Orders */}
      <div className="grid grid-cols-5 gap-4">
        {/* Revenue Chart */}
        <div className="col-span-3 bg-white rounded-xl border border-gray-100 p-4">
          <h2 className="text-sm font-medium text-gray-900 mb-4">Aylık gelir trendi</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.revenueChart} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `₺${(v / 1000).toFixed(0)}K`}
              />
              <Tooltip
                formatter={(v: any) => [`₺${Number(v).toLocaleString()}`, 'Gelir']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Orders */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-100 p-4">
          <h2 className="text-sm font-medium text-gray-900 mb-4">Son siparişler</h2>
          <div className="space-y-2">
            {stats.recentOrders.slice(0, 7).map((order, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">{order.customerName}</p>
                  <p className="text-xs text-gray-400">#{order.orderNumber}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium text-gray-900">₺{Number(order.totalPrice).toLocaleString()}</p>
                  <span className={`inline-block text-xs px-1.5 py-0.5 rounded-full ${statusColors[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {statusLabels[order.status] ?? order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

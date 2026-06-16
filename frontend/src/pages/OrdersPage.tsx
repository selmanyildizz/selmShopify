import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orderService } from '@/services/services'
import type { Order } from '@/types'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-50 text-yellow-700', CONFIRMED: 'bg-blue-50 text-blue-700',
  PROCESSING: 'bg-purple-50 text-purple-700', SHIPPED: 'bg-indigo-50 text-indigo-700',
  DELIVERED: 'bg-green-50 text-green-700', CANCELLED: 'bg-red-50 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-600',
}
const statusLabels: Record<string, string> = {
  PENDING: 'Bekliyor', CONFIRMED: 'Onaylandı', PROCESSING: 'Hazırlanıyor',
  SHIPPED: 'Kargoda', DELIVERED: 'Teslim', CANCELLED: 'İptal', REFUNDED: 'İade',
}
const nextStatuses: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
}

export default function OrdersPage() {
  const [page, setPage] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState<Order | null>(null)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['orders', page, statusFilter],
    queryFn: () => orderService.getAll(page, 20, statusFilter || undefined),
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => orderService.updateStatus(id, status),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['orders'] })
      setSelected(updated)
      toast.success('Sipariş durumu güncellendi')
    },
    onError: () => toast.error('Güncelleme başarısız'),
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Siparişler</h1>
          <p className="text-sm text-gray-500">{data?.totalElements ?? 0} sipariş</p>
        </div>
        <select
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(0) }}
        >
          <option value="">Tüm durumlar</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Sipariş</th>
              <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Müşteri</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">Tutar</th>
              <th className="text-center text-xs font-medium text-gray-500 px-4 py-3">Durum</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">Tarih</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td colSpan={5} className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : data?.content.map(order => (
              <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer"
                onClick={() => setSelected(order)}>
                <td className="px-4 py-3 font-medium text-blue-600">#{order.orderNumber}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{order.customerName}</p>
                  <p className="text-xs text-gray-400">{order.customerEmail}</p>
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  ₺{Number(order.totalPrice).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                    {statusLabels[order.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-xs text-gray-500">
                  {order.createdAt ? format(new Date(order.createdAt), 'dd MMM yyyy', { locale: tr }) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">Sayfa {data.number + 1} / {data.totalPages}</p>
            <div className="flex gap-1">
              <button disabled={data.number === 0} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Önceki</button>
              <button disabled={data.number >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">Sonraki</button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 bg-black/30 z-50 flex justify-end" onClick={() => setSelected(null)}>
          <div className="bg-white w-full max-w-md h-full overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-medium text-gray-900">Sipariş #{selected.orderNumber}</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Müşteri</p>
                <p className="text-sm font-medium text-gray-900">{selected.customerName}</p>
                <p className="text-sm text-gray-500">{selected.customerEmail}</p>
                {selected.customerPhone && <p className="text-sm text-gray-500">{selected.customerPhone}</p>}
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Tutar</p>
                <p className="text-2xl font-semibold text-gray-900">₺{Number(selected.totalPrice).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Durum güncelle</p>
                <div className="flex flex-wrap gap-2">
                  {(nextStatuses[selected.status] ?? []).map(s => (
                    <button key={s}
                      onClick={() => updateStatus.mutate({ id: selected.id, status: s })}
                      className={`px-3 py-1.5 text-xs rounded-lg border font-medium ${statusColors[s]} border-current/20 hover:opacity-80`}>
                      {statusLabels[s]}
                    </button>
                  ))}
                </div>
              </div>
              {selected.shippingAddress && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Teslimat adresi</p>
                  <p className="text-sm text-gray-700">{selected.shippingAddress}</p>
                </div>
              )}
              {selected.notes && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Notlar</p>
                  <p className="text-sm text-gray-700">{selected.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

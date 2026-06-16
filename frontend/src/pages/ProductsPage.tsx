import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productService } from '@/services/services'
import type { Product, ProductRequest } from '@/types'
import toast from 'react-hot-toast'
import { Plus, Search, Edit2, Trash2, AlertCircle, CheckCircle } from 'lucide-react'

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-green-50 text-green-700',
  DRAFT: 'bg-yellow-50 text-yellow-700',
  ARCHIVED: 'bg-gray-100 text-gray-500',
}
const statusLabels: Record<string, string> = { ACTIVE: 'Aktif', DRAFT: 'Taslak', ARCHIVED: 'Arşiv' }

function SeoScorePill({ score }: { score: number }) {
  const color = score >= 80 ? 'bg-green-50 text-green-700' : score >= 50 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
  return <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${color}`}>{score}/100</span>
}

function ProductModal({ product, onClose, onSave }: {
  product?: Product | null; onClose: () => void; onSave: (data: ProductRequest) => void
}) {
  const [form, setForm] = useState<ProductRequest>({
    title: product?.title ?? '',
    description: product?.description ?? '',
    price: product?.price ?? 0,
    compareAtPrice: product?.compareAtPrice,
    vendor: product?.vendor ?? '',
    productType: product?.productType ?? '',
    seoTitle: product?.seoTitle ?? '',
    seoDescription: product?.seoDescription ?? '',
    metaKeywords: product?.metaKeywords ?? '',
    stockQuantity: product?.stockQuantity ?? 0,
    imageUrl: product?.imageUrl ?? '',
    status: product?.status ?? 'ACTIVE',
  })

  const set = (k: keyof ProductRequest, v: any) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-900">{product ? 'Ürünü Düzenle' : 'Yeni Ürün'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs font-medium text-gray-600 block mb-1">Başlık *</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.title} onChange={e => set('title', e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Fiyat (₺) *</label>
              <input type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.price} onChange={e => set('price', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Karşılaştırma fiyatı</label>
              <input type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.compareAtPrice ?? ''} onChange={e => set('compareAtPrice', parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Stok</label>
              <input type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.stockQuantity} onChange={e => set('stockQuantity', parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Durum</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.status} onChange={e => set('status', e.target.value as any)}>
                <option value="ACTIVE">Aktif</option>
                <option value="DRAFT">Taslak</option>
                <option value="ARCHIVED">Arşiv</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Açıklama</label>
            <textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          {/* SEO Section */}
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">SEO Ayarları</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">SEO Başlığı</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.seoTitle} onChange={e => set('seoTitle', e.target.value)}
                  placeholder="Google'da görünecek başlık (60 karakter)" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Meta Açıklama</label>
                <textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={2} value={form.seoDescription} onChange={e => set('seoDescription', e.target.value)}
                  placeholder="Google'da görünecek açıklama (160 karakter)" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Anahtar Kelimeler</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.metaKeywords} onChange={e => set('metaKeywords', e.target.value)}
                  placeholder="kelime1, kelime2, kelime3" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">İptal</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            {product ? 'Güncelle' : 'Oluştur'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ProductsPage() {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState<{ open: boolean; product?: Product | null }>({ open: false })
  const qc = useQueryClient()

  const queryKey = search ? ['products', 'search', search, page] : ['products', page, statusFilter]
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => search
      ? productService.search(search, page)
      : productService.getAll(page, 20, statusFilter || undefined),
  })

  const createMutation = useMutation({
    mutationFn: productService.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); toast.success('Ürün oluşturuldu'); setModal({ open: false }) },
    onError: () => toast.error('Hata oluştu'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProductRequest }) => productService.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); toast.success('Ürün güncellendi'); setModal({ open: false }) },
    onError: () => toast.error('Güncelleme başarısız'),
  })

  const deleteMutation = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); toast.success('Ürün silindi') },
    onError: () => toast.error('Silme başarısız'),
  })

  const handleSave = (formData: ProductRequest) => {
    if (modal.product) {
      updateMutation.mutate({ id: modal.product.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Ürünler</h1>
          <p className="text-sm text-gray-500">{data?.totalElements ?? 0} ürün bulundu</p>
        </div>
        <button onClick={() => setModal({ open: true, product: null })}
          className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
          <Plus size={14} /> Yeni Ürün
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ürün ara..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
          />
        </div>
        <select
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(0) }}
        >
          <option value="">Tüm durumlar</option>
          <option value="ACTIVE">Aktif</option>
          <option value="DRAFT">Taslak</option>
          <option value="ARCHIVED">Arşiv</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Ürün</th>
              <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Durum</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">Fiyat</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">Stok</th>
              <th className="text-center text-xs font-medium text-gray-500 px-4 py-3">SEO</th>
              <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td colSpan={6} className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : data?.content.map(product => (
              <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-900">{product.title}</p>
                    {product.vendor && <p className="text-xs text-gray-400">{product.vendor}</p>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${statusColors[product.status]}`}>
                    {statusLabels[product.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">
                  ₺{Number(product.price).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <span className={product.stockQuantity < 5 ? 'text-red-500 font-medium' : 'text-gray-600'}>
                    {product.stockQuantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <SeoScorePill score={product.seoScore} />
                    {product.hasSeoTitle && product.hasSeoDescription
                      ? <CheckCircle size={12} className="text-green-500" />
                      : <AlertCircle size={12} className="text-yellow-500" />}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => setModal({ open: true, product })}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit2 size={13} />
                    </button>
                    <button onClick={() => { if (confirm('Silmek istediğinizden emin misiniz?')) deleteMutation.mutate(product.id) }}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Sayfa {data.number + 1} / {data.totalPages}
            </p>
            <div className="flex gap-1">
              <button disabled={data.number === 0} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">
                Önceki
              </button>
              <button disabled={data.number >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">
                Sonraki
              </button>
            </div>
          </div>
        )}
      </div>

      {modal.open && (
        <ProductModal
          product={modal.product}
          onClose={() => setModal({ open: false })}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

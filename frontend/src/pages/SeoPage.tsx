import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { seoService } from '@/services/services'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import toast from 'react-hot-toast'
import { RefreshCw, CheckCircle, AlertCircle, XCircle, Zap } from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

function ScoreGauge({ score, label }: { score: number; label: string }) {
  const color = score >= 90 ? 'text-green-600 bg-green-50' : score >= 70 ? 'text-yellow-600 bg-yellow-50' : 'text-red-600 bg-red-50'
  const ring = score >= 90 ? 'stroke-green-500' : score >= 70 ? 'stroke-yellow-500' : 'stroke-red-500'
  const pct = (score / 100) * 100
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col items-center">
      <div className="relative w-16 h-16 mb-2">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
          <circle cx="18" cy="18" r="15.9" fill="none" className={ring} strokeWidth="3"
            strokeDasharray={`${pct} 100`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-sm font-semibold ${score >= 90 ? 'text-green-600' : score >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>{score}</span>
        </div>
      </div>
      <p className="text-xs text-gray-500 text-center">{label}</p>
    </div>
  )
}

function MetricRow({ label, value, status }: { label: string; value: string; status: 'good' | 'warn' | 'bad' }) {
  const icons = {
    good: <CheckCircle size={14} className="text-green-500 flex-shrink-0" />,
    warn: <AlertCircle size={14} className="text-yellow-500 flex-shrink-0" />,
    bad: <XCircle size={14} className="text-red-500 flex-shrink-0" />,
  }
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
      <div className="flex items-center gap-2">
        {icons[status]}
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}

export default function SeoPage() {
  const qc = useQueryClient()
  const { data: latest, isLoading } = useQuery({ queryKey: ['seo', 'latest'], queryFn: seoService.getLatest })
  const { data: history } = useQuery({ queryKey: ['seo', 'history'], queryFn: seoService.getHistory })

  const auditMutation = useMutation({
    mutationFn: seoService.runAudit,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seo'] }); toast.success('SEO denetimi tamamlandı') },
    onError: () => toast.error('Denetim başlatılamadı'),
  })

  const chartData = history?.slice().reverse().map(r => ({
    date: format(new Date(r.createdAt), 'dd MMM', { locale: tr }),
    seo: r.seoScore,
    perf: r.performanceScore,
  })) ?? []

  const getVitalStatus = (metric: string, value: number) => {
    if (metric === 'lcp') return value <= 2.5 ? 'good' : value <= 4 ? 'warn' : 'bad'
    if (metric === 'cls') return value <= 0.1 ? 'good' : value <= 0.25 ? 'warn' : 'bad'
    if (metric === 'inp') return value <= 200 ? 'good' : value <= 500 ? 'warn' : 'bad'
    return 'good'
  }

  const recommendations: string[] = latest?.recommendations
    ? JSON.parse(latest.recommendations) : []

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">SEO Paneli</h1>
          <p className="text-sm text-gray-500">
            {latest ? `Son denetim: ${format(new Date(latest.createdAt), "dd MMMM yyyy HH:mm", { locale: tr })}` : 'Henüz denetim yapılmadı'}
          </p>
        </div>
        <button
          onClick={() => auditMutation.mutate()}
          disabled={auditMutation.isPending}
          className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-60"
        >
          <RefreshCw size={14} className={auditMutation.isPending ? 'animate-spin' : ''} />
          {auditMutation.isPending ? 'Denetleniyor...' : 'Denetim Başlat'}
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 h-28 animate-pulse bg-gray-50" />
          ))}
        </div>
      ) : latest ? (
        <>
          {/* Score Gauges */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <ScoreGauge score={latest.seoScore} label="SEO Skoru" />
            <ScoreGauge score={latest.performanceScore} label="Performans" />
            <ScoreGauge score={latest.accessibilityScore} label="Erişilebilirlik" />
            <ScoreGauge score={latest.bestPracticesScore} label="Best Practices" />
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            {/* Core Web Vitals */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h2 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Zap size={14} className="text-yellow-500" /> Core Web Vitals
              </h2>
              <MetricRow label="LCP" value={`${latest.lcpScore?.toFixed(2)}s`}
                status={getVitalStatus('lcp', latest.lcpScore)} />
              <MetricRow label="CLS" value={latest.clsScore?.toFixed(3)}
                status={getVitalStatus('cls', latest.clsScore)} />
              <MetricRow label="INP" value={`${Math.round(latest.inpScore)}ms`}
                status={getVitalStatus('inp', latest.inpScore)} />
            </div>

            {/* SEO Detay */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h2 className="text-sm font-medium text-gray-900 mb-3">SEO Detayları</h2>
              <MetricRow label="İndekslenen sayfalar" value={`${latest.indexedPages}`}
                status={latest.indexedPages > 50 ? 'good' : 'warn'} />
              <MetricRow label="Crawl hataları" value={`${latest.crawlErrors}`}
                status={latest.crawlErrors === 0 ? 'good' : latest.crawlErrors < 5 ? 'warn' : 'bad'} />
              <MetricRow label="Eksik meta desc." value={`${latest.missingMetaDescriptions}`}
                status={latest.missingMetaDescriptions === 0 ? 'good' : latest.missingMetaDescriptions < 5 ? 'warn' : 'bad'} />
              <MetricRow label="Eksik alt text" value={`${latest.missingAltTexts}`}
                status={latest.missingAltTexts === 0 ? 'good' : 'warn'} />
              <MetricRow label="Kırık bağlantılar" value={`${latest.brokenLinks}`}
                status={latest.brokenLinks === 0 ? 'good' : 'bad'} />
            </div>

            {/* Öneriler */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h2 className="text-sm font-medium text-gray-900 mb-3">Öneriler</h2>
              <div className="space-y-2">
                {recommendations.length === 0
                  ? <p className="text-sm text-gray-500">Her şey yolunda görünüyor!</p>
                  : recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertCircle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-700 leading-relaxed">{rec}</p>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>

          {/* Score History Chart */}
          {chartData.length > 1 && (
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h2 className="text-sm font-medium text-gray-900 mb-4">Skor geçmişi</h2>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
                  <Line type="monotone" dataKey="seo" stroke="#3b82f6" strokeWidth={2} dot={false} name="SEO" />
                  <Line type="monotone" dataKey="perf" stroke="#10b981" strokeWidth={2} dot={false} name="Performans" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">Henüz SEO raporu yok. Denetim başlatın.</p>
        </div>
      )}
    </div>
  )
}

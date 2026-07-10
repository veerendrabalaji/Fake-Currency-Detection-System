import { useState, useEffect } from 'react'
import { API_URL } from '../config'

interface Statistics {
  total_detections: number
  authentic_count: number
  fake_count: number
  authentic_percentage: number
  amount_distribution: Record<number, number>
  recent_activity_7days: number
  average_confidence: number
  daily_activity: Array<{ date: string; count: number }>
}

export default function Statistics() {
  const [stats, setStats] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStatistics()
  }, [])

  const fetchStatistics = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/statistics`)
      const data = await response.json()
      setStats(data)
    } catch (err) {
      console.error('Error fetching statistics:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 bg-cream min-h-screen py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange border-t-transparent"></div>
          <p className="mt-4 text-black font-semibold">Loading statistics...</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex-1 bg-cream min-h-screen py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-black text-xl">Failed to load statistics</p>
        </div>
      </div>
    )
  }

  const maxAmountCount = Math.max(...Object.values(stats.amount_distribution), 0)

  return (
    <div className="flex-1 bg-cream min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-black mb-2 font-title">Statistics</h1>
            <p className="text-black text-lg font-body">Comprehensive analytics and insights</p>
          </div>

          {/* Summary Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-orange rounded-xl shadow-lg p-6 border-2 border-black font-stats">
              <h3 className="text-sm font-semibold text-black mb-2 font-special">Total Detections</h3>
              <p className="text-4xl font-bold text-black">{stats.total_detections}</p>
            </div>
            <div className="bg-orange rounded-xl shadow-lg p-6 border-2 border-black font-stats">
              <h3 className="text-sm font-semibold text-black mb-2 font-special">Authentic Notes</h3>
              <p className="text-4xl font-bold text-green-600">{stats.authentic_count}</p>
              <p className="text-sm text-black mt-1">{stats.authentic_percentage}%</p>
            </div>
            <div className="bg-orange rounded-xl shadow-lg p-6 border-2 border-black font-stats">
              <h3 className="text-sm font-semibold text-black mb-2 font-special">Fake Notes</h3>
              <p className="text-4xl font-bold text-red-600">{stats.fake_count}</p>
              <p className="text-sm text-black mt-1">
                {stats.total_detections > 0
                  ? ((stats.fake_count / stats.total_detections) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="bg-orange rounded-xl shadow-lg p-6 border-2 border-black font-stats">
              <h3 className="text-sm font-semibold text-black mb-2 font-special">Avg Confidence</h3>
              <p className="text-4xl font-bold text-black">{stats.average_confidence}%</p>
            </div>
          </div>

          {/* Amount Distribution */}
          <div className="bg-orange rounded-2xl shadow-xl p-8 mb-6 border-2 border-black font-body">
            <h2 className="text-2xl font-bold text-black mb-6 font-header">Amount Distribution</h2>
            <div className="space-y-4">
              {[10, 20, 50, 100, 200, 500, 2000].map((amount) => {
                const count = stats.amount_distribution[amount] || 0
                const percentage = maxAmountCount > 0 ? (count / maxAmountCount) * 100 : 0
                return (
                  <div key={amount} className="bg-cream rounded-lg p-4 border-2 border-black">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xl font-bold text-black">₹{amount}</span>
                      <span className="text-lg font-semibold text-black">{count} notes</span>
                    </div>
                    <div className="w-full bg-orange-light rounded-full h-4 border border-black">
                      <div
                        className="bg-orange-dark h-4 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-orange rounded-2xl shadow-xl p-8 mb-6 border-2 border-black font-stats">
            <h2 className="text-2xl font-bold text-black mb-6 font-header">Recent Activity (Last 7 Days)</h2>
            <div className="text-center">
              <p className="text-5xl font-bold text-black">{stats.recent_activity_7days}</p>
              <p className="text-lg text-black mt-2 font-body">detections in the past week</p>
            </div>
          </div>

          {/* Daily Activity Chart */}
          {stats.daily_activity.length > 0 && (
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black font-body">
              <h2 className="text-2xl font-bold text-black mb-6 font-header">Daily Activity (Last 30 Days)</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-2">
                {stats.daily_activity.slice(0, 30).map((day, idx) => {
                  const maxDayCount = Math.max(...stats.daily_activity.map(d => d.count), 1)
                  const height = (day.count / maxDayCount) * 100
                  return (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="w-full bg-cream rounded-t border-2 border-black border-b-0" style={{ height: '120px', display: 'flex', alignItems: 'flex-end' }}>
                        <div
                          className="w-full bg-orange-dark rounded-t border-2 border-black transition-all"
                          style={{ height: `${Math.max(height, 5)}%` }}
                        ></div>
                      </div>
                      <div className="w-full bg-cream rounded-b border-2 border-black border-t-0 p-1 text-center">
                        <p className="text-xs font-semibold text-black">{day.count}</p>
                        <p className="text-xs text-black">{new Date(day.date).getDate()}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


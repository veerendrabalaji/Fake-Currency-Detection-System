import { useState, useEffect } from 'react'
import { API_URL } from '../config'

interface HistoryItem {
  id: number
  timestamp: string
  is_authentic: boolean
  amount: number
  notes: string
  confidence_score: number
  security_features: string
  image_quality: number
}

export default function History() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    amount: '',
    is_authentic: '',
    limit: 50
  })

  useEffect(() => {
    fetchHistory()
  }, [filters])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.amount) params.append('amount', filters.amount)
      if (filters.is_authentic !== '') params.append('is_authentic', filters.is_authentic)
      params.append('limit', filters.limit.toString())

      const response = await fetch(`${API_URL}/history?${params}`)
      const data = await response.json()
      setHistory(data.history || [])
    } catch (err) {
      console.error('Error fetching history:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this record?')) return

    try {
      const response = await fetch(`${API_URL}/history/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchHistory()
      }
    } catch (err) {
      console.error('Error deleting:', err)
    }
  }

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="flex-1 bg-cream min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-black mb-2 font-title">Detection History</h1>
            <p className="text-black text-lg font-body">View all your past note detections</p>
          </div>

          {/* Filters */}
          <div className="bg-orange rounded-2xl shadow-xl p-6 mb-6 border-2 border-black font-body">
            <h2 className="text-xl font-bold text-black mb-4 font-header">Filters</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-black mb-2 font-special">Amount</label>
                <select
                  value={filters.amount}
                  onChange={(e) => setFilters({ ...filters, amount: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 border-black bg-cream text-black font-semibold font-body"
                >
                  <option value="">All Amounts</option>
                  {[10, 20, 50, 100, 200, 500, 2000].map((amt) => (
                    <option key={amt} value={amt}>₹{amt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-black mb-2 font-special">Status</label>
                <select
                  value={filters.is_authentic}
                  onChange={(e) => setFilters({ ...filters, is_authentic: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border-2 border-black bg-cream text-black font-semibold font-body"
                >
                  <option value="">All</option>
                  <option value="true">Authentic</option>
                  <option value="false">Fake</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-black mb-2 font-special">Limit</label>
                <select
                  value={filters.limit}
                  onChange={(e) => setFilters({ ...filters, limit: Number(e.target.value) })}
                  className="w-full px-4 py-2 rounded-lg border-2 border-black bg-cream text-black font-semibold font-body"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
              </div>
            </div>
          </div>

          {/* History List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange border-t-transparent"></div>
              <p className="mt-4 text-black font-semibold font-body">Loading history...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="bg-orange rounded-2xl shadow-xl p-12 text-center border-2 border-black">
              <p className="text-xl text-black font-semibold font-body">No detection history found</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className={`bg-orange rounded-xl shadow-lg p-6 border-2 border-black font-body ${
                    item.is_authentic ? 'border-green-600' : 'border-red-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span
                          className={`px-4 py-1 rounded-full text-white font-bold ${
                            item.is_authentic ? 'bg-green-600' : 'bg-red-600'
                          }`}
                        >
                          {item.is_authentic ? '✓ Authentic' : '✗ Fake'}
                        </span>
                        <span className="text-3xl font-bold text-black">₹{item.amount}</span>
                        <span className="text-sm text-black bg-cream px-3 py-1 rounded-full border border-black">
                          {item.confidence_score}% confidence
                        </span>
                      </div>
                      <p className="text-black font-semibold mb-2">{item.notes}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-black">
                        <span>📅 {formatDate(item.timestamp)}</span>
                        {item.security_features && (
                          <span>🔒 {item.security_features}</span>
                        )}
                        <span>📊 Quality: {item.image_quality}%</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="ml-4 text-red-600 hover:text-red-800 p-2"
                      title="Delete"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


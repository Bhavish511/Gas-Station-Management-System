import { useEffect, useState } from 'react'
import api from '../api/axios'
import StatCard from '../components/StatCard'

function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fmt = (num) => parseFloat(num || 0).toLocaleString('en-PK', { minimumFractionDigits: 2 })
  const fmtKg = (num) => parseFloat(num || 0).toFixed(3)

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/reports/dashboard')
      setData(res.data)
      setError('')
    } catch {
      setError('Failed to load dashboard data. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
    const interval = setInterval(fetchDashboard, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return <div className="loading-spinner-wrap"><div className="spinner"></div><p>Loading dashboard...</p></div>
  if (error) return <div className="page"><div className="alert alert--error">{error}</div></div>

  const pl = parseFloat(data.todayProfitLoss || 0)
  const mpl = parseFloat(data.monthProfitLoss || 0)
  const isLowStock = data.lowStockAlert

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">⛽ Dashboard</h1>
        <span className="page-subtitle">Live overview — auto-refreshes every 30 seconds</span>
      </div>

      {isLowStock && (
        <div className="alert alert--warning alert--banner">
          ⚠️ Warning: Stock is low! Only <strong>{fmtKg(data.currentStockKg)} kg</strong> remaining.
        </div>
      )}

      <section className="section">
        <h2 className="section-title">Inventory</h2>
        <div className="stat-grid">
          <StatCard
            title="Current Stock"
            value={`${fmtKg(data.currentStockKg)} kg`}
            subtitle={`Avg rate: Rs. ${fmt(data.avgPurchaseRate)}/kg`}
            color={isLowStock ? 'var(--danger)' : 'var(--primary)'}
            highlight={isLowStock}
          />
          <StatCard
            title="Pending Payments"
            value={`Rs. ${fmt(data.totalPendingPayments)}`}
            subtitle="Unpaid / partial dues"
            color="var(--warning)"
          />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Today's Activity</h2>
        <div className="stat-grid">
          <StatCard
            title="Today Purchase"
            value={`Rs. ${fmt(data.todayPurchaseAmount)}`}
            subtitle={`${fmtKg(data.todayPurchaseKg)} kg purchased`}
            color="var(--primary)"
          />
          <StatCard
            title="Today Sale"
            value={`Rs. ${fmt(data.todaySaleAmount)}`}
            subtitle={`${fmtKg(data.todaySaleKg)} kg sold`}
            color="var(--success)"
          />
          <StatCard
            title="Today Profit / Loss"
            value={`${pl >= 0 ? '+' : ''}Rs. ${fmt(data.todayProfitLoss)}`}
            subtitle="Sale revenue − Purchase cost"
            color={pl >= 0 ? 'var(--success)' : 'var(--danger)'}
          />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">This Month</h2>
        <div className="stat-grid">
          <StatCard
            title="Month Purchase"
            value={`Rs. ${fmt(data.monthPurchaseAmount)}`}
            subtitle={`${fmtKg(data.monthPurchaseKg)} kg`}
            color="var(--primary)"
          />
          <StatCard
            title="Month Sale"
            value={`Rs. ${fmt(data.monthSaleAmount)}`}
            subtitle={`${fmtKg(data.monthSaleKg)} kg`}
            color="var(--success)"
          />
          <StatCard
            title="Month Profit / Loss"
            value={`${mpl >= 0 ? '+' : ''}Rs. ${fmt(data.monthProfitLoss)}`}
            subtitle="Month total net"
            color={mpl >= 0 ? 'var(--success)' : 'var(--danger)'}
          />
        </div>
      </section>
    </div>
  )
}

export default Dashboard

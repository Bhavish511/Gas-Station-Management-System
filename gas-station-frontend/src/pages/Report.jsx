import { useState } from 'react'
import api from '../api/axios'
import AlertMessage from '../components/AlertMessage'

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function Report() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState({ type: '', message: '' })

  const fmt = (n) => parseFloat(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2 })
  const fmtKg = (n) => parseFloat(n || 0).toFixed(3)
  const pl = (n) => parseFloat(n || 0)

  const generateReport = async () => {
    setLoading(true)
    setReport(null)
    try {
      const res = await api.get(`/reports/monthly?month=${month}&year=${year}`)
      setReport(res.data)
      setAlert({ type: '', message: '' })
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate report.'
      setAlert({ type: 'error', message: `❌ ${msg}` })
    } finally {
      setLoading(false)
    }
  }

  const exportCSV = () => {
    if (!report) return
    const rows = [
      ['Gas Station Management System - Monthly Report'],
      [`Month: ${report.monthYear}`],
      [],
      ['STOCK SUMMARY'],
      ['Opening Stock (kg)', fmtKg(report.openingStockKg)],
      ['Total Purchased (kg)', fmtKg(report.totalPurchasedKg)],
      ['Total Sold (kg)', fmtKg(report.totalSoldKg)],
      ['Closing Stock (kg)', fmtKg(report.closingStockKg)],
      [],
      ['PURCHASE SUMMARY'],
      ['No. of Entries', report.noOfPurchases],
      ['Total Qty (kg)', fmtKg(report.totalPurchasedKg)],
      ['Total Amount (Rs.)', fmt(report.totalPurchaseAmount)],
      ['Avg Rate (Rs./kg)', fmt(report.avgPurchaseRate)],
      [],
      ['SALES SUMMARY'],
      ['No. of Entries', report.noOfSales],
      ['Total Qty (kg)', fmtKg(report.totalSoldKg)],
      ['Total Revenue (Rs.)', fmt(report.totalSaleAmount)],
      ['Avg Rate (Rs./kg)', fmt(report.avgSaleRate)],
      [],
      ['PROFIT / LOSS'],
      ['Gross Profit/Loss (Rs.)', fmt(report.grossProfitLoss)],
      [],
      ['PENDING PAYMENTS'],
      ['Total Pending (Rs.)', fmt(report.totalPendingPayments)],
      [],
      ['DAY-WISE BREAKDOWN'],
      ['Date', 'Purchase (kg)', 'Sale (kg)', 'Daily P/L (Rs.)'],
      ...(report.dailyBreakdown || []).map(d => [
        d.date, fmtKg(d.purchaseKg), fmtKg(d.saleKg), fmt(d.dailyProfitLoss)
      ])
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gas-station-report-${report.monthYear}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const grossPL = pl(report?.grossProfitLoss)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">📊 Monthly Report</h1>
        <span className="page-subtitle">Generate profit/loss reports by month</span>
      </div>

      <AlertMessage type={alert.type} message={alert.message} />

      {/* Controls */}
      <div className="report-controls form-card">
        <div className="filter-bar">
          <div className="filter-group">
            <label htmlFor="report-month">Month</label>
            <select id="report-month" value={month} onChange={e => setMonth(Number(e.target.value))}>
              {MONTHS.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="report-year">Year</label>
            <input id="report-year" type="number" value={year} min="2000" max="2100"
              onChange={e => setYear(Number(e.target.value))} style={{ width: '100px' }} />
          </div>
          <button id="generate-report-btn" className="btn btn--primary" onClick={generateReport} disabled={loading}>
            {loading ? <span className="spinner spinner--sm"></span> : '📊 Generate Report'}
          </button>
        </div>
      </div>

      {report && (
        <div className="report-body">
          <div className="report-title-bar">
            <h2>Report: {report.monthYear}</h2>
            <div className="report-actions">
              <button id="print-report-btn" className="btn btn--secondary" onClick={() => window.print()}>🖨️ Print</button>
              <button id="export-csv-btn" className="btn btn--secondary" onClick={exportCSV}>📥 Export CSV</button>
            </div>
          </div>

          {/* Stock Summary */}
          <div className="report-section">
            <h3 className="report-section__title">📦 Stock Summary</h3>
            <div className="report-grid-4">
              <div className="report-kv"><span>Opening Stock</span><strong>{fmtKg(report.openingStockKg)} kg</strong></div>
              <div className="report-kv"><span>Total Purchased</span><strong>+ {fmtKg(report.totalPurchasedKg)} kg</strong></div>
              <div className="report-kv"><span>Total Sold</span><strong>- {fmtKg(report.totalSoldKg)} kg</strong></div>
              <div className="report-kv report-kv--highlight"><span>Closing Stock</span><strong>{fmtKg(report.closingStockKg)} kg</strong></div>
            </div>
          </div>

          {/* Purchase Summary */}
          <div className="report-section">
            <h3 className="report-section__title">📥 Purchase Summary</h3>
            <div className="report-grid-4">
              <div className="report-kv"><span>No. of Entries</span><strong>{report.noOfPurchases}</strong></div>
              <div className="report-kv"><span>Total Qty</span><strong>{fmtKg(report.totalPurchasedKg)} kg</strong></div>
              <div className="report-kv"><span>Total Amount</span><strong>Rs. {fmt(report.totalPurchaseAmount)}</strong></div>
              <div className="report-kv"><span>Avg Rate</span><strong>Rs. {fmt(report.avgPurchaseRate)}/kg</strong></div>
            </div>
          </div>

          {/* Sales Summary */}
          <div className="report-section">
            <h3 className="report-section__title">📤 Sales Summary</h3>
            <div className="report-grid-4">
              <div className="report-kv"><span>No. of Entries</span><strong>{report.noOfSales}</strong></div>
              <div className="report-kv"><span>Total Qty</span><strong>{fmtKg(report.totalSoldKg)} kg</strong></div>
              <div className="report-kv"><span>Total Revenue</span><strong>Rs. {fmt(report.totalSaleAmount)}</strong></div>
              <div className="report-kv"><span>Avg Rate</span><strong>Rs. {fmt(report.avgSaleRate)}/kg</strong></div>
            </div>
          </div>

          {/* Profit / Loss */}
          <div className={`report-section report-section--pl ${grossPL >= 0 ? 'report-section--profit' : 'report-section--loss'}`}>
            <h3 className="report-section__title">💰 Profit / Loss</h3>
            <div className="report-grid-3">
              <div className="report-kv"><span>Total Revenue</span><strong>Rs. {fmt(report.totalSaleAmount)}</strong></div>
              <div className="report-kv"><span>Pending Payments</span><strong>Rs. {fmt(report.totalPendingPayments)}</strong></div>
              <div className="report-kv report-kv--big">
                <span>Gross {grossPL >= 0 ? 'Profit' : 'Loss'}</span>
                <strong className={grossPL >= 0 ? 'text-profit' : 'text-loss'}>
                  {grossPL >= 0 ? '+' : ''}Rs. {fmt(report.grossProfitLoss)}
                </strong>
              </div>
            </div>
          </div>

          {/* Day-wise Breakdown */}
          {report.dailyBreakdown && report.dailyBreakdown.length > 0 && (
            <div className="report-section">
              <h3 className="report-section__title">📅 Day-wise Breakdown</h3>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Purchase (kg)</th>
                      <th>Sale (kg)</th>
                      <th>Daily P/L (Rs.)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.dailyBreakdown.map((d, i) => {
                      const dpl = pl(d.dailyProfitLoss)
                      return (
                        <tr key={i}>
                          <td>{d.date}</td>
                          <td>{fmtKg(d.purchaseKg)}</td>
                          <td>{fmtKg(d.saleKg)}</td>
                          <td className={dpl >= 0 ? 'text-profit' : 'text-loss'}>
                            {dpl >= 0 ? '+' : ''}Rs. {fmt(d.dailyProfitLoss)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="table-total-row">
                      <td><strong>TOTAL</strong></td>
                      <td><strong>{fmtKg(report.totalPurchasedKg)}</strong></td>
                      <td><strong>{fmtKg(report.totalSoldKg)}</strong></td>
                      <td className={grossPL >= 0 ? 'text-profit' : 'text-loss'}>
                        <strong>{grossPL >= 0 ? '+' : ''}Rs. {fmt(report.grossProfitLoss)}</strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Report

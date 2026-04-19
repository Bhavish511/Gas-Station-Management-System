import { useState, useEffect } from 'react'
import api from '../api/axios'
import AlertMessage from '../components/AlertMessage'

const today = new Date().toISOString().split('T')[0]

const emptyForm = {
  partyName: '',
  date: today,
  quantityKg: '',
  ratePerKg: '',
  totalAmount: '',
  paymentStatus: 'Paid',
  notes: ''
}

function Sale() {
  const [form, setForm] = useState(emptyForm)
  const [availableStock, setAvailableStock] = useState(0)
  const [stockWarning, setStockWarning] = useState('')
  const [alert, setAlert] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)

  const fetchStock = async () => {
    try {
      const res = await api.get('/stock')
      setAvailableStock(parseFloat(res.data.currentStockKg || 0))
    } catch {
      setAvailableStock(0)
    }
  }

  useEffect(() => { fetchStock() }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => {
      const updated = { ...prev, [name]: value }
      if (name === 'quantityKg' || name === 'ratePerKg') {
        const qty = parseFloat(updated.quantityKg) || 0
        const rate = parseFloat(updated.ratePerKg) || 0
        updated.totalAmount = qty > 0 && rate > 0 ? (qty * rate).toFixed(2) : ''
        if (name === 'quantityKg') {
          if (qty > availableStock) {
            setStockWarning(`⚠️ Only ${availableStock.toFixed(3)} kg available!`)
          } else {
            setStockWarning('')
          }
        }
      }
      return updated
    })
  }

  const isOverStock = parseFloat(form.quantityKg || 0) > availableStock && availableStock >= 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isOverStock) return
    setLoading(true)
    try {
      await api.post('/transactions/sale', {
        partyName: form.partyName || null,
        date: form.date,
        quantityKg: parseFloat(form.quantityKg),
        ratePerKg: parseFloat(form.ratePerKg),
        paymentStatus: form.paymentStatus,
        notes: form.notes || null
      })
      setAlert({ type: 'success', message: '✅ Sale saved successfully! Stock has been updated.' })
      setForm(emptyForm)
      setStockWarning('')
      fetchStock()
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save sale.'
      setAlert({ type: 'error', message: `❌ ${msg}` })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">📤 Add Sale</h1>
        <span className="page-subtitle">Record a new gas sale to customer</span>
      </div>

      <AlertMessage type={alert.type} message={alert.message} />

      <div className="stock-display">
        <span className="stock-display__label">Available Stock:</span>
        <span className={`stock-display__value ${availableStock < 50 ? 'stock-display__value--low' : ''}`}>
          {availableStock.toFixed(3)} kg
        </span>
      </div>

      <div className="form-card">
        <form id="sale-form" onSubmit={handleSubmit} className="form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="sale-partyName">Customer Name</label>
              <input id="sale-partyName" name="partyName" type="text" value={form.partyName}
                onChange={handleChange} placeholder="e.g. Hassan Khan" />
            </div>

            <div className="form-group">
              <label htmlFor="sale-date">Date <span className="required">*</span></label>
              <input id="sale-date" name="date" type="date" value={form.date}
                onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="sale-quantityKg">
                Quantity (kg) <span className="required">*</span>
              </label>
              <input id="sale-quantityKg" name="quantityKg" type="number" value={form.quantityKg}
                onChange={handleChange} step="0.001" min="0.001" placeholder="e.g. 300" required />
              {stockWarning && <span className="inline-warning">{stockWarning}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="sale-ratePerKg">Rate per kg (Rs.) <span className="required">*</span></label>
              <input id="sale-ratePerKg" name="ratePerKg" type="number" value={form.ratePerKg}
                onChange={handleChange} step="0.01" min="0.01" placeholder="e.g. 280.00" required />
            </div>

            <div className="form-group">
              <label htmlFor="sale-totalAmount">Total Amount (Rs.)</label>
              <input id="sale-totalAmount" type="text"
                value={form.totalAmount ? `Rs. ${parseFloat(form.totalAmount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}` : ''}
                readOnly className="input--readonly" placeholder="Auto-calculated" />
            </div>

            <div className="form-group">
              <label htmlFor="sale-paymentStatus">Payment Status <span className="required">*</span></label>
              <select id="sale-paymentStatus" name="paymentStatus" value={form.paymentStatus} onChange={handleChange} required>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>
            </div>

            <div className="form-group form-group--full">
              <label htmlFor="sale-notes">Notes</label>
              <textarea id="sale-notes" name="notes" value={form.notes}
                onChange={handleChange} rows="3" placeholder="Any additional notes..." />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn--secondary" onClick={() => { setForm(emptyForm); setStockWarning('') }}>
              Reset
            </button>
            <button id="sale-submit" type="submit" className="btn btn--primary" disabled={loading || isOverStock}>
              {loading ? <span className="spinner spinner--sm"></span> : '💾 Save Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Sale

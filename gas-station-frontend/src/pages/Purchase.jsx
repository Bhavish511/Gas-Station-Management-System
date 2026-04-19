import { useState } from 'react'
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
  invoiceNumber: '',
  notes: ''
}

function Purchase() {
  const [form, setForm] = useState(emptyForm)
  const [alert, setAlert] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => {
      const updated = { ...prev, [name]: value }
      if (name === 'quantityKg' || name === 'ratePerKg') {
        const qty = parseFloat(updated.quantityKg) || 0
        const rate = parseFloat(updated.ratePerKg) || 0
        updated.totalAmount = qty > 0 && rate > 0 ? (qty * rate).toFixed(2) : ''
      }
      return updated
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/transactions/purchase', {
        partyName: form.partyName || null,
        date: form.date,
        quantityKg: parseFloat(form.quantityKg),
        ratePerKg: parseFloat(form.ratePerKg),
        paymentStatus: form.paymentStatus,
        invoiceNumber: form.invoiceNumber || null,
        notes: form.notes || null
      })
      setAlert({ type: 'success', message: '✅ Purchase saved successfully! Stock has been updated.' })
      setForm(emptyForm)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save purchase. Please try again.'
      setAlert({ type: 'error', message: `❌ ${msg}` })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">📥 Add Purchase</h1>
        <span className="page-subtitle">Record a new gas purchase from supplier</span>
      </div>

      <AlertMessage type={alert.type} message={alert.message} />

      <div className="form-card">
        <form id="purchase-form" onSubmit={handleSubmit} className="form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="partyName">Supplier Name</label>
              <input id="partyName" name="partyName" type="text" value={form.partyName}
                onChange={handleChange} placeholder="e.g. Ali Petroleum" />
            </div>

            <div className="form-group">
              <label htmlFor="purchase-date">Date <span className="required">*</span></label>
              <input id="purchase-date" name="date" type="date" value={form.date}
                onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="quantityKg">Quantity (kg) <span className="required">*</span></label>
              <input id="quantityKg" name="quantityKg" type="number" value={form.quantityKg}
                onChange={handleChange} step="0.001" min="0.001" placeholder="e.g. 500" required />
            </div>

            <div className="form-group">
              <label htmlFor="ratePerKg">Rate per kg (Rs.) <span className="required">*</span></label>
              <input id="ratePerKg" name="ratePerKg" type="number" value={form.ratePerKg}
                onChange={handleChange} step="0.01" min="0.01" placeholder="e.g. 250.00" required />
            </div>

            <div className="form-group">
              <label htmlFor="totalAmount">Total Amount (Rs.)</label>
              <input id="totalAmount" name="totalAmount" type="text"
                value={form.totalAmount ? `Rs. ${parseFloat(form.totalAmount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}` : ''}
                readOnly className="input--readonly" placeholder="Auto-calculated" />
            </div>

            <div className="form-group">
              <label htmlFor="paymentStatus">Payment Status <span className="required">*</span></label>
              <select id="paymentStatus" name="paymentStatus" value={form.paymentStatus} onChange={handleChange} required>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="invoiceNumber">Invoice Number</label>
              <input id="invoiceNumber" name="invoiceNumber" type="text" value={form.invoiceNumber}
                onChange={handleChange} placeholder="e.g. INV-2025-001" />
            </div>

            <div className="form-group form-group--full">
              <label htmlFor="purchase-notes">Notes</label>
              <textarea id="purchase-notes" name="notes" value={form.notes}
                onChange={handleChange} rows="3" placeholder="Any additional notes..." />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn--secondary" onClick={() => setForm(emptyForm)}>
              Reset
            </button>
            <button id="purchase-submit" type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? <span className="spinner spinner--sm"></span> : '💾 Save Purchase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Purchase

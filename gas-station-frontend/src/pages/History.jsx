import { useState, useEffect } from 'react'
import api from '../api/axios'
import TransactionTable from '../components/TransactionTable'
import AlertMessage from '../components/AlertMessage'

function History() {
  const [transactions, setTransactions] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState({ type: '', message: '' })

  // Filters
  const [filterType, setFilterType] = useState('All')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [filterParty, setFilterParty] = useState('')

  // Edit Mode state
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState(null)
  const [editLoading, setEditLoading] = useState(false)

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions')
      setTransactions(res.data)
    } catch {
      setAlert({ type: 'error', message: 'Failed to load transactions.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTransactions() }, [])

  useEffect(() => {
    let result = [...transactions]
    if (filterType !== 'All') {
      result = result.filter(t => t.transactionType === filterType)
    }
    if (filterDateFrom) {
      result = result.filter(t => t.date >= filterDateFrom)
    }
    if (filterDateTo) {
      result = result.filter(t => t.date <= filterDateTo)
    }
    if (filterParty.trim()) {
      result = result.filter(t =>
        t.partyName && t.partyName.toLowerCase().includes(filterParty.toLowerCase())
      )
    }
    setFiltered(result)
  }, [transactions, filterType, filterDateFrom, filterDateTo, filterParty])

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`)
      setAlert({ type: 'success', message: '✅ Transaction deleted. Stock recalculated.' })
      fetchTransactions()
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to delete transaction.'
      setAlert({ type: 'error', message: `❌ ${msg}` })
    }
  }

  const handleEditClick = (entry) => {
    setEditingId(entry.transactionId)
    setEditForm({
      partyName: entry.partyName || '',
      date: entry.date,
      quantityKg: entry.quantityKg,
      ratePerKg: entry.ratePerKg,
      paymentStatus: entry.paymentStatus,
      invoiceNumber: entry.invoiceNumber || '',
      notes: entry.notes || '',
      transactionType: entry.transactionType
    })
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditForm(prev => ({ ...prev, [name]: value }))
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setEditLoading(true)
    try {
      await api.put(`/transactions/${editingId}`, {
         ...editForm,
         quantityKg: parseFloat(editForm.quantityKg),
         ratePerKg: parseFloat(editForm.ratePerKg)
      })
      setAlert({ type: 'success', message: '✅ Transaction updated. Stock recalculated.' })
      setEditingId(null)
      setEditForm(null)
      fetchTransactions()
    } catch (err) {
       const msg = err.response?.data?.error || 'Failed to update transaction.'
       setAlert({ type: 'error', message: `❌ ${msg}` })
    } finally {
       setEditLoading(false)
    }
  }

  const clearFilters = () => {
    setFilterType('All')
    setFilterDateFrom('')
    setFilterDateTo('')
    setFilterParty('')
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">📋 Transaction History</h1>
        <span className="page-subtitle">
          {filtered.length} of {transactions.length} entries shown
        </span>
      </div>

      <AlertMessage type={alert.type} message={alert.message} />

      {/* Filters */}
      <div className="filter-bar">
        <div className="filter-group">
          <label htmlFor="filter-type">Type</label>
          <select id="filter-type" value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="All">All</option>
            <option value="Purchase">Purchase</option>
            <option value="Sale">Sale</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-from">From Date</label>
          <input id="filter-from" type="date" value={filterDateFrom}
            onChange={e => setFilterDateFrom(e.target.value)} />
        </div>

        <div className="filter-group">
          <label htmlFor="filter-to">To Date</label>
          <input id="filter-to" type="date" value={filterDateTo}
            onChange={e => setFilterDateTo(e.target.value)} />
        </div>

        <div className="filter-group">
          <label htmlFor="filter-party">Party Name</label>
          <input id="filter-party" type="text" value={filterParty}
            onChange={e => setFilterParty(e.target.value)}
            placeholder="Search name..." />
        </div>

        <button id="clear-filters-btn" className="btn btn--secondary btn--sm" onClick={clearFilters}>
          Clear Filters
        </button>
      </div>

      {loading
        ? <div className="loading-spinner-wrap"><div className="spinner"></div></div>
        : <TransactionTable transactions={filtered} onDelete={handleDelete} onEdit={handleEditClick} />
      }

      {/* Edit Modal */}
      {editingId && editForm && (
        <div className="modal-overlay">
           <div className="modal-content">
             <div className="modal-header">
               <h2>Edit {editForm.transactionType} Transaction</h2>
               <button className="alert__close" onClick={() => setEditingId(null)}>✕</button>
             </div>
             <form onSubmit={handleEditSubmit} className="form-grid">
               <div className="form-group">
                 <label>Party Name</label>
                 <input name="partyName" value={editForm.partyName} onChange={handleEditChange} />
               </div>
               <div className="form-group">
                 <label>Date <span className="required">*</span></label>
                 <input name="date" type="date" value={editForm.date} onChange={handleEditChange} required />
               </div>
               <div className="form-group">
                 <label>Quantity (kg) <span className="required">*</span></label>
                 <input name="quantityKg" type="number" step="0.001" value={editForm.quantityKg} onChange={handleEditChange} required />
               </div>
               <div className="form-group">
                 <label>Rate (Rs./kg) <span className="required">*</span></label>
                 <input name="ratePerKg" type="number" step="0.01" value={editForm.ratePerKg} onChange={handleEditChange} required />
               </div>
               <div className="form-group">
                 <label>Payment Status <span className="required">*</span></label>
                 <select name="paymentStatus" value={editForm.paymentStatus} onChange={handleEditChange} required>
                   <option value="Paid">Paid</option>
                   <option value="Pending">Pending</option>
                   <option value="Partial">Partial</option>
                 </select>
               </div>
               {editForm.transactionType === 'Purchase' && (
                 <div className="form-group">
                   <label>Invoice Number</label>
                   <input name="invoiceNumber" value={editForm.invoiceNumber} onChange={handleEditChange} />
                 </div>
               )}
               <div className="form-group form-group--full">
                 <label>Notes</label>
                 <textarea name="notes" rows="2" value={editForm.notes} onChange={handleEditChange}></textarea>
               </div>
               
               <div className="form-actions form-group--full" style={{marginTop: '1rem'}}>
                  <button type="button" className="btn btn--secondary" onClick={() => setEditingId(null)}>Cancel</button>
                  <button type="submit" className="btn btn--primary" disabled={editLoading}>
                    {editLoading ? <span className="spinner spinner--sm"></span> : '💾 Update & Recalculate'}
                  </button>
               </div>
             </form>
           </div>
        </div>
      )}
    </div>
  )
}

export default History

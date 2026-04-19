function TransactionTable({ transactions, onDelete, onEdit }) {
  if (!transactions || transactions.length === 0) {
    return <p className="empty-state">No transactions found.</p>
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Type</th>
            <th>Party Name</th>
            <th>Qty (kg)</th>
            <th>Rate (Rs./kg)</th>
            <th>Total (Rs.)</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr
              key={t.transactionId}
              className={t.transactionType === 'Purchase' ? 'row-purchase' : 'row-sale'}
            >
              <td>{t.date}</td>
              <td>{t.time ? t.time.substring(0, 5) : '—'}</td>
              <td>
                <span className={`badge badge--${t.transactionType.toLowerCase()}`}>
                  {t.transactionType}
                </span>
              </td>
              <td>{t.partyName || '—'}</td>
              <td>{parseFloat(t.quantityKg).toFixed(3)}</td>
              <td>{parseFloat(t.ratePerKg).toFixed(2)}</td>
              <td className="amount-cell">Rs. {parseFloat(t.totalAmount).toLocaleString('en-PK', { minimumFractionDigits: 2 })}</td>
              <td>
                <span className={`status-badge status--${t.paymentStatus.toLowerCase()}`}>
                  {t.paymentStatus}
                </span>
              </td>
              <td>
                <div style={{display: 'flex', gap: '0.5rem'}}>
                  <button
                    className="btn btn--secondary btn--sm"
                    onClick={() => onEdit && onEdit(t)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    id={`delete-btn-${t.transactionId}`}
                    className="btn btn--danger btn--sm"
                    onClick={() => {
                      if (window.confirm(`Delete this ${t.transactionType} entry? Stock will be recalculated.`)) {
                        onDelete(t.transactionId)
                      }
                    }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TransactionTable

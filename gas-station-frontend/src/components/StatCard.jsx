function StatCard({ title, value, subtitle, color, highlight }) {
  return (
    <div className={`stat-card ${highlight ? 'stat-card--alert' : ''}`} style={color ? { borderTopColor: color } : {}}>
      <div className="stat-card__title">{title}</div>
      <div className="stat-card__value" style={color ? { color } : {}}>{value}</div>
      {subtitle && <div className="stat-card__subtitle">{subtitle}</div>}
    </div>
  )
}

export default StatCard

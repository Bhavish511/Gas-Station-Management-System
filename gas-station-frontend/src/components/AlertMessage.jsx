import { useEffect, useState } from 'react'

function AlertMessage({ type, message }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    setVisible(true)
    const timer = setTimeout(() => setVisible(false), 4000)
    return () => clearTimeout(timer)
  }, [message])

  if (!visible || !message) return null

  return (
    <div className={`alert alert--${type}`}>
      <span>{message}</span>
      <button className="alert__close" onClick={() => setVisible(false)}>✕</button>
    </div>
  )
}

export default AlertMessage

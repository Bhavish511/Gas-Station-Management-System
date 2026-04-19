import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Purchase from './pages/Purchase'
import Sale from './pages/Sale'
import History from './pages/History'
import Report from './pages/Report'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/purchase" element={<Purchase />} />
          <Route path="/sale" element={<Sale />} />
          <Route path="/history" element={<History />} />
          <Route path="/report" element={<Report />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App

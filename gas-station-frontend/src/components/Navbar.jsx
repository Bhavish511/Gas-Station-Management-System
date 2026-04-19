import { NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">⛽</span>
        <span className="navbar-title">Gas Station</span>
      </div>
      <ul className="navbar-links">
        <li>
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/purchase" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Add Purchase
          </NavLink>
        </li>
        <li>
          <NavLink to="/sale" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Add Sale
          </NavLink>
        </li>
        <li>
          <NavLink to="/history" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            History
          </NavLink>
        </li>
        <li>
          <NavLink to="/report" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Reports
          </NavLink>
        </li>
      </ul>
    </nav>
  )
}

export default Navbar

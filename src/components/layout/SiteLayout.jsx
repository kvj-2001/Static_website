import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { FiMenu, FiX } from 'react-icons/fi'

const SiteLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="shell">
      <header className="topbar">
        <div className="container topbar-row">
          <NavLink to="/" className="brand" onClick={closeMenu}>BEST FOOD @ LOW PRICES</NavLink>
          <nav className="nav-links">
            <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Home</NavLink>
            <NavLink to="/products" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Products</NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>About</NavLink>
          </nav>
          <div className="action-links">
            <NavLink to="/admin/login" className="btn btn-secondary">Admin</NavLink>
          </div>
          <button
            type="button"
            className="public-menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        <div className={`mobile-nav-overlay ${menuOpen ? 'open' : ''}`} onClick={closeMenu} />
        <nav className={`mobile-nav-drawer ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
          <div className="mobile-nav-head">
            <span className="mobile-nav-title">Menu</span>
            <button type="button" className="mobile-nav-close" onClick={closeMenu} aria-label="Close menu">
              <FiX size={22} />
            </button>
          </div>
          <div className="mobile-nav-links">
            <NavLink to="/" onClick={closeMenu} className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>Home</NavLink>
            <NavLink to="/products" onClick={closeMenu} className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>Products</NavLink>
            <NavLink to="/about" onClick={closeMenu} className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>About</NavLink>
            <NavLink to="/admin/login" onClick={closeMenu} className="btn btn-secondary">Admin</NavLink>
          </div>
        </nav>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  )
}

export default SiteLayout

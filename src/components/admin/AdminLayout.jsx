import { Link, Outlet, useNavigate } from 'react-router-dom'
import { FiHome, FiPackage, FiGrid, FiFileText, FiLogOut, FiMenu, FiX } from 'react-icons/fi'
import { useAppData } from '../../lib/AppDataContext'
import { useState } from 'react'

const AdminLayout = () => {
  const navigate = useNavigate()
  const { logout } = useAppData()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const params = new URLSearchParams(window.location.search)
  const activeSection = params.get('section') || 'dashboard'

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  const navItems = [
    { id: 'dashboard', icon: FiHome, label: 'Dashboard', path: '/admin' },
    { id: 'categories', icon: FiGrid, label: 'Categories', path: '/admin?section=categories' },
    { id: 'products', icon: FiPackage, label: 'Products', path: '/admin?section=products' },
    { id: 'about', icon: FiFileText, label: 'About Page', path: '/admin?section=about' },
  ]

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-content">
          <div className="sidebar-header">
            <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>Catalog</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="sidebar-close-btn"
              style={{
                background: 'none',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '1.5rem',
                padding: '0.5rem',
              }}
            >
              <FiX size={24} />
            </button>
          </div>

          <nav className="admin-nav">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`admin-nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={20} style={{ minWidth: '20px' }} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="sidebar-footer">
            <Link to="/" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center', fontSize: '0.9rem' }}>
              View Public Site
            </Link>
            <button onClick={handleLogout} className="admin-logout-btn">
              <FiLogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            style={{
              display: 'none',
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.4)',
              zIndex: 999,
            }}
          />
        )}
      </aside>

      {/* Main content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="admin-menu-toggle"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1.5rem',
              color: '#0b667d',
              padding: '0.5rem',
            }}
          >
            <FiMenu size={24} />
          </button>
          <h1 className="admin-title" style={{ margin: 0, flex: 1 }}>Product Catalog</h1>
          <div></div>
        </div>

        <div className="admin-content">
          <Outlet context={{ activeSection }} />
        </div>
      </main>
    </div>
  )
}

export default AdminLayout

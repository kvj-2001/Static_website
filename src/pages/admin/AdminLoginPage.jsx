import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../../lib/AppDataContext'

const AdminLoginPage = () => {
  const navigate = useNavigate()
  const { login, isAdminAuthenticated, authError, isLoading } = useAppData()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate('/admin', { replace: true })
    }
  }, [isAdminAuthenticated, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    const result = await login(form.email, form.password)
    if (!result.ok) {
      setError(result.message)
      setIsSubmitting(false)
      return
    }
    setIsSubmitting(false)
    navigate('/admin')
  }

  return (
    <div className="login-wrap">
      <form className="panel login-card stack" onSubmit={handleSubmit}>
        <div>
          <div className="pill">Admin only</div>
          <h1 style={{ marginBottom: '0.3rem' }}>Log in to manage products and About content</h1>
          <p className="muted">Use your Supabase admin user email and password. Public catalog data remains readable without login.</p>
        </div>

        <div>
          <label className="label">Email</label>
          <input type="email" className="input" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
        </div>

        <div>
          <label className="label">Password</label>
          <div className="password-input-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {(error || authError) && <div className="list-item" style={{ color: '#b0382a' }}>{error || authError}</div>}

        <button className="btn btn-primary" type="submit" disabled={isSubmitting || isLoading}>
          {isSubmitting ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default AdminLoginPage

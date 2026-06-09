import { useState, useEffect } from 'react'
import { colors, theme } from '../App'
import { supabase } from '../supabase'

function Login({ onLogin, darkMode, setDarkMode }) {
  const [screen, setScreen] = useState('check')
  const [name, setName] = useState('')
  const [matric, setMatric] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [resetPassword, setResetPassword] = useState('')
  const [resetConfirm, setResetConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const t = darkMode ? theme.dark : theme.light

  // Handle password reset from email link
  useEffect(() => {
    const hash = window.location.hash
    if (hash.includes('type=recovery')) {
      setScreen('reset')
    }
  }, [])

  const handleRegister = async () => {
    setError('')
    if (!name.trim()) { setError('Please enter your full name!'); return }
    if (!matric.trim()) { setError('Please enter your matric number!'); return }
    if (matric.trim().length < 6) { setError('Please enter a valid matric number!'); return }
    if (!email.trim()) { setError('Please enter your email!'); return }
    if (!password) { setError('Please create a password!'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters!'); return }
    if (password !== confirmPassword) { setError('Passwords do not match!'); return }

    setLoading(true)
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
      })

      if (authError) {
        if (!authError.message.includes('already registered')) {
          setError(authError.message)
          setLoading(false)
          return
        }
      }

      const userId = authData?.user?.id
      if (!userId) {
        setError('Registration failed. Please try again.')
        setLoading(false)
        return
      }

      const { data: existing } = await supabase
        .from('students')
        .select('id')
        .eq('id', userId)
        .single()

      if (!existing) {
        const { error: profileError } = await supabase
          .from('students')
          .insert({
            id: userId,
            email: email.trim().toLowerCase(),
            name: name.trim(),
            matric: matric.trim().toUpperCase(),
          })

        if (profileError) {
          if (profileError.message.includes('matric')) {
            setError('This matric number is already registered!')
          } else if (profileError.message.includes('email')) {
            setError('This email is already registered! Please login instead.')
            setScreen('login')
            setLoginEmail(email.trim().toLowerCase())
          } else {
            setError(profileError.message)
          }
          setLoading(false)
          return
        }
      }

      const userData = {
        id: userId,
        name: name.trim(),
        matric: matric.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
      }
      sessionStorage.setItem('gradetrack_user', JSON.stringify(userData))
      onLogin(userData)

    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  const handleLogin = async () => {
    setError('')
    if (!loginEmail.trim()) { setError('Please enter your email!'); return }
    if (!loginPassword) { setError('Please enter your password!'); return }

    setLoading(true)
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      })

      if (authError) {
        if (authError.message.includes('Invalid login')) {
          setError('Incorrect email or password! Please try again.')
        } else if (authError.message.includes('Email not confirmed')) {
          setError('Please check your email and confirm your account first!')
        } else {
          setError(authError.message)
        }
        setLoading(false)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('students')
        .select('*')
        .eq('id', authData.user.id)
        .single()

      if (profileError || !profile) {
        setError('Student profile not found! Please register again.')
        setLoading(false)
        return
      }

      const userData = {
        id: authData.user.id,
        name: profile.name,
        matric: profile.matric,
        email: profile.email,
      }
      sessionStorage.setItem('gradetrack_user', JSON.stringify(userData))
      onLogin(userData)

    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  const handleForgotPassword = async () => {
    if (!loginEmail.trim()) {
      setError('Enter your email first then click Forgot Password')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(
      loginEmail.trim().toLowerCase(),
      { redirectTo: window.location.origin }
    )
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      setError('')
      alert(`✅ Password reset link sent to ${loginEmail}! Check your email inbox.`)
    }
  }

  const handleResetPassword = async () => {
    setError('')
    if (!resetPassword) { setError('Enter new password!'); return }
    if (resetPassword.length < 6) { setError('Password must be at least 6 characters!'); return }
    if (resetPassword !== resetConfirm) { setError('Passwords do not match!'); return }

    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password: resetPassword })
    setLoading(false)

    if (error) {
      setError(error.message)
    } else {
      alert('✅ Password reset successful! Please login with your new password.')
      setScreen('login')
      setResetPassword('')
      setResetConfirm('')
      setError('')
      window.location.hash = ''
    }
  }

  const inputStyle = {
    background: t.input,
    border: `1px solid ${t.border}`,
    borderRadius: '8px',
    padding: '13px 16px',
    color: t.text,
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    fontSize: '1rem',
  }

  return (
    <div style={{ minHeight: '100vh', background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', fontFamily: "'Segoe UI', Arial, sans-serif", transition: 'all 0.3s ease' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Dark Mode Toggle */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
          <button onClick={() => { const n = !darkMode; setDarkMode(n); localStorage.setItem('gradetrack_darkmode', n) }}
            style={{ background: darkMode ? '#333' : '#e0e0e0', border: 'none', borderRadius: '20px', padding: '8px 16px', cursor: 'pointer', color: darkMode ? '#fff' : '#333', fontWeight: 'bold', fontSize: '0.82rem' }}>
            {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <img src="/fuoyelogo.png" alt="FUOYE Logo" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${colors.gold}`, marginBottom: '12px' }} />
          <h1 style={{ color: colors.gold, fontSize: '1.7rem', margin: '0 0 4px 0', fontWeight: 'bold' }}>GradeTrack FUOYE</h1>
          <p style={{ color: darkMode ? '#ffffffcc' : '#444', fontSize: '0.85rem', margin: 0 }}>Federal University Oye-Ekiti</p>
        </div>

        {/* Card */}
        <div style={{ background: t.card, borderRadius: '16px', padding: '24px', border: `1px solid ${t.border}`, borderTop: `4px solid ${colors.green}`, boxShadow: darkMode ? 'none' : '0 4px 20px rgba(0,0,0,0.1)' }}>

          {error && (
            <div style={{ background: '#ff000015', border: '1px solid #cc0000', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', color: '#cc0000', fontSize: '0.85rem', lineHeight: '1.5' }}>
              {error}
            </div>
          )}

          {/* ===== CHECK SCREEN ===== */}
          {screen === 'check' && (
            <>
              <h2 style={{ color: t.text, margin: '0 0 4px 0', fontSize: '1.1rem' }}>Welcome! 👋</h2>
              <p style={{ color: t.subtext, fontSize: '0.83rem', margin: '0 0 20px 0' }}>Sign in or create an account</p>

              <button onClick={() => { setScreen('login'); setError('') }}
                style={{ background: colors.green, border: 'none', borderRadius: '10px', padding: '13px', color: '#fff', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', width: '100%', marginBottom: '12px' }}>
                Login to My Account
              </button>

              <button onClick={() => { setScreen('register'); setError('') }}
                style={{ background: 'transparent', border: `2px solid ${colors.green}`, borderRadius: '10px', padding: '13px', color: colors.green, cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', width: '100%' }}>
                Create New Account
              </button>
            </>
          )}

          {/* ===== REGISTER SCREEN ===== */}
          {screen === 'register' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <button onClick={() => { setScreen('check'); setError('') }}
                  style={{ background: 'transparent', border: 'none', color: colors.green, cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}>←</button>
                <h2 style={{ color: t.text, margin: 0, fontSize: '1.1rem' }}>Create Account 🎓</h2>
              </div>

              {[
                { label: 'Full Name', value: name, set: setName, placeholder: 'e.g. Awe Daniel', type: 'text' },
                { label: 'Matric Number', value: matric, set: (v) => setMatric(v.toUpperCase()), placeholder: 'e.g. CSC/2023/1054', type: 'text' },
                { label: 'Email Address', value: email, set: setEmail, placeholder: 'e.g. daniel@gmail.com', type: 'email' },
                { label: 'Password (min 6 characters)', value: password, set: setPassword, placeholder: '••••••••', type: 'password' },
                { label: 'Confirm Password', value: confirmPassword, set: setConfirmPassword, placeholder: '••••••••', type: 'password' },
              ].map(({ label, value, set, placeholder, type }) => (
                <div key={label} style={{ marginBottom: '12px' }}>
                  <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.83rem' }}>{label}</label>
                  <input type={type} placeholder={placeholder} value={value}
                    onChange={e => set(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleRegister()}
                    style={inputStyle} />
                </div>
              ))}

              <button onClick={handleRegister} disabled={loading}
                style={{ background: loading ? '#aaa' : colors.green, border: 'none', borderRadius: '10px', padding: '13px', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 'bold', width: '100%', marginTop: '8px' }}>
                {loading ? 'Creating Account...' : 'Create Account →'}
              </button>

              <p style={{ color: t.subtext, fontSize: '0.76rem', margin: '12px 0 0 0', textAlign: 'center' }}>
                Already have an account?{' '}
                <button onClick={() => { setScreen('login'); setError('') }}
                  style={{ background: 'transparent', border: 'none', color: colors.green, cursor: 'pointer', fontSize: '0.76rem', fontWeight: 'bold', textDecoration: 'underline', padding: 0 }}>
                  Login here
                </button>
              </p>
            </>
          )}

          {/* ===== LOGIN SCREEN ===== */}
          {screen === 'login' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <button onClick={() => { setScreen('check'); setError('') }}
                  style={{ background: 'transparent', border: 'none', color: colors.green, cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}>←</button>
                <h2 style={{ color: t.text, margin: 0, fontSize: '1.1rem' }}>Welcome Back! 👋</h2>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.83rem' }}>Email Address</label>
                <input type="email" placeholder="e.g. daniel@gmail.com" value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)} style={inputStyle} />
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.83rem' }}>Password</label>
                <input type="password" placeholder="••••••••" value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  style={inputStyle} />
              </div>

              <div style={{ textAlign: 'right', marginBottom: '16px' }}>
                <button onClick={handleForgotPassword} disabled={loading}
                  style={{ background: 'transparent', border: 'none', color: colors.green, cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline', padding: 0 }}>
                  Forgot Password?
                </button>
              </div>

              <button onClick={handleLogin} disabled={loading}
                style={{ background: loading ? '#aaa' : colors.green, border: 'none', borderRadius: '10px', padding: '13px', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 'bold', width: '100%', marginBottom: '12px' }}>
                {loading ? 'Logging in...' : 'Login →'}
              </button>

              <p style={{ color: t.subtext, fontSize: '0.76rem', margin: '0', textAlign: 'center' }}>
                Don't have an account?{' '}
                <button onClick={() => { setScreen('register'); setError('') }}
                  style={{ background: 'transparent', border: 'none', color: colors.green, cursor: 'pointer', fontSize: '0.76rem', fontWeight: 'bold', textDecoration: 'underline', padding: 0 }}>
                  Register here
                </button>
              </p>
            </>
          )}

          {/* ===== RESET PASSWORD SCREEN ===== */}
          {screen === 'reset' && (
            <>
              <h2 style={{ color: t.text, margin: '0 0 4px 0', fontSize: '1.1rem' }}>Reset Password 🔐</h2>
              <p style={{ color: t.subtext, fontSize: '0.83rem', margin: '0 0 20px 0' }}>Enter your new password below</p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.83rem' }}>New Password (min 6 characters)</label>
                <input type="password" placeholder="••••••••" value={resetPassword}
                  onChange={e => setResetPassword(e.target.value)} style={inputStyle} />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.83rem' }}>Confirm New Password</label>
                <input type="password" placeholder="••••••••" value={resetConfirm}
                  onChange={e => setResetConfirm(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleResetPassword()}
                  style={inputStyle} />
              </div>

              <button onClick={handleResetPassword} disabled={loading}
                style={{ background: loading ? '#aaa' : colors.green, border: 'none', borderRadius: '10px', padding: '13px', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 'bold', width: '100%' }}>
                {loading ? 'Resetting...' : 'Reset Password →'}
              </button>
            </>
          )}

        </div>

        <p style={{ color: darkMode ? '#ffffff33' : '#99999966', fontSize: '0.73rem', textAlign: 'center', marginTop: '18px' }}>
          Built by FUOYE Students for FUOYE Students
        </p>
      </div>
    </div>
  )
}

export default Login
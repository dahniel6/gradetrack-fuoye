import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import GPACalculator from './pages/GPACalculator'
import CGPATracker from './pages/CGPATracker'
import Dashboard from './pages/Dashboard'
import AcademicWarning from './pages/AcademicWarning'
import Notifications from './pages/Notifications'
import Login from './pages/Login'
import './index.css'
import { supabase } from './supabase'

export const theme = {
  dark: {
    bg: '#0a0a0a',
    card: '#111111',
    card2: '#1a1a1a',
    text: '#ffffff',
    subtext: '#aaaaaa',
    border: '#222222',
    input: '#1a1a1a',
    nav: '#0a0a0a',
  },
  light: {
    bg: '#f5f5f5',
    card: '#ffffff',
    card2: '#f9f9f9',
    text: '#111111',
    subtext: '#666666',
    border: '#dddddd',
    input: '#f9f9f9',
    nav: '#ffffff',
  }
}

export const colors = {
  green: '#006400',
  lightGreen: '#008000',
  gold: '#FFD700',
  darkGold: '#e6c200',
  red: '#cc0000',
  success: '#00a550',
}

const motivationalQuotes = [
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { quote: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { quote: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { quote: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { quote: "Great things never come from comfort zones.", author: "Unknown" },
  { quote: "Education is the most powerful weapon to change the world.", author: "Nelson Mandela" },
  { quote: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
  { quote: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { quote: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
  { quote: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
  { quote: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { quote: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
]

const getCgpaMessage = (cgpaValue) => {
  if (cgpaValue < 1.0) return `🚨 CRITICAL: Your CGPA is ${cgpaValue}. You are at serious risk of withdrawal from FUOYE. Act now!`
  if (cgpaValue < 1.5) return `🔴 DANGER: Your CGPA is ${cgpaValue}. You are on Academic Probation. Work harder this semester!`
  if (cgpaValue < 2.4) return `🟠 WARNING: Your CGPA is ${cgpaValue}. You need to improve urgently. Study harder!`
  if (cgpaValue < 3.5) return `🟡 Your CGPA is ${cgpaValue}. You can do better! Stay focused and work harder!`
  return `👍 Your CGPA is ${cgpaValue}. Keep it up and don't relax!`
}

function checkAndSendWeeklyReminder(user) {
  const userKey = `gradetrack_last_reminder_${user.matric}`
  const lastReminder = localStorage.getItem(userKey)
  const now = new Date()
  const oneWeekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
  const isDue = !lastReminder || new Date(lastReminder) < oneWeekAgo
  if (!isDue) return

  const semKey = `gradetrack_semesters_${user.matric}`
  const saved = localStorage.getItem(semKey)
  if (!saved) return

  const parsed = JSON.parse(saved)
  const valid = parsed.filter(s => parseFloat(s.gpa) > 0)
  if (valid.length === 0) return

  const total = valid.reduce((sum, s) => sum + parseFloat(s.gpa), 0)
  const cgpa = parseFloat((total / valid.length).toFixed(2))
  if (cgpa >= 3.5) return

  const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]

  localStorage.setItem(userKey, now.toISOString())

  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(`📚 GradeTrack FUOYE — Hi ${user.name}!`, {
        body: `${getCgpaMessage(cgpa)}\n\n"${randomQuote.quote}" — ${randomQuote.author}`,
        icon: '/fuoyelogo.png',
        tag: 'weekly-reminder',
        requireInteraction: true,
      })
    } catch (e) {
      console.error('Notification error:', e)
    }
  }
}

function Navbar({ darkMode, setDarkMode, unreadCount, user, onLogout }) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { path: '/', label: 'Home' },
    { path: '/gpa', label: 'GPA Calculator' },
    { path: '/cgpa', label: 'CGPA Tracker' },
    { path: '/warning', label: 'Academic Standing' },
    { path: '/notifications', label: 'Notifications', badge: unreadCount },
  ]

  return (
    <nav style={{ background: colors.green, boxShadow: '0 4px 12px rgba(0,0,0,0.3)', position: 'sticky', top: 0, zIndex: 100 }}>
      <style>{`
        .gt-desktop-nav { display: none !important; }
        .gt-hamburger { display: flex !important; }
        .gt-user-info { display: none !important; }
        @media (min-width: 769px) {
          .gt-desktop-nav { display: flex !important; }
          .gt-hamburger { display: none !important; }
          .gt-user-info { display: block !important; }
        }
      `}</style>

      {/* Top Bar */}
      <div style={{ padding: '0 16px', display: 'flex', alignItems: 'center', minHeight: '60px', gap: '10px' }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <img src="/fuoyelogo.png" alt="FUOYE Logo" style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: `2px solid ${colors.gold}` }} />
          <div>
            <div style={{ color: colors.gold, fontWeight: 'bold', fontSize: '0.95rem', lineHeight: '1.1' }}>GradeTrack</div>
            <div style={{ color: '#ffffff99', fontSize: '0.6rem' }}>FUOYE</div>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="gt-desktop-nav" style={{ flex: 1, gap: '2px', alignItems: 'center', marginLeft: '12px' }}>
          {links.map(link => (
            <Link key={link.path} to={link.path} style={{
              color: location.pathname === link.path ? colors.gold : '#ffffffcc',
              textDecoration: 'none',
              fontWeight: location.pathname === link.path ? 'bold' : 'normal',
              fontSize: '0.78rem',
              padding: '6px 8px',
              borderRadius: '6px',
              background: location.pathname === link.path ? 'rgba(255,215,0,0.15)' : 'transparent',
              borderBottom: location.pathname === link.path ? `2px solid ${colors.gold}` : '2px solid transparent',
              display: 'flex', alignItems: 'center', gap: '4px',
              whiteSpace: 'nowrap',
            }}>
              {link.label}
              {link.badge > 0 && (
                <span style={{ background: 'red', color: '#fff', borderRadius: '50%', width: '16px', height: '16px', fontSize: '0.6rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {link.badge}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto', flexShrink: 0 }}>
          {user && (
            <div className="gt-user-info" style={{ textAlign: 'right' }}>
              <div style={{ color: colors.gold, fontSize: '0.78rem', fontWeight: 'bold' }}>{user.name}</div>
              <div style={{ color: '#ffffff99', fontSize: '0.62rem' }}>{user.matric}</div>
            </div>
          )}

          <button
            onClick={() => { const n = !darkMode; setDarkMode(n); localStorage.setItem('gradetrack_darkmode', n) }}
            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '20px', padding: '5px 10px', cursor: 'pointer', color: '#fff', fontWeight: 'bold', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
            {darkMode ? '☀️' : '🌙'}
          </button>

          <button onClick={onLogout}
            style={{ background: 'rgba(255,0,0,0.2)', border: '1px solid rgba(255,0,0,0.4)', borderRadius: '20px', padding: '5px 10px', cursor: 'pointer', color: '#fff', fontWeight: 'bold', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
            Logout
          </button>

          <button className="gt-hamburger" onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', padding: '5px 9px', cursor: 'pointer', color: '#fff', fontSize: '1rem' }}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{ padding: '8px 16px 16px', display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {links.map(link => (
            <Link key={link.path} to={link.path} onClick={() => setMenuOpen(false)} style={{
              color: location.pathname === link.path ? colors.gold : '#ffffffcc',
              textDecoration: 'none',
              fontWeight: location.pathname === link.path ? 'bold' : 'normal',
              fontSize: '0.9rem',
              padding: '10px 12px',
              borderRadius: '8px',
              background: location.pathname === link.path ? 'rgba(255,215,0,0.15)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span>{link.label}</span>
              {link.badge > 0 && (
                <span style={{ background: 'red', color: '#fff', borderRadius: '50%', width: '20px', height: '20px', fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {link.badge}
                </span>
              )}
            </Link>
          ))}
          {user && (
            <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '4px' }}>
              <div style={{ color: colors.gold, fontSize: '0.85rem', fontWeight: 'bold' }}>{user.name}</div>
              <div style={{ color: '#ffffff99', fontSize: '0.75rem' }}>{user.matric}</div>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}

function Footer() {
  return (
    <footer style={{ background: colors.green, color: '#ffffffcc', textAlign: 'center', padding: '24px 16px', marginTop: '60px', fontSize: '0.85rem' }}>
      <div style={{ color: colors.gold, fontWeight: 'bold', fontSize: '1rem', marginBottom: '6px' }}>🎓 GradeTrack FUOYE</div>
      <div>Federal University Oye-Ekiti | Oye-Ekiti & Ikole-Ekiti Campus</div>
      <div style={{ marginTop: '6px', color: '#ffffff66', fontSize: '0.75rem' }}>Built by FUOYE Students for FUOYE Students</div>
    </footer>
  )
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('gradetrack_darkmode')
    return saved !== null ? saved === 'true' : true
  })
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('gradetrack_user')
    return saved ? JSON.parse(saved) : null
  })
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!user) return
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
    checkAndSendWeeklyReminder(user)
    const alertsKey = `gradetrack_alerts_${user.matric}`
    const alerts = JSON.parse(localStorage.getItem(alertsKey) || '[]')
    setUnreadCount(alerts.filter(a => !a.read).length)
  }, [user])

  const t = darkMode ? theme.dark : theme.light

  if (!user) return <Login onLogin={setUser} darkMode={darkMode} setDarkMode={setDarkMode} />

  return (
    <Router>
      <div style={{ minHeight: '100vh', background: t.bg, color: t.text, fontFamily: "'Segoe UI', Arial, sans-serif", transition: 'all 0.3s ease', display: 'flex', flexDirection: 'column' }}>
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} unreadCount={unreadCount} user={user}
          onLogout={() => { sessionStorage.removeItem('gradetrack_user'); setUser(null) }} />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Dashboard darkMode={darkMode} user={user} />} />
            <Route path="/gpa" element={<GPACalculator darkMode={darkMode} user={user} />} />
            <Route path="/cgpa" element={<CGPATracker darkMode={darkMode} user={user} />} />
            <Route path="/warning" element={<AcademicWarning darkMode={darkMode} user={user} />} />
            <Route path="/notifications" element={<Notifications darkMode={darkMode} user={user} setUnreadCount={setUnreadCount} />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  )
}

export default App
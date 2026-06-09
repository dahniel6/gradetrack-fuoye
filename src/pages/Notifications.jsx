import { useState, useEffect } from 'react'
import { theme, colors } from '../App'

const motivationalQuotes = [
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { quote: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { quote: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { quote: "Education is the most powerful weapon to change the world.", author: "Nelson Mandela" },
  { quote: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { quote: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
  { quote: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
]

function Notifications({ darkMode, user, setUnreadCount }) {
  const t = darkMode ? theme.dark : theme.light
  const alertsKey = `gradetrack_alerts_${user.matric}`
  const storageKey = `gradetrack_semesters_${user.matric}`

  const [alerts, setAlerts] = useState([])
  const [cgpa, setCgpa] = useState(null)
  const [notifPermission, setNotifPermission] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  )

  useEffect(() => {
    const saved = localStorage.getItem(storageKey)
    let currentCgpa = null
    if (saved) {
      const parsed = JSON.parse(saved)
      const valid = parsed.filter(s => parseFloat(s.gpa) > 0)
      if (valid.length > 0) {
        const total = valid.reduce((sum, s) => sum + parseFloat(s.gpa), 0)
        currentCgpa = parseFloat((total / valid.length).toFixed(2))
        setCgpa(currentCgpa)
      }
    }
    const savedAlerts = JSON.parse(localStorage.getItem(alertsKey) || '[]')
    const autoAlerts = currentCgpa !== null ? generateAutoAlerts(currentCgpa) : []
    setAlerts([...savedAlerts, ...autoAlerts])
    const markedRead = savedAlerts.map(a => ({ ...a, read: true }))
    localStorage.setItem(alertsKey, JSON.stringify(markedRead))
    if (setUnreadCount) setUnreadCount(0)
  }, [])

  const generateAutoAlerts = (cgpaValue) => {
    const notes = []
    if (cgpaValue < 1.0) notes.push({ type: 'critical', icon: '☠️', color: 'red', title: 'Withdrawal Risk!', message: 'Your CGPA is below 1.0! You are at serious risk of being withdrawn from FUOYE. See your HOD immediately!', auto: true })
    else if (cgpaValue < 1.5) notes.push({ type: 'danger', icon: '🔴', color: colors.red, title: 'Academic Probation!', message: 'Your CGPA is below 1.5! You are on Academic Probation. You must improve this semester or risk dismissal from FUOYE.', auto: true })
    else if (cgpaValue < 2.4) notes.push({ type: 'warning', icon: '🟠', color: '#ff6b00', title: 'Low CGPA Warning', message: 'Your CGPA is below 2.4. You are at risk of dropping to Third Class. Put in more effort this semester!', auto: true })
    else if (cgpaValue < 3.5) notes.push({ type: 'caution', icon: '🟡', color: '#f5a623', title: 'Room For Improvement', message: 'Your CGPA is below 3.5. You are currently in Second Class Lower. Work harder to reach Second Class Upper!', auto: true })
    else if (cgpaValue < 4.5) notes.push({ type: 'good', icon: '👍', color: colors.green, title: 'Good Standing', message: 'Great job! You are on Second Class Upper. Push a little harder to reach First Class!', auto: true })
    else notes.push({ type: 'excellent', icon: '🏆', color: colors.gold, title: 'First Class Standing!', message: "Excellent! You are on First Class standing. Keep maintaining your grades and don't relax!", auto: true })
    notes.push({ type: 'tip', icon: '💡', color: colors.success, title: 'Study Tip', message: 'Attend all lectures, submit assignments on time and read ahead. Small consistent efforts lead to big CGPA improvements!', auto: true })
    notes.push({ type: 'reminder', icon: '📅', color: colors.green, title: 'Keep Your Results Updated', message: 'Always update your GPA after each semester result to get accurate warnings and predictions on your dashboard.', auto: true })
    return notes
  }

  const requestPermission = async () => {
  try {
    const permission = await Notification.requestPermission()
    setNotifPermission(permission)
    if (permission === 'granted') {
      const q = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
      new Notification('🎓 GradeTrack FUOYE', {
        body: `Hi ${user.name}! You will now receive weekly academic reminders!`,
        icon: '/fuoyelogo.png',
      })
    }
  } catch (error) {
    console.error('Permission error:', error)
  }
}

  const testNotification = () => {
  if (Notification.permission === 'granted') {
    const q = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
    const notification = new Notification(`📚 GradeTrack FUOYE — Hi ${user.name}!`, {
      body: cgpa
        ? `Your CGPA is ${cgpa}. Keep working hard!\n\n"${q.quote}" — ${q.author}`
        : `Stay focused and work hard this semester!\n\n"${q.quote}" — ${q.author}`,
      icon: '/fuoyelogo.png',
      badge: '/fuoyelogo.png',
      vibrate: [200, 100, 200],
      requireInteraction: false,
      tag: 'test-notification',
    })
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
  } else {
    Notification.requestPermission().then(permission => {
      setNotifPermission(permission)
    })
  }
}

  const clearDropAlerts = () => {
    const remaining = JSON.parse(localStorage.getItem(alertsKey) || '[]').filter(a => a.type !== 'drop')
    localStorage.setItem(alertsKey, JSON.stringify(remaining))
    setAlerts([...remaining, ...(cgpa !== null ? generateAutoAlerts(cgpa) : [])])
  }

  const clearWeeklyAlerts = () => {
    const remaining = JSON.parse(localStorage.getItem(alertsKey) || '[]').filter(a => a.type !== 'weekly')
    localStorage.setItem(alertsKey, JSON.stringify(remaining))
    setAlerts([...remaining, ...(cgpa !== null ? generateAutoAlerts(cgpa) : [])])
  }

  const formatTime = (isoTime) => {
    try { return new Date(isoTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
    catch { return '' }
  }

  const dropAlerts = alerts.filter(a => a.type === 'drop')
  const weeklyAlerts = alerts.filter(a => a.type === 'weekly')
  const autoAlerts = alerts.filter(a => a.auto)

  const alertCard = (children, borderColor, bg = t.card) => (
    <div style={{ background: bg, borderRadius: '12px', padding: '14px 16px', marginBottom: '10px', border: `1px solid ${t.border}`, borderLeft: `4px solid ${borderColor}` }}>
      {children}
    </div>
  )

  return (
    <div style={{ padding: '16px', maxWidth: '800px', margin: '0 auto' }}>

      {/* Header */}
<div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', marginBottom: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '10px' }}>
  <span style={{ fontSize: '2rem' }}>🔔</span>
  <div>
    <h1 style={{ color: colors.gold, margin: '0 0 3px 0', fontSize: '1.3rem' }}>Smart Notifications</h1>
    <p style={{ color: '#ffffffcc', margin: 0, fontSize: '0.82rem' }}>{user.name} — Automatic weekly reminders and alerts</p>
  </div>
</div>

      {/* Browser Notification Permission */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '16px', border: `1px solid ${t.border}`, borderTop: `4px solid ${notifPermission === 'granted' ? colors.green : colors.gold}` }}>
        <h3 style={{ color: t.text, marginTop: 0, marginBottom: '8px', fontSize: '0.92rem' }}>🔔 Browser Notifications</h3>
        {notifPermission === 'unsupported' && <p style={{ color: '#ff6b00', fontSize: '0.85rem', margin: 0 }}>❌ Your browser does not support notifications.</p>}
        {notifPermission === 'default' && (
          <div>
            <p style={{ color: t.subtext, fontSize: '0.85rem', marginBottom: '10px', marginTop: 0 }}>Allow notifications to receive weekly CGPA reminders!</p>
            <button onClick={requestPermission} style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '9px 18px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>Allow Notifications</button>
          </div>
        )}
        {notifPermission === 'granted' && (
          <div>
            <p style={{ color: colors.green, fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '10px', marginTop: 0 }}>✅ Notifications enabled! You will receive weekly reminders.</p>
            <button onClick={testNotification} style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '8px 16px', color: '#fff', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 'bold' }}>🔔 Send Test Notification</button>
          </div>
        )}
        {notifPermission === 'denied' && <p style={{ color: colors.red, fontSize: '0.85rem', margin: 0 }}>❌ Notifications are blocked. Please enable them in your browser settings.</p>}
      </div>

      {/* No Data */}
      {alerts.length === 0 && (
        <div style={{ background: t.card, borderRadius: '12px', padding: '40px 16px', textAlign: 'center', border: `1px solid ${t.border}` }}>
          <p style={{ fontSize: '2.5rem', margin: '0' }}>🔔</p>
          <h3 style={{ color: t.text, marginTop: '12px', fontSize: '0.95rem' }}>No Notifications Yet</h3>
          <p style={{ color: t.subtext, fontSize: '0.85rem' }}>Add your semester results in CGPA Tracker to get automatic alerts!</p>
        </div>
      )}

      {/* Drop Alerts */}
      {dropAlerts.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
            <h3 style={{ color: 'red', margin: 0, fontSize: '0.95rem' }}>📉 CGPA Drop Alerts ({dropAlerts.length})</h3>
            <button onClick={clearDropAlerts} style={{ background: 'transparent', border: `1px solid red`, borderRadius: '6px', padding: '3px 10px', color: 'red', cursor: 'pointer', fontSize: '0.75rem' }}>Clear All</button>
          </div>
          {dropAlerts.map((alert, index) => (
            <div key={index} style={{ background: '#ff000010', borderRadius: '12px', padding: '14px 16px', marginBottom: '8px', border: `1px solid #ff000040`, borderLeft: `4px solid red` }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>📉</span>
                <div style={{ flex: 1 }}>
                  <h4 style={{ color: 'red', margin: '0 0 5px 0', fontSize: '0.9rem' }}>CGPA Drop Detected!</h4>
                  <p style={{ color: t.text, margin: '0 0 6px 0', fontSize: '0.85rem', lineHeight: '1.5' }}>{alert.message}</p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ color: '#aaa', fontSize: '0.72rem' }}>Previous: <strong style={{ color: 'red' }}>{alert.oldCgpa}</strong></span>
                    <span style={{ color: '#aaa', fontSize: '0.72rem' }}>New: <strong style={{ color: 'red' }}>{alert.newCgpa}</strong></span>
                    {alert.time && <span style={{ color: '#aaa', fontSize: '0.72rem' }}>{formatTime(alert.time)}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Weekly Reminders */}
      {weeklyAlerts.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
            <h3 style={{ color: t.text, margin: 0, fontSize: '0.95rem' }}>📢 Weekly Reminders</h3>
            <button onClick={clearWeeklyAlerts} style={{ background: 'transparent', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '3px 10px', color: t.subtext, cursor: 'pointer', fontSize: '0.75rem' }}>Clear All</button>
          </div>
          {weeklyAlerts.map((alert, index) => (
            <div key={index} style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '10px', border: `1px solid ${t.border}`, borderLeft: `4px solid ${alert.color}` }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{alert.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px', marginBottom: '5px' }}>
                    <h4 style={{ color: alert.color, margin: 0, fontSize: '0.9rem' }}>{alert.title}</h4>
                    {alert.time && <span style={{ color: '#aaa', fontSize: '0.72rem' }}>{formatTime(alert.time)}</span>}
                  </div>
                  <p style={{ color: t.text, margin: '0 0 12px 0', fontSize: '0.85rem', lineHeight: '1.6' }}>{alert.message}</p>
                  {alert.quote && (
                    <div style={{ background: `${colors.green}15`, border: `1px solid ${colors.green}40`, borderRadius: '8px', padding: '10px 14px' }}>
                      <p style={{ color: colors.gold, fontStyle: 'italic', margin: '0 0 3px 0', fontSize: '0.85rem' }}>"{alert.quote}"</p>
                      <p style={{ color: colors.green, fontWeight: 'bold', margin: 0, fontSize: '0.78rem' }}>— {alert.author}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Auto Alerts */}
      {autoAlerts.length > 0 && (
        <div>
          <h3 style={{ color: t.text, margin: '0 0 10px 0', fontSize: '0.95rem' }}>📬 Your Academic Alerts</h3>
          {autoAlerts.map((alert, index) => (
            <div key={index} style={{ background: t.card, borderRadius: '12px', padding: '14px 16px', marginBottom: '8px', border: `1px solid ${t.border}`, borderLeft: `4px solid ${alert.color}` }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{alert.icon}</span>
                <div>
                  <h4 style={{ color: alert.color, margin: '0 0 5px 0', fontSize: '0.9rem' }}>{alert.title}</h4>
                  <p style={{ color: t.text, margin: 0, fontSize: '0.85rem', lineHeight: '1.6' }}>{alert.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default Notifications
import { useState, useEffect } from 'react'
import { theme, colors } from '../App'
import { supabase } from '../supabase'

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
  const [alerts, setAlerts] = useState([])
  const [cgpa, setCgpa] = useState(null)
  const [notifPermission, setNotifPermission] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  )

  useEffect(() => {
    loadAlerts()
  }, [])

  const loadAlerts = async () => {
    // Load semesters to get current CGPA
    const { data: semData } = await supabase
      .from('semesters')
      .select('*')
      .eq('matric', user.matric)

    let currentCgpa = null
    if (semData && semData.length > 0) {
      const valid = semData.filter(s => parseFloat(s.gpa) > 0)
      if (valid.length > 0) {
        const total = valid.reduce((sum, s) => sum + parseFloat(s.gpa), 0)
        currentCgpa = parseFloat((total / valid.length).toFixed(2))
        setCgpa(currentCgpa)
      }
    }

    // Load alerts from Supabase
    const { data: alertData } = await supabase
      .from('alerts')
      .select('*')
      .eq('matric', user.matric)
      .order('created_at', { ascending: false })

    const savedAlerts = alertData ? alertData.map(a => ({
      id: a.id,
      type: a.type,
      icon: a.icon,
      color: a.color,
      title: a.title,
      message: a.message,
      quote: a.quote,
      author: a.author,
      time: a.created_at,
      read: a.is_read,
    })) : []

    const autoAlerts = currentCgpa !== null ? generateAutoAlerts(currentCgpa) : []
    setAlerts([...savedAlerts, ...autoAlerts])

    // Mark all as read in Supabase
    if (alertData && alertData.length > 0) {
      await supabase
        .from('alerts')
        .update({ is_read: true })
        .eq('matric', user.matric)
    }

    if (setUnreadCount) setUnreadCount(0)
  }

  const generateAutoAlerts = (cgpaValue) => {
    const notes = []
    if (cgpaValue < 1.0) {
      notes.push({ type: 'critical', icon: '☠️', color: 'red', title: 'Withdrawal Risk!', message: 'Your CGPA is below 1.0! You are at serious risk of being withdrawn from FUOYE. See your HOD immediately!', auto: true })
    } else if (cgpaValue < 1.5) {
      notes.push({ type: 'danger', icon: '🔴', color: colors.red, title: 'Academic Probation!', message: 'Your CGPA is below 1.5! You are on Academic Probation. You must improve this semester or risk dismissal from FUOYE.', auto: true })
    } else if (cgpaValue < 2.4) {
      notes.push({ type: 'warning', icon: '🟠', color: '#ff6b00', title: 'Low CGPA Warning', message: 'Your CGPA is below 2.4. You are at risk of dropping to Third Class. Put in more effort this semester!', auto: true })
    } else if (cgpaValue < 3.5) {
      notes.push({ type: 'caution', icon: '🟡', color: '#f5a623', title: 'Room For Improvement', message: 'Your CGPA is below 3.5. You are currently in Second Class Lower. Work harder to reach Second Class Upper!', auto: true })
    } else if (cgpaValue < 4.5) {
      notes.push({ type: 'good', icon: '👍', color: colors.green, title: 'Good Standing', message: 'Great job! You are on Second Class Upper. Push a little harder to reach First Class!', auto: true })
    } else {
      notes.push({ type: 'excellent', icon: '🏆', color: colors.gold, title: 'First Class Standing!', message: "Excellent! You are on First Class standing. Keep maintaining your grades and don't relax!", auto: true })
    }
    notes.push({ type: 'tip', icon: '💡', color: colors.success, title: 'Study Tip', message: 'Attend all lectures, submit assignments on time and read ahead. Small consistent efforts lead to big CGPA improvements!', auto: true })
    notes.push({ type: 'reminder', icon: '📅', color: colors.green, title: 'Keep Your Results Updated', message: 'Always update your GPA after each semester result to get accurate warnings and predictions on your dashboard.', auto: true })
    return notes
  }

  const sendTestNotification = () => {
    const q = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
    try {
      const notification = new Notification(`📚 GradeTrack FUOYE`, {
        body: `Hi ${user.name}! This is a test notification.\n\n"${q.quote}" — ${q.author}`,
        icon: '/fuoyelogo.png',
        tag: 'test-notification',
      })
      notification.onclick = () => { window.focus(); notification.close() }
      setTimeout(() => notification.close(), 8000)
    } catch (e) {
      alert(`If you cannot see the notification, please check your browser/phone notification settings and make sure GradeTrack FUOYE is allowed to send notifications.`)
    }
  }

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      alert('Your browser does not support notifications!')
      return
    }
    try {
      const permission = await Notification.requestPermission()
      setNotifPermission(permission)
      if (permission === 'granted') {
        sendTestNotification()
      } else if (permission === 'denied') {
        alert('Notifications blocked! Please enable them in your browser/phone settings for this site.')
      }
    } catch (error) {
      console.error('Permission error:', error)
    }
  }

  const testNotification = () => {
    if (!('Notification' in window)) {
      alert('Your browser does not support notifications!')
      return
    }
    if (Notification.permission === 'denied') {
      alert('Notifications are blocked! Go to your browser settings and allow notifications for gradetrack-fuoye.vercel.app')
      return
    }
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        setNotifPermission(permission)
        if (permission === 'granted') sendTestNotification()
      })
      return
    }
    if (Notification.permission === 'granted') {
      sendTestNotification()
    }
  }

  const clearDropAlerts = async () => {
    await supabase.from('alerts').delete().eq('matric', user.matric).eq('type', 'drop')
    loadAlerts()
  }

  const clearWeeklyAlerts = async () => {
    await supabase.from('alerts').delete().eq('matric', user.matric).eq('type', 'weekly')
    loadAlerts()
  }

  const formatTime = (isoTime) => {
    try {
      return new Date(isoTime).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    } catch { return '' }
  }

  const dropAlerts = alerts.filter(a => a.type === 'drop')
  const weeklyAlerts = alerts.filter(a => a.type === 'weekly')
  const autoAlerts = alerts.filter(a => a.auto)

  return (
    <div style={{ padding: '16px', maxWidth: '800px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', marginBottom: '16px', textAlign: 'center' }}>
        <span style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>🔔</span>
        <h1 style={{ color: colors.gold, margin: '0 0 4px 0', fontSize: '1.3rem' }}>Smart Notifications</h1>
        <p style={{ color: '#ffffffcc', margin: 0, fontSize: '0.82rem' }}>{user.name} — Automatic weekly reminders and alerts</p>
      </div>

      {/* Browser Notification Permission */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '16px', border: `1px solid ${t.border}`, borderTop: `4px solid ${notifPermission === 'granted' ? colors.green : colors.gold}` }}>
        <h3 style={{ color: t.text, marginTop: 0, marginBottom: '8px', fontSize: '0.92rem' }}>🔔 Browser Notifications</h3>

        {notifPermission === 'unsupported' && (
          <p style={{ color: '#ff6b00', fontSize: '0.85rem', margin: 0 }}>❌ Your browser does not support notifications.</p>
        )}

        {notifPermission === 'default' && (
          <div>
            <p style={{ color: t.subtext, fontSize: '0.85rem', marginBottom: '10px', marginTop: 0 }}>
              Allow notifications to receive academic reminders on your screen!
            </p>
            <button onClick={requestPermission}
              style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '9px 18px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>
              🔔 Allow Notifications
            </button>
          </div>
        )}

        {notifPermission === 'granted' && (
          <div>
            <p style={{ color: colors.green, fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '10px', marginTop: 0 }}>
              ✅ Notifications enabled! You will receive weekly reminders.
            </p>
            <button onClick={testNotification}
              style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '8px 16px', color: '#fff', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 'bold' }}>
              🔔 Send Test Notification
            </button>
          </div>
        )}

        {notifPermission === 'denied' && (
          <div>
            <p style={{ color: colors.red, fontSize: '0.85rem', margin: '0 0 8px 0' }}>
              ❌ Notifications are blocked!
            </p>
            <p style={{ color: t.subtext, fontSize: '0.8rem', margin: 0, lineHeight: '1.6' }}>
              To enable: Go to your browser settings → Site Settings → Notifications → Find gradetrack-fuoye.vercel.app → Set to Allow
            </p>
          </div>
        )}
      </div>

      {/* No alerts */}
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
            <button onClick={clearDropAlerts}
              style={{ background: 'transparent', border: `1px solid red`, borderRadius: '6px', padding: '3px 10px', color: 'red', cursor: 'pointer', fontSize: '0.75rem' }}>
              Clear All
            </button>
          </div>
          {dropAlerts.map((alert, index) => (
            <div key={index} style={{ background: '#ff000010', borderRadius: '12px', padding: '14px 16px', marginBottom: '8px', border: `1px solid #ff000040`, borderLeft: `4px solid red` }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>📉</span>
                <div style={{ flex: 1 }}>
                  <h4 style={{ color: 'red', margin: '0 0 5px 0', fontSize: '0.9rem' }}>CGPA Drop Detected!</h4>
                  <p style={{ color: t.text, margin: '0 0 6px 0', fontSize: '0.85rem', lineHeight: '1.5' }}>{alert.message}</p>
                  {alert.time && <span style={{ color: '#aaa', fontSize: '0.72rem' }}>{formatTime(alert.time)}</span>}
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
            <button onClick={clearWeeklyAlerts}
              style={{ background: 'transparent', border: `1px solid ${t.border}`, borderRadius: '6px', padding: '3px 10px', color: t.subtext, cursor: 'pointer', fontSize: '0.75rem' }}>
              Clear All
            </button>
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
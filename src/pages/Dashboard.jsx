import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { theme, colors } from '../App'
import { supabase } from '../supabase'

const ALL_SEMESTERS = [
  '100L First Semester', '100L Second Semester',
  '200L First Semester', '200L Second Semester',
  '300L First Semester', '300L Second Semester',
  '400L First Semester', '400L Second Semester',
  '500L First Semester', '500L Second Semester',
]

const tips = [
  "📖 Consistency is key — study a little every day rather than cramming before exams.",
  "⏰ Attend all lectures — missing one class can mean missing key exam topics.",
  "📝 Always submit assignments on time — continuous assessment marks matter!",
  "🤝 Form study groups with serious coursemates — teaching others helps you learn better.",
  "🎯 Set a target CGPA at the start of every semester and work towards it.",
  "💤 Get enough sleep before exams — a rested brain performs better.",
  "📚 Visit the library regularly — don't wait until exam period.",
  "🙋 Ask your lecturers questions — they respect students who are engaged.",
  "📱 Reduce social media during exam periods — every hour counts.",
  "💪 Your CGPA does not define you, but it opens doors — protect it!",
]

function Dashboard({ darkMode, user }) {
  const t = darkMode ? theme.dark : theme.light
  const storageKey = `gradetrack_semesters_${user.matric}`
  const [semesters, setSemesters] = useState([])
  const [cgpa, setCgpa] = useState(null)
  const [tip, setTip] = useState('')

  useEffect(() => {
  loadData()
  setTip(tips[Math.floor(Math.random() * tips.length)])
}, [])

const loadData = async () => {
  const { data, error } = await supabase
    .from('semesters')
    .select('*')
    .eq('matric', user.matric)
    .order('created_at', { ascending: true })

  if (!error && data) {
    setSemesters(data)
    const valid = data.filter(s => parseFloat(s.gpa) > 0)
    if (valid.length > 0) {
      const total = valid.reduce((sum, s) => sum + parseFloat(s.gpa), 0)
      setCgpa((total / valid.length).toFixed(2))
    }
  }
}

  const getClassification = (val) => {
    if (val >= 4.5) return { label: 'First Class', color: colors.gold }
    if (val >= 3.5) return { label: '2nd Class Upper', color: '#00cc44' }
    if (val >= 2.4) return { label: '2nd Class Lower', color: colors.success }
    if (val >= 1.5) return { label: 'Third Class', color: '#ff6b00' }
    if (val >= 1.0) return { label: 'Pass', color: colors.red }
    return { label: 'Fail', color: 'red' }
  }

  const getStandingAlert = (val) => {
    if (val < 1.0) return { message: '☠️ CRITICAL: You are at serious risk of withdrawal from FUOYE!', color: 'red' }
    if (val < 1.5) return { message: '🔴 DANGER: You are on Academic Probation. Act immediately!', color: colors.red }
    if (val < 2.4) return { message: '🟠 WARNING: Your CGPA is low. You need to improve urgently!', color: '#ff6b00' }
    return null
  }

  const getNeededGPA = (targetCGPA) => {
    if (!cgpa || semesters.length === 0) return null
    const needed = (targetCGPA * (semesters.length + 1)) - (parseFloat(cgpa) * semesters.length)
    if (needed <= 0) return '✅ Achieved'
    if (needed > 5) return '❌ Not possible'
    return needed.toFixed(2)
  }

  const bestGPA = semesters.length > 0 ? Math.max(...semesters.map(s => parseFloat(s.gpa) || 0)).toFixed(2) : null
  const worstGPA = semesters.length > 0 ? Math.min(...semesters.map(s => parseFloat(s.gpa) || 0)).toFixed(2) : null
  const lastSemester = semesters.length > 0 ? semesters[semesters.length - 1] : null

  return (
    <div>
      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, padding: '28px 16px', textAlign: 'center' }}>
        <img src="/fuoyelogo.png" alt="FUOYE Logo" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${colors.gold}`, marginBottom: '10px' }} />
        <h1 style={{ color: colors.gold, fontSize: '1.4rem', fontWeight: 'bold', margin: '0 0 4px 0' }}>
          Welcome, {user.name.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: '#ffffffcc', fontSize: '0.8rem', margin: '0 0 2px 0' }}>{user.matric} — FUOYE</p>
      </div>

      <div style={{ padding: '14px', maxWidth: '900px', margin: '0 auto' }}>

        {/* No Data */}
        {semesters.length === 0 && (
          <div style={{ background: t.card, borderRadius: '12px', padding: '28px 16px', textAlign: 'center', border: `2px dashed ${colors.green}`, marginBottom: '14px' }}>
            <p style={{ fontSize: '2.5rem', margin: '0' }}>🎓</p>
            <h2 style={{ color: t.text, marginTop: '10px', marginBottom: '6px', fontSize: '1.1rem' }}>Hi {user.name.split(' ')[0]}! Let's get started!</h2>
            <p style={{ color: t.subtext, marginBottom: '16px', lineHeight: '1.6', fontSize: '0.85rem' }}>Add your semester GPA to track your academic performance.</p>
            <Link to="/cgpa" style={{ background: colors.green, color: '#fff', padding: '10px 22px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '0.88rem' }}>
              + Add Your First Semester
            </Link>
          </div>
        )}

        {cgpa && (
          <>
            {/* Standing Alert */}
            {getStandingAlert(parseFloat(cgpa)) && (
              <div style={{ background: t.card, borderRadius: '10px', padding: '12px 14px', marginBottom: '12px', borderLeft: `4px solid ${getStandingAlert(parseFloat(cgpa)).color}`, border: `1px solid ${t.border}`, borderLeft: `4px solid ${getStandingAlert(parseFloat(cgpa)).color}` }}>
                <p style={{ color: getStandingAlert(parseFloat(cgpa)).color, fontWeight: 'bold', margin: '0 0 4px 0', fontSize: '0.85rem', lineHeight: '1.4' }}>
                  {getStandingAlert(parseFloat(cgpa)).message}
                </p>
                <Link to="/warning" style={{ color: getStandingAlert(parseFloat(cgpa)).color, fontSize: '0.78rem' }}>View Full Academic Standing →</Link>
              </div>
            )}

            {/* CGPA Card */}
            <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', textAlign: 'center', marginBottom: '12px' }}>
              <p style={{ color: '#ffffffcc', margin: '0 0 4px 0', fontSize: '0.78rem' }}>Your Current CGPA</p>
              <h1 style={{ color: colors.gold, fontSize: '3rem', margin: '0', fontWeight: 'bold', lineHeight: '1' }}>{cgpa}</h1>
              <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', border: `1px solid ${getClassification(parseFloat(cgpa)).color}`, borderRadius: '20px', padding: '4px 14px', marginTop: '8px', color: getClassification(parseFloat(cgpa)).color, fontWeight: 'bold', fontSize: '0.82rem' }}>
                {getClassification(parseFloat(cgpa)).label}
              </span>
              <p style={{ color: '#ffffffcc', fontSize: '0.72rem', marginTop: '6px', marginBottom: 0 }}>
                Based on {semesters.length} semester{semesters.length > 1 ? 's' : ''}
              </p>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '12px' }}>
              {[
                { label: 'Total Semesters', value: semesters.length, sub: 'of 10', color: colors.green },
                { label: 'Best GPA', value: bestGPA, sub: 'highest', color: colors.gold },
                { label: 'Lowest GPA', value: worstGPA, sub: 'lowest', color: colors.red },
                { label: 'Semesters Left', value: 10 - semesters.length, sub: 'to grad', color: colors.success },
              ].map(({ label, value, sub, color }) => (
                <div key={label} style={{ background: t.card, borderRadius: '10px', padding: '12px', border: `1px solid ${t.border}`, textAlign: 'center' }}>
                  <p style={{ color: t.subtext, fontSize: '0.7rem', margin: '0 0 4px 0' }}>{label}</p>
                  <h2 style={{ color, fontSize: '1.6rem', margin: 0, fontWeight: 'bold' }}>{value}</h2>
                  <p style={{ color: t.subtext, fontSize: '0.66rem', margin: '2px 0 0 0' }}>{sub}</p>
                </div>
              ))}
            </div>

            {/* Last Semester */}
            {lastSemester && (
              <div style={{ background: t.card, borderRadius: '10px', padding: '12px 14px', marginBottom: '12px', border: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ color: t.subtext, fontSize: '0.72rem', margin: '0 0 2px 0' }}>Last Updated</p>
                  <h3 style={{ color: t.text, margin: '0 0 2px 0', fontSize: '0.88rem' }}>{lastSemester.name}</h3>
                  <p style={{ color: colors.green, fontWeight: 'bold', margin: 0, fontSize: '0.85rem' }}>GPA: {lastSemester.gpa}</p>
                </div>
                <Link to="/cgpa" style={{ background: colors.green, color: '#fff', padding: '8px 14px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  Update Results
                </Link>
              </div>
            )}

            {/* Semester Timeline */}
            <div style={{ background: t.card, borderRadius: '12px', padding: '14px', marginBottom: '12px', border: `1px solid ${t.border}` }}>
              <h3 style={{ color: colors.green, marginTop: 0, marginBottom: '12px', fontSize: '0.92rem' }}>📅 Semester Timeline</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {ALL_SEMESTERS.map((sem, index) => {
                  const found = semesters.find(s => s.name === sem)
                  const isCompleted = !!found
                  const isCurrent = !isCompleted && index === semesters.length
                  return (
                    <div key={sem} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', background: isCompleted ? `${colors.green}15` : isCurrent ? `${colors.gold}15` : 'transparent', border: isCompleted ? `1px solid ${colors.green}40` : isCurrent ? `1px solid ${colors.gold}40` : `1px solid ${t.border}` }}>
                      <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: isCompleted ? colors.green : isCurrent ? colors.gold : t.border, flexShrink: 0 }} />
                      <span style={{ color: isCompleted ? t.text : isCurrent ? colors.gold : t.subtext, fontSize: '0.8rem', fontWeight: isCompleted || isCurrent ? '600' : 'normal', flex: 1 }}>{sem}</span>
                      {isCompleted ? (
                        <span style={{ color: colors.green, fontWeight: 'bold', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>GPA: {found.gpa}</span>
                      ) : isCurrent ? (
                        <span style={{ color: colors.gold, fontSize: '0.7rem', fontWeight: '600', whiteSpace: 'nowrap' }}>← Now</span>
                      ) : (
                        <span style={{ color: t.subtext, fontSize: '0.7rem', whiteSpace: 'nowrap' }}>Pending</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* What You Need Table */}
            <div style={{ background: t.card, borderRadius: '12px', padding: '14px', marginBottom: '12px', border: `1px solid ${t.border}` }}>
              <h3 style={{ color: colors.green, marginTop: 0, marginBottom: '4px', fontSize: '0.92rem' }}>🎯 What You Need Next Semester</h3>
              <p style={{ color: t.subtext, fontSize: '0.75rem', marginBottom: '10px', marginTop: 0 }}>GPA needed next semester to reach each classification</p>

              {/* Mobile-friendly list instead of table */}
              {[
                { label: '🏆 First Class', target: 4.5, color: colors.gold },
                { label: '👍 2nd Class Upper', target: 3.5, color: '#00cc44' },
                { label: '✅ 2nd Class Lower', target: 2.4, color: colors.success },
                { label: '⚠️ Third Class', target: 1.5, color: '#ff6b00' },
              ].map(({ label, target, color }) => {
                const needed = getNeededGPA(target)
                const isAchieved = needed === '✅ Achieved'
                const isImpossible = needed === '❌ Not possible'
                return (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${t.border}`, gap: '8px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: t.text, fontSize: '0.82rem', margin: '0 0 2px 0', fontWeight: '600' }}>{label}</p>
                      <p style={{ color, fontSize: '0.72rem', margin: 0 }}>Required CGPA: {target.toFixed(2)}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ color: isAchieved ? colors.green : isImpossible ? colors.red : colors.gold, fontWeight: 'bold', fontSize: '0.82rem', margin: '0 0 2px 0' }}>
                        {needed}
                      </p>
                      <span style={{ background: isAchieved ? `${colors.green}20` : isImpossible ? `${colors.red}20` : `${colors.gold}20`, color: isAchieved ? colors.green : isImpossible ? colors.red : colors.darkGold, padding: '2px 8px', borderRadius: '10px', fontSize: '0.68rem', fontWeight: '600' }}>
                        {isAchieved ? 'Achieved ✅' : isImpossible ? 'Not Possible ❌' : 'Achievable 🎯'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Tip of the Day */}
        <div style={{ background: t.card, borderRadius: '12px', padding: '14px', border: `1px solid ${t.border}`, borderTop: `4px solid ${colors.gold}` }}>
          <h3 style={{ color: colors.darkGold, marginTop: 0, marginBottom: '6px', fontSize: '0.88rem' }}>💡 Tip of the Day</h3>
          <p style={{ color: t.text, margin: 0, lineHeight: '1.6', fontSize: '0.85rem' }}>{tip}</p>
        </div>

      </div>
    </div>
  )
}

export default Dashboard
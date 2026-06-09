import { useState } from 'react'
import { theme, colors } from '../App'

function AcademicWarning({ darkMode, user }) {
  const t = darkMode ? theme.dark : theme.light
  const [cgpa, setCgpa] = useState('')
  const [unitsCompleted, setUnitsCompleted] = useState('')
  const [unitsRemaining, setUnitsRemaining] = useState('')
  const [result, setResult] = useState(null)

  const getStanding = (cgpa) => {
    if (cgpa >= 4.5) return { label: '✅ Excellent Standing', color: colors.gold }
    if (cgpa >= 3.5) return { label: '✅ Good Standing', color: colors.green }
    if (cgpa >= 2.4) return { label: '🟡 Average Standing', color: '#f5a623' }
    if (cgpa >= 1.5) return { label: '🟠 Academic Probation', color: '#ff6b00' }
    if (cgpa >= 1.0) return { label: '🔴 Danger Zone', color: colors.red }
    return { label: '☠️ Withdrawal Risk', color: 'red' }
  }

  const calculate = () => {
    const c = parseFloat(cgpa)
    const completed = parseFloat(unitsCompleted)
    const remaining = parseFloat(unitsRemaining)
    if (!c || !completed || !remaining) return
    const totalUnits = completed + remaining
    setResult({
      standing: getStanding(c), cgpa: c,
      neededForSafe: (((1.5 * totalUnits) - (c * completed)) / remaining).toFixed(2),
      neededForThird: (((2.4 * totalUnits) - (c * completed)) / remaining).toFixed(2),
      neededForSecondLower: (((3.5 * totalUnits) - (c * completed)) / remaining).toFixed(2),
      neededForFirst: (((4.5 * totalUnits) - (c * completed)) / remaining).toFixed(2),
      isDanger: c < 1.5, isWithdrawal: c < 1.0,
    })
  }

  const getWarningMessage = (result) => {
    if (result.isWithdrawal) return { message: '☠️ CRITICAL: Your CGPA is below 1.0. You are at serious risk of being withdrawn from FUOYE. See your HOD immediately!', color: 'red' }
    if (result.isDanger) return { message: '🔴 WARNING: Your CGPA is below 1.5. You are on Academic Probation. Improve this semester or risk being dismissed!', color: colors.red }
    if (result.cgpa < 2.4) return { message: '🟠 CAUTION: Your CGPA is low. You need to improve significantly to avoid academic probation.', color: '#ff6b00' }
    return { message: '✅ You are in good standing. Keep working hard!', color: colors.green }
  }

  const formatNeeded = (value) => {
    if (value <= 0) return '✅ Already achieved!'
    if (value > 5) return '❌ Not possible'
    return `${value} avg GPA needed`
  }

  const inputStyle = {
    background: t.input, border: `1px solid ${t.border}`, borderRadius: '8px',
    padding: '12px', color: t.text, outline: 'none', width: '100%',
    boxSizing: 'border-box', fontSize: '0.92rem',
  }

  return (
    <div style={{ padding: '16px', maxWidth: '800px', margin: '0 auto' }}>

       {/* Header */}
<div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', marginBottom: '16px', textAlign: 'center', gap: '10px' }}>
  <span style={{ fontSize: '2rem', display:'block', marginBottom:'8px' }}>🚨</span>
  <div>
    <h1 style={{ color: colors.gold, margin: '0 0 3px 0', fontSize: '1.1rem', lineHeight: '1.3' }}>Academic Standing & Dismissal Warning</h1>
    <p style={{ color: '#ffffffcc', margin: 0, fontSize: '0.78rem' }}>{user.name} — {user.matric}</p>
  </div>
</div>

      {/* Form */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '14px', border: `1px solid ${t.border}` }}>
        <h3 style={{ color: colors.green, marginTop: 0, marginBottom: '14px', fontSize: '0.92rem' }}>Enter Your Details</h3>

        {[
          { label: 'Current CGPA', value: cgpa, set: setCgpa, placeholder: 'e.g. 1.45', step: '0.01', max: '5' },
          { label: 'Credit Units Completed So Far', value: unitsCompleted, set: setUnitsCompleted, placeholder: 'e.g. 60' },
          { label: 'Credit Units Remaining Till Graduation', value: unitsRemaining, set: setUnitsRemaining, placeholder: 'e.g. 60' },
        ].map(({ label, value, set, placeholder, step, max }) => (
          <div key={label} style={{ marginBottom: '12px' }}>
            <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.82rem' }}>{label}</label>
            <input type="number" step={step} max={max} placeholder={placeholder} value={value} onChange={e => set(e.target.value)} style={inputStyle} />
          </div>
        ))}

        <button
          onClick={calculate}
          style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '13px', color: '#fff', cursor: 'pointer', fontSize: '0.92rem', fontWeight: 'bold', width: '100%', marginTop: '4px' }}
        >
          Check My Academic Standing
        </button>
      </div>

      {/* Results */}
      {result && (
        <div>
          {/* Standing Badge */}
          <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', textAlign: 'center', marginBottom: '12px', border: `2px solid ${result.standing.color}` }}>
            <p style={{ color: '#ffffffcc', marginBottom: '6px', fontSize: '0.8rem' }}>Academic Standing for {user.name}</p>
            <h2 style={{ color: result.standing.color, fontSize: '1.2rem', margin: '0 0 8px 0', lineHeight: '1.3' }}>
              {result.standing.label}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <span style={{ color: '#ffffffcc', fontSize: '1rem', fontWeight: 'bold' }}>CGPA:</span>
              <span style={{ color: colors.gold, fontSize: '2.5rem', fontWeight: 'bold', lineHeight: '1' }}>{result.cgpa}</span>
            </div>
          </div>

          {/* Warning */}
          <div style={{ background: t.card, borderRadius: '12px', padding: '14px 16px', marginBottom: '12px', borderLeft: `4px solid ${getWarningMessage(result).color}`, border: `1px solid ${t.border}`, borderLeft: `4px solid ${getWarningMessage(result).color}` }}>
            <p style={{ color: getWarningMessage(result).color, fontWeight: 'bold', fontSize: '0.88rem', margin: '0', lineHeight: '1.5' }}>
              {getWarningMessage(result).message}
            </p>
          </div>

          {/* Survival Calculator */}
          <div style={{ background: t.card, borderRadius: '12px', padding: '16px', border: `1px solid ${t.border}` }}>
            <h3 style={{ color: colors.green, marginBottom: '4px', marginTop: 0, fontSize: '0.92rem' }}>📊 Survival & Target Calculator</h3>
            <p style={{ color: t.subtext, fontSize: '0.78rem', marginBottom: '12px', marginTop: 0 }}>Based on your remaining units:</p>
            {[
              { label: '🆘 Stay in School (min 1.5)', value: result.neededForSafe, color: colors.red },
              { label: '🎓 Third Class (2.4)', value: result.neededForThird, color: '#ff6b00' },
              { label: '👍 2nd Class Lower (3.5)', value: result.neededForSecondLower, color: colors.green },
              { label: '🏆 First Class (4.5)', value: result.neededForFirst, color: colors.gold },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${t.border}`, gap: '8px' }}>
                <span style={{ color: t.text, fontSize: '0.82rem', flex: 1 }}>{label}</span>
                <span style={{ color, fontWeight: 'bold', fontSize: '0.85rem', textAlign: 'right', flexShrink: 0 }}>{formatNeeded(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AcademicWarning
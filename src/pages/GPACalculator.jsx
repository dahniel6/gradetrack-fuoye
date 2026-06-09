import { useState } from 'react'
import { theme, colors } from '../App'

const gradePoints = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }

function GPACalculator({ darkMode, user }) {
  const t = darkMode ? theme.dark : theme.light
  const [courses, setCourses] = useState([{ name: '', unit: '', grade: 'A' }])
  const [gpa, setGpa] = useState(null)

  const addCourse = () => setCourses([...courses, { name: '', unit: '', grade: 'A' }])
  const removeCourse = (i) => setCourses(courses.filter((_, idx) => idx !== i))
  const updateCourse = (i, field, value) => {
    const updated = [...courses]; updated[i][field] = value; setCourses(updated)
  }

  const calculateGPA = () => {
    let totalPoints = 0, totalUnits = 0
    for (const course of courses) {
      const unit = parseFloat(course.unit)
      if (!unit || unit <= 0) continue
      totalPoints += unit * gradePoints[course.grade]
      totalUnits += unit
    }
    if (totalUnits === 0) return
    setGpa((totalPoints / totalUnits).toFixed(2))
  }

  const getClassification = (gpa) => {
    if (gpa >= 4.5) return { label: '🏆 First Class', color: colors.gold }
    if (gpa >= 3.5) return { label: '👍 Second Class Upper', color: '#00cc44' }
    if (gpa >= 2.4) return { label: '✅ Second Class Lower', color: colors.success }
    if (gpa >= 1.5) return { label: '⚠️ Third Class', color: '#ff6b00' }
    if (gpa >= 1.0) return { label: '😟 Pass', color: colors.red }
    return { label: '❌ Fail', color: 'red' }
  }

  const inputStyle = {
    background: t.input, border: `1px solid ${t.border}`, borderRadius: '8px',
    padding: '10px', color: t.text, outline: 'none', width: '100%',
    boxSizing: 'border-box', fontSize: '0.88rem',
  }

  return (
    <div style={{ padding: '16px', maxWidth: '800px', margin: '0 auto' }}>

      {/* Header */}
<div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', marginBottom: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '10px' }}>
  <span style={{ fontSize: '2rem', display:'block', marginBottom:'8px' }}>🧮</span>
  <div>
    <h1 style={{ color: colors.gold, margin: '0 0 4px 0', fontSize: '1.3rem' }}>GPA Calculator</h1>
    <p style={{ color: '#ffffffcc', margin: 0, fontSize: '0.82rem' }}>{user.name} — {user.matric}</p>
  </div>
</div>

      {/* Course Input */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '12px', border: `1px solid ${t.border}` }}>
        
        {/* Column Headers */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 70px 38px', gap: '8px', marginBottom: '8px' }}>
          <span style={{ color: t.subtext, fontSize: '0.78rem', fontWeight: '600' }}>Course Name</span>
          <span style={{ color: t.subtext, fontSize: '0.78rem', fontWeight: '600' }}>Units</span>
          <span style={{ color: t.subtext, fontSize: '0.78rem', fontWeight: '600' }}>Grade</span>
          <span></span>
        </div>

        {courses.map((course, index) => (
          <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 70px 70px 38px', gap: '8px', marginBottom: '8px' }}>
            <input
              placeholder="e.g. MTH 101"
              value={course.name}
              onChange={e => updateCourse(index, 'name', e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="3"
              type="number"
              value={course.unit}
              onChange={e => updateCourse(index, 'unit', e.target.value)}
              style={inputStyle}
            />
            <select
              value={course.grade}
              onChange={e => updateCourse(index, 'grade', e.target.value)}
              style={inputStyle}
            >
              {Object.keys(gradePoints).map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <button
              onClick={() => removeCourse(index)}
              style={{ background: colors.red, border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem', width: '38px' }}
            >✕</button>
          </div>
        ))}

        <button
          onClick={addCourse}
          style={{ background: 'transparent', border: `2px dashed ${t.border}`, borderRadius: '8px', padding: '10px', color: t.subtext, cursor: 'pointer', width: '100%', marginTop: '6px', fontSize: '0.85rem' }}
        >
          + Add Course
        </button>
      </div>

      <button
        onClick={calculateGPA}
        style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '14px', color: '#fff', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 'bold', width: '100%', marginBottom: '16px' }}
      >
        Calculate GPA
      </button>

      {gpa && (
        <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '24px 16px', textAlign: 'center', marginBottom: '16px' }}>
          <p style={{ color: '#ffffffcc', marginBottom: '6px', fontSize: '0.85rem' }}>Your Semester GPA</p>
          <h1 style={{ fontSize: '3.5rem', color: colors.gold, margin: '0', fontWeight: 'bold', lineHeight: '1' }}>{gpa}</h1>
          <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', border: `1px solid ${getClassification(parseFloat(gpa)).color}`, borderRadius: '20px', padding: '6px 20px', marginTop: '12px', color: getClassification(parseFloat(gpa)).color, fontWeight: 'bold', fontSize: '0.95rem' }}>
            {getClassification(parseFloat(gpa)).label}
          </span>
        </div>
      )}

      {/* Grading Scale */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', border: `1px solid ${t.border}` }}>
        <h3 style={{ color: colors.green, marginTop: 0, marginBottom: '12px', fontSize: '0.92rem' }}>📌 FUOYE Grading Scale</h3>
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '300px' }}>
            <thead>
              <tr style={{ background: colors.green }}>
                {['Score', 'Grade', 'Points', 'Remark'].map(h => (
                  <th key={h} style={{ padding: '8px 10px', textAlign: 'left', color: '#fff', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['70-100', 'A', '5.0', 'Excellent'],
                ['60-69', 'B', '4.0', 'Very Good'],
                ['50-59', 'C', '3.0', 'Good'],
                ['45-49', 'D', '2.0', 'Fair'],
                ['40-44', 'E', '1.0', 'Pass'],
                ['0-39', 'F', '0.0', 'Fail'],
              ].map(([score, grade, point, remark], i) => (
                <tr key={grade} style={{ background: i % 2 === 0 ? t.card : t.card2 || t.card }}>
                  <td style={{ padding: '8px 10px', color: t.text, fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{score}</td>
                  <td style={{ padding: '8px 10px', color: colors.green, fontWeight: 'bold', fontSize: '0.82rem' }}>{grade}</td>
                  <td style={{ padding: '8px 10px', color: colors.darkGold, fontWeight: 'bold', fontSize: '0.82rem' }}>{point}</td>
                  <td style={{ padding: '8px 10px', color: t.subtext, fontSize: '0.82rem' }}>{remark}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default GPACalculator
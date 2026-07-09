import { useState } from 'react'
import { theme, colors } from '../App'
import { supabase } from '../supabase'

const gradePoints = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }

const getGradeFromScore = (score) => {
  if (score >= 70) return 'A'
  if (score >= 60) return 'B'
  if (score >= 50) return 'C'
  if (score >= 45) return 'D'
  if (score >= 40) return 'E'
  return 'F'
}

const semesterOptions = [
  '100L First Semester', '100L Second Semester',
  '200L First Semester', '200L Second Semester',
  '300L First Semester', '300L Second Semester',
  '400L First Semester', '400L Second Semester',
  '500L First Semester', '500L Second Semester',
]

function GPACalculator({ darkMode, user }) {
  const t = darkMode ? theme.dark : theme.light
  const [courses, setCourses] = useState([{ name: '', unit: '', score: '', grade: 'A' }])
  const [gpa, setGpa] = useState(null)
  const [selectedSemester, setSelectedSemester] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState('')

  const addCourse = () => setCourses([...courses, { name: '', unit: '', score: '', grade: 'A' }])
  const removeCourse = (i) => setCourses(courses.filter((_, idx) => idx !== i))

  const updateCourse = (i, field, value) => {
    const updated = [...courses]
    updated[i][field] = value
    if (field === 'score') {
      const score = parseFloat(value)
      if (!isNaN(score) && score >= 0 && score <= 100) {
        updated[i].grade = getGradeFromScore(score)
      }
    }
    setCourses(updated)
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
    setSaveSuccess(false)
    setSaveError('')
    setSelectedSemester('')
  }

  const saveToTracker = async () => {
    setSaveError('')
    if (!selectedSemester) {
      setSaveError('Please select a semester before saving!')
      return
    }
    if (!gpa) {
      setSaveError('Please calculate GPA first!')
      return
    }

    setSaving(true)
    try {
      // Check if semester already exists
      const { data: existing } = await supabase
        .from('semesters')
        .select('id')
        .eq('matric', user.matric)
        .eq('name', selectedSemester)
        .single()

      if (existing) {
        // Update existing semester
        const { error } = await supabase
          .from('semesters')
          .update({ gpa: parseFloat(gpa) })
          .eq('id', existing.id)

        if (error) {
          setSaveError(error.message)
          setSaving(false)
          return
        }
        setSaveSuccess(true)
      } else {
        // Insert new semester
        const { error } = await supabase
          .from('semesters')
          .insert({
            student_id: user.id,
            matric: user.matric,
            name: selectedSemester,
            gpa: parseFloat(gpa),
          })

        if (error) {
          setSaveError(error.message)
          setSaving(false)
          return
        }
        setSaveSuccess(true)
      }
    } catch (err) {
      setSaveError('Something went wrong. Please try again.')
    }
    setSaving(false)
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
      <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '20px 16px', marginBottom: '16px', textAlign: 'center' }}>
        <span style={{ fontSize: '2rem', display: 'block', marginBottom: '8px' }}>🧮</span>
        <h1 style={{ color: colors.gold, margin: '0 0 4px 0', fontSize: '1.3rem' }}>GPA Calculator</h1>
        <p style={{ color: '#ffffffcc', margin: 0, fontSize: '0.82rem' }}>{user.name} — {user.matric}</p>
      </div>

      {/* Info box */}
      <div style={{ background: t.card, borderRadius: '10px', padding: '12px 14px', marginBottom: '12px', border: `1px solid ${colors.green}`, borderLeft: `4px solid ${colors.green}` }}>
        <p style={{ color: t.text, margin: 0, fontSize: '0.82rem', lineHeight: '1.6' }}>
          💡 Enter your score (0-100) and the grade will be <strong>automatically calculated</strong>. After calculating your GPA you can save it directly to your CGPA Tracker!
        </p>
      </div>

      {/* Course Input */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '12px', border: `1px solid ${t.border}` }}>

        {/* Column Headers */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 60px 70px 60px 38px', gap: '8px', marginBottom: '8px' }}>
          <span style={{ color: t.subtext, fontSize: '0.75rem', fontWeight: '600' }}>Course Name</span>
          <span style={{ color: t.subtext, fontSize: '0.75rem', fontWeight: '600' }}>Units</span>
          <span style={{ color: t.subtext, fontSize: '0.75rem', fontWeight: '600' }}>Score</span>
          <span style={{ color: t.subtext, fontSize: '0.75rem', fontWeight: '600' }}>Grade</span>
          <span></span>
        </div>

        {courses.map((course, index) => (
          <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 60px 70px 60px 38px', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>

            <input
              placeholder="e.g. MTH 101"
              value={course.name}
              onChange={e => updateCourse(index, 'name', e.target.value)}
              style={inputStyle}
            />

            <input
              placeholder="3"
              type="number"
              min="1"
              max="6"
              value={course.unit}
              onChange={e => updateCourse(index, 'unit', e.target.value)}
              style={inputStyle}
            />

            <input
              placeholder="e.g. 75"
              type="number"
              min="0"
              max="100"
              value={course.score}
              onChange={e => updateCourse(index, 'score', e.target.value)}
              style={{
                ...inputStyle,
                borderColor: course.score
                  ? parseFloat(course.score) >= 70 ? colors.green
                  : parseFloat(course.score) >= 40 ? colors.gold
                  : colors.red
                  : t.border,
                color: course.score
                  ? parseFloat(course.score) >= 70 ? colors.green
                  : parseFloat(course.score) >= 40 ? colors.darkGold
                  : colors.red
                  : t.text,
                fontWeight: course.score ? 'bold' : 'normal',
              }}
            />

            <select
              value={course.grade}
              onChange={e => updateCourse(index, 'grade', e.target.value)}
              style={{ ...inputStyle, color: colors.green, fontWeight: 'bold', cursor: 'pointer' }}
            >
              {Object.keys(gradePoints).map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>

            <button
              onClick={() => removeCourse(index)}
              style={{ background: colors.red, border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem', width: '38px', height: '38px' }}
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

      {/* Calculate Button */}
      <button
        onClick={calculateGPA}
        style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '14px', color: '#fff', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 'bold', width: '100%', marginBottom: '16px' }}
      >
        Calculate GPA
      </button>

      {/* GPA Result */}
      {gpa && (
        <>
          <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '24px 16px', textAlign: 'center', marginBottom: '16px' }}>
            <p style={{ color: '#ffffffcc', marginBottom: '6px', fontSize: '0.85rem' }}>Your Semester GPA</p>
            <h1 style={{ fontSize: '3.5rem', color: colors.gold, margin: '0', fontWeight: 'bold', lineHeight: '1' }}>{gpa}</h1>
            <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', border: `1px solid ${getClassification(parseFloat(gpa)).color}`, borderRadius: '20px', padding: '6px 20px', marginTop: '12px', color: getClassification(parseFloat(gpa)).color, fontWeight: 'bold', fontSize: '0.95rem' }}>
              {getClassification(parseFloat(gpa)).label}
            </span>

            {/* Breakdown */}
            <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '12px' }}>
              <p style={{ color: '#ffffffcc', fontSize: '0.78rem', margin: '0 0 8px 0', fontWeight: 'bold' }}>Course Breakdown</p>
              {courses.filter(c => c.unit).map((course, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ color: '#ffffffcc', fontSize: '0.78rem' }}>{course.name || `Course ${i + 1}`}</span>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {course.score && <span style={{ color: colors.gold, fontSize: '0.78rem' }}>Score: {course.score}</span>}
                    <span style={{ color: colors.gold, fontSize: '0.78rem' }}>Grade: {course.grade}</span>
                    <span style={{ color: '#fff', fontSize: '0.78rem', fontWeight: 'bold' }}>
                      {(parseFloat(course.unit) * gradePoints[course.grade]).toFixed(0)} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save to CGPA Tracker */}
          <div style={{ background: t.card, borderRadius: '12px', padding: '16px', marginBottom: '16px', border: `1px solid ${t.border}`, borderTop: `4px solid ${colors.gold}` }}>
            <h3 style={{ color: colors.darkGold, marginTop: 0, marginBottom: '6px', fontSize: '0.95rem' }}>
              💾 Save to CGPA Tracker
            </h3>
            <p style={{ color: t.subtext, fontSize: '0.8rem', marginBottom: '12px', marginTop: 0 }}>
              Select the semester for this GPA and save it directly to your CGPA Tracker!
            </p>

            {saveError && (
              <div style={{ background: '#ff000015', border: '1px solid #cc0000', borderRadius: '8px', padding: '8px 12px', marginBottom: '10px', color: '#cc0000', fontSize: '0.82rem' }}>
                {saveError}
              </div>
            )}

            {saveSuccess && (
              <div style={{ background: `${colors.green}15`, border: `1px solid ${colors.green}`, borderRadius: '8px', padding: '8px 12px', marginBottom: '10px', color: colors.green, fontSize: '0.82rem', fontWeight: 'bold' }}>
                ✅ GPA {gpa} saved to CGPA Tracker for {selectedSemester}! Go to CGPA Tracker to see your updated CGPA.
              </div>
            )}

            <div style={{ marginBottom: '12px' }}>
              <label style={{ color: t.subtext, display: 'block', marginBottom: '5px', fontSize: '0.82rem' }}>Select Semester</label>
              <select
                value={selectedSemester}
                onChange={e => { setSelectedSemester(e.target.value); setSaveSuccess(false); setSaveError('') }}
                style={{ background: t.input, border: `1px solid ${t.border}`, borderRadius: '8px', padding: '10px 12px', color: t.text, outline: 'none', width: '100%', fontSize: '0.92rem' }}
              >
                <option value="">-- Select Semester --</option>
                {semesterOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <button
              onClick={saveToTracker}
              disabled={saving || saveSuccess}
              style={{ background: saveSuccess ? colors.success : saving ? '#aaa' : colors.gold, border: 'none', borderRadius: '8px', padding: '12px', color: saveSuccess ? '#fff' : '#000', cursor: saving || saveSuccess ? 'not-allowed' : 'pointer', fontSize: '0.92rem', fontWeight: 'bold', width: '100%' }}
            >
              {saving ? 'Saving...' : saveSuccess ? '✅ Saved to CGPA Tracker!' : `💾 Save GPA ${gpa} to CGPA Tracker`}
            </button>
          </div>
        </>
      )}

      {/* Grading Scale */}
      <div style={{ background: t.card, borderRadius: '12px', padding: '16px', border: `1px solid ${t.border}` }}>
        <h3 style={{ color: colors.green, marginTop: 0, marginBottom: '12px', fontSize: '0.92rem' }}>📌 FUOYE Grading Scale</h3>
        <div style={{ overflowX: 'auto' }}>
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
                ['70 - 100', 'A', '5.0', 'Excellent'],
                ['60 - 69', 'B', '4.0', 'Very Good'],
                ['50 - 59', 'C', '3.0', 'Good'],
                ['45 - 49', 'D', '2.0', 'Fair'],
                ['40 - 44', 'E', '1.0', 'Pass'],
                ['0 - 39', 'F', '0.0', 'Fail'],
              ].map(([score, grade, point, remark], i) => (
                <tr key={grade} style={{ background: i % 2 === 0 ? t.card : t.card2 || t.card }}>
                  <td style={{ padding: '8px 10px', color: t.text, fontSize: '0.82rem' }}>{score}</td>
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
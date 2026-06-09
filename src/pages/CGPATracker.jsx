import { useState, useEffect } from 'react'
import { theme, colors } from '../App'
import { supabase } from '../supabase'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function CGPATracker({ darkMode, user }) {
  const t = darkMode ? theme.dark : theme.light
  const [semesters, setSemesters] = useState([])
  const [cgpa, setCgpa] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [newSemester, setNewSemester] = useState({ name: '', gpa: '' })
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dropAlert, setDropAlert] = useState(null)

  useEffect(() => {
    // Clear old localStorage cache completely on mount
    localStorage.removeItem(`gradetrack_prev_cgpa_${user.matric}`)
    loadSemesters(false) // false = don't check for drop on initial load
  }, [])

  const loadSemesters = async (checkDrop = false) => {
    setLoading(true)
    const { data, error } = await supabase
      .from('semesters')
      .select('*')
      .eq('matric', user.matric)
      .order('created_at', { ascending: true })

    if (!error && data) {
      setSemesters(data)
      calculateCGPA(data, checkDrop)
    }
    setLoading(false)
  }

  const calculateCGPA = (list, checkDrop = false) => {
    const valid = list.filter(s => parseFloat(s.gpa) > 0)
    if (valid.length === 0) {
      setCgpa(null)
      localStorage.removeItem(`gradetrack_prev_cgpa_${user.matric}`)
      return
    }

    const total = valid.reduce((sum, s) => sum + parseFloat(s.gpa), 0)
    const newCgpa = parseFloat((total / valid.length).toFixed(2))

    // Only check for drop when explicitly adding a new semester
    if (checkDrop) {
      const prevCgpa = parseFloat(localStorage.getItem(`gradetrack_prev_cgpa_${user.matric}`))
      if (prevCgpa && !isNaN(prevCgpa) && newCgpa < prevCgpa) {
        setDropAlert({
          oldCgpa: prevCgpa,
          newCgpa,
          drop: (prevCgpa - newCgpa).toFixed(2)
        })
        saveDropAlert(prevCgpa, newCgpa)
      }
    }

    // Always update cached CGPA
    localStorage.setItem(`gradetrack_prev_cgpa_${user.matric}`, newCgpa)
    setCgpa(newCgpa.toFixed(2))
  }

  const saveDropAlert = async (oldCgpa, newCgpa) => {
    await supabase.from('alerts').insert({
      student_id: user.id,
      matric: user.matric,
      type: 'drop',
      title: 'CGPA Drop Detected!',
      message: `⚠️ Your CGPA dropped from ${oldCgpa} to ${newCgpa}!`,
      icon: '📉',
      color: 'red',
      is_read: false,
    })
  }

  const addOrUpdateSemester = async () => {
    setError('')
    if (!newSemester.name || !newSemester.gpa) {
      setError('Please select a semester and enter your GPA!')
      return
    }

    const isDuplicate = semesters.some(s => s.name === newSemester.name && s.id !== editId)
    if (isDuplicate) {
      setError(`❌ "${newSemester.name}" already exists!`)
      return
    }

    setLoading(true)

    // Save current CGPA before adding new semester
    if (!editId && cgpa) {
      localStorage.setItem(`gradetrack_prev_cgpa_${user.matric}`, cgpa)
    }

    if (editId) {
      const { error } = await supabase
        .from('semesters')
        .update({ gpa: parseFloat(newSemester.gpa) })
        .eq('id', editId)
      if (error) { setError(error.message); setLoading(false); return }
    } else {
      const { error } = await supabase
        .from('semesters')
        .insert({
          student_id: user.id,
          matric: user.matric,
          name: newSemester.name,
          gpa: parseFloat(newSemester.gpa)
        })
      if (error) { setError(error.message); setLoading(false); return }
    }

    // Load with drop check only when adding new semester
    await loadSemesters(!editId)
    setNewSemester({ name: '', gpa: '' })
    setShowForm(false)
    setEditId(null)
    setError('')
    setLoading(false)
  }

  const deleteSemester = async (id) => {
    await supabase.from('semesters').delete().eq('id', id)
    localStorage.removeItem(`gradetrack_prev_cgpa_${user.matric}`)
    await loadSemesters(false)
  }

  const editSemester = (semester) => {
    setNewSemester({ name: semester.name, gpa: semester.gpa.toString() })
    setEditId(semester.id)
    setShowForm(true)
    setError('')
  }

  const clearAll = async () => {
    if (window.confirm('Delete all semester records?')) {
      await supabase.from('semesters').delete().eq('matric', user.matric)
      await supabase.from('alerts').delete().eq('matric', user.matric)
      setSemesters([])
      setCgpa(null)
      setDropAlert(null)
      localStorage.removeItem(`gradetrack_prev_cgpa_${user.matric}`)
      localStorage.removeItem(`gradetrack_semesters_${user.matric}`)
      localStorage.removeItem(`gradetrack_alerts_${user.matric}`)
    }
  }

  const getClassification = (cgpa) => {
    if (cgpa >= 4.5) return { label: '🏆 First Class', color: colors.gold }
    if (cgpa >= 3.5) return { label: '👍 2nd Class Upper', color: '#00cc44' }
    if (cgpa >= 2.4) return { label: '✅ 2nd Class Lower', color: colors.success }
    if (cgpa >= 1.5) return { label: '⚠️ Third Class', color: '#ff6b00' }
    if (cgpa >= 1.0) return { label: '😟 Pass', color: colors.red }
    return { label: '❌ Fail', color: 'red' }
  }

  const chartData = semesters.filter(s => parseFloat(s.gpa) > 0).map(s => ({
    name: s.name.replace(' Semester', '').replace('First', '1st').replace('Second', '2nd'),
    GPA: parseFloat(s.gpa)
  }))

  const inputStyle = {
    background: t.input, border: `1px solid ${t.border}`, borderRadius: '8px',
    padding: '10px 12px', color: t.text, outline: 'none', width: '100%',
    boxSizing: 'border-box', fontSize: '0.92rem'
  }

  const semesterOptions = [
    '100L First Semester', '100L Second Semester',
    '200L First Semester', '200L Second Semester',
    '300L First Semester', '300L Second Semester',
    '400L First Semester', '400L Second Semester',
    '500L First Semester', '500L Second Semester',
  ]

  const availableOptions = semesterOptions.filter(
    opt => !semesters.some(s => s.name === opt && s.id !== editId)
  )

  return (
    <div style={{ padding: '16px', maxWidth: '900px', margin: '0 auto' }}>

      {/* Drop Alert */}
      {dropAlert && (
        <div style={{ background: '#ff000015', border: '2px solid red', borderRadius: '12px', padding: '16px', marginBottom: '14px', textAlign: 'center' }}>
          <p style={{ fontSize: '1.8rem', margin: '0 0 6px 0' }}>📉</p>
          <h3 style={{ color: 'red', margin: '0 0 6px 0', fontSize: '1rem' }}>CGPA Drop Detected!</h3>
          <p style={{ color: 'red', margin: '0 0 10px 0', fontSize: '0.85rem', lineHeight: '1.5' }}>
            Your CGPA dropped from {dropAlert.oldCgpa} to {dropAlert.newCgpa} — a drop of {dropAlert.drop} points!
          </p>
          <button onClick={() => setDropAlert(null)}
            style={{ background: 'red', border: 'none', borderRadius: '8px', padding: '7px 18px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.82rem' }}>
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <h1 style={{ color: colors.green, margin: 0, fontSize: '1.3rem' }}>📊 CGPA Tracker</h1>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <p style={{ color: t.subtext, margin: 0, fontSize: '0.78rem' }}>{user.name} — Synced to cloud ☁️</p>
        <div style={{ display: 'flex', gap: '6px' }}>
          {semesters.length > 0 && (
            <button onClick={clearAll}
              style={{ background: 'transparent', border: `1px solid ${colors.red}`, borderRadius: '8px', padding: '6px 10px', color: colors.red, cursor: 'pointer', fontSize: '0.75rem' }}>
              🗑️ Clear
            </button>
          )}
          {availableOptions.length > 0 && (
            <button onClick={() => { setShowForm(!showForm); setEditId(null); setNewSemester({ name: '', gpa: '' }); setError('') }}
              style={{ background: colors.green, border: 'none', borderRadius: '8px', padding: '6px 14px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.78rem' }}>
              + Add Semester
            </button>
          )}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: t.card, borderRadius: '12px', padding: '14px', marginBottom: '12px', border: `1px solid ${colors.green}` }}>
          <h3 style={{ color: colors.green, marginBottom: '12px', marginTop: 0, fontSize: '0.9rem' }}>
            {editId ? '✏️ Edit Semester' : '➕ Add New Semester'}
          </h3>

          {error && (
            <div style={{ background: '#ff000015', border: '1px solid #cc0000', borderRadius: '8px', padding: '8px 12px', marginBottom: '10px', color: '#cc0000', fontSize: '0.82rem' }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: '10px' }}>
            <label style={{ color: t.subtext, display: 'block', marginBottom: '4px', fontSize: '0.78rem' }}>Semester</label>
            <select value={newSemester.name}
              onChange={e => { setNewSemester({ ...newSemester, name: e.target.value }); setError('') }}
              style={inputStyle}>
              <option value="">Select Semester</option>
              {availableOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ color: t.subtext, display: 'block', marginBottom: '4px', fontSize: '0.78rem' }}>GPA (0.0 - 5.0)</label>
            <input type="number" step="0.01" min="0" max="5" placeholder="e.g. 3.75"
              value={newSemester.gpa}
              onChange={e => setNewSemester({ ...newSemester, gpa: e.target.value })}
              style={inputStyle} />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={addOrUpdateSemester} disabled={loading}
              style={{ background: loading ? '#aaa' : colors.green, border: 'none', borderRadius: '8px', padding: '9px 18px', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', flex: 1 }}>
              {loading ? 'Saving...' : editId ? 'Update' : 'Save Semester'}
            </button>
            <button onClick={() => { setShowForm(false); setEditId(null); setNewSemester({ name: '', gpa: '' }); setError('') }}
              style={{ background: 'transparent', border: `1px solid ${t.border}`, borderRadius: '8px', padding: '9px 18px', color: t.text, cursor: 'pointer', fontSize: '0.85rem' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && !showForm && (
        <div style={{ textAlign: 'center', padding: '40px', color: t.subtext }}>
          <p>Loading your results from cloud ☁️...</p>
        </div>
      )}

      {/* Semester List */}
      {!loading && semesters.length > 0 && (
        <>
          <div style={{ background: t.card, borderRadius: '12px', padding: '12px 14px', marginBottom: '12px', border: `1px solid ${t.border}` }}>
            <h3 style={{ color: t.text, marginBottom: '10px', marginTop: 0, fontSize: '0.9rem' }}>📋 Saved Semesters</h3>
            {semesters.map((semester) => (
              <div key={semester.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: `1px solid ${t.border}`, flexWrap: 'wrap', gap: '6px' }}>
                <div>
                  <div style={{ color: t.text, fontWeight: '600', fontSize: '0.85rem' }}>{semester.name}</div>
                  <div style={{ color: colors.green, fontWeight: 'bold', fontSize: '0.92rem' }}>GPA: {semester.gpa}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => editSemester(semester)}
                    style={{ background: 'transparent', border: `1px solid ${colors.green}`, borderRadius: '6px', padding: '4px 10px', color: colors.green, cursor: 'pointer', fontSize: '0.72rem' }}>
                    ✏️ Edit
                  </button>
                  <button onClick={() => deleteSemester(semester.id)}
                    style={{ background: 'transparent', border: `1px solid ${colors.red}`, borderRadius: '6px', padding: '4px 10px', color: colors.red, cursor: 'pointer', fontSize: '0.72rem' }}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* CGPA Result */}
          {cgpa && (
            <div style={{ background: `linear-gradient(135deg, ${colors.green} 0%, #004d00 100%)`, borderRadius: '12px', padding: '16px', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <p style={{ color: '#ffffffcc', margin: '0 0 3px 0', fontSize: '0.75rem' }}>Cumulative GPA (CGPA)</p>
                <h1 style={{ fontSize: '2.8rem', color: colors.gold, margin: '0', lineHeight: '1', fontWeight: 'bold' }}>{cgpa}</h1>
                <p style={{ color: '#ffffffcc', fontSize: '0.7rem', margin: '3px 0 0 0' }}>
                  Based on {semesters.length} semester{semesters.length > 1 ? 's' : ''}
                </p>
              </div>
              <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', border: `1px solid ${getClassification(parseFloat(cgpa)).color}`, borderRadius: '20px', padding: '6px 16px', color: getClassification(parseFloat(cgpa)).color, fontWeight: 'bold', fontSize: '0.88rem' }}>
                {getClassification(parseFloat(cgpa)).label}
              </span>
            </div>
          )}

          {/* Chart */}
          {chartData.length > 1 && (
            <div style={{ background: t.card, borderRadius: '12px', padding: '14px', border: `1px solid ${t.border}` }}>
              <h3 style={{ color: colors.green, marginBottom: '12px', marginTop: 0, fontSize: '0.9rem' }}>📈 GPA Trend</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.border} />
                  <XAxis dataKey="name" stroke={t.subtext} tick={{ fontSize: 9 }} />
                  <YAxis domain={[0, 5]} stroke={t.subtext} tick={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, color: t.text, fontSize: '0.78rem' }} />
                  <Line type="monotone" dataKey="GPA" stroke={colors.green} strokeWidth={3} dot={{ fill: colors.gold, r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}

      {/* Empty State */}
      {!loading && semesters.length === 0 && !showForm && (
        <div style={{ background: t.card, borderRadius: '12px', padding: '36px 16px', textAlign: 'center', border: `1px solid ${t.border}` }}>
          <p style={{ fontSize: '2.5rem', margin: '0' }}>📊</p>
          <h3 style={{ color: t.text, marginTop: '10px', fontSize: '0.92rem' }}>No Semesters Added Yet</h3>
          <p style={{ color: t.subtext, fontSize: '0.82rem' }}>Click <strong>+ Add Semester</strong> to start</p>
        </div>
      )}

    </div>
  )
}

export default CGPATracker
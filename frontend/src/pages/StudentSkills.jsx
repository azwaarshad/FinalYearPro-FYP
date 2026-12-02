
import { useState, useEffect } from 'react'
import {
  Target,
  Plus,
  Trash2,
  Code,
  BookOpen,
  X,
} from 'lucide-react'

const API_URL = 'http://localhost:3000'

function StudentSkills() {
  const [skills, setSkills] = useState([])
  const [learningSkills, setLearningSkills] = useState([])
  const [skillName, setSkillName] = useState('')
  const [category, setCategory] = useState('Technical')
  const [level, setLevel] = useState('Beginner')
  const [learningInput, setLearningInput] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const token = sessionStorage.getItem('accessToken')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // Load saved skills and learning goals
  const fetchSkills = async () => {
    try {
      if (!token) {
        throw new Error('Please log in again.')
      }

      const [skillsResponse, goalsResponse] = await Promise.all([
        fetch(`${API_URL}/student/skills`, {
          headers,
        }),
        fetch(`${API_URL}/student/learning-goals`, {
          headers,
        }),
      ])

      const skillsData = await skillsResponse.json()
      const goalsData = await goalsResponse.json()

      if (!skillsResponse.ok) {
        throw new Error(
          skillsData.message || 'Unable to load your skills.'
        )
      }

      if (!goalsResponse.ok) {
        throw new Error(
          goalsData.message || 'Unable to load learning goals.'
        )
      }

      setSkills(skillsData)
      setLearningSkills(goalsData)
    } catch (error) {
      setMessage(error.message || 'Unable to load your skills.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSkills()
  }, [])

  // Add a current skill
  const addSkill = async (event) => {
    event.preventDefault()

    const name = skillName.trim()

    if (!name) return

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/student/skills`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name,
          category,
          level,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add skill.')
      }

      setSkills((previous) => [data, ...previous])
      setSkillName('')
      setMessage('Skill added successfully.')
    } catch (error) {
      setMessage(
        Array.isArray(error.message)
          ? error.message.join(', ')
          : error.message
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete a current skill
  const removeSkill = async (id) => {
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/student/skills/${id}`, {
        method: 'DELETE',
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete skill.')
      }

      setSkills((previous) =>
        previous.filter((skill) => skill.id !== id)
      )

      setMessage('Skill deleted successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to delete skill.')
    }
  }

  // Update proficiency level
  const updateLevel = async (id, newLevel) => {
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/student/skills/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          level: newLevel,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update skill.')
      }

      setSkills((previous) =>
        previous.map((skill) =>
          skill.id === id ? data : skill
        )
      )

      setMessage('Skill proficiency updated successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to update skill.')
      fetchSkills()
    }
  }

  // Add a learning goal
  const addLearningSkill = async (event) => {
    event.preventDefault()

    const name = learningInput.trim()

    if (!name) return

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/learning-goals`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ name }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to add learning goal.'
        )
      }

      setLearningSkills((previous) => [data, ...previous])
      setLearningInput('')
      setMessage('Learning goal added successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to add learning goal.')
    } finally {
      setSaving(false)
    }
  }

  // Delete a learning goal
  const removeLearningSkill = async (id) => {
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/learning-goals/${id}`,
        {
          method: 'DELETE',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to delete learning goal.'
        )
      }

      setLearningSkills((previous) =>
        previous.filter((skill) => skill.id !== id)
      )

      setMessage('Learning goal deleted successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to delete learning goal.')
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const levelColors = {
    Beginner: 'bg-amber-50 text-amber-700',
    Intermediate: 'bg-blue-50 text-blue-700',
    Advanced: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* PAGE HEADER */}
      <div>
        <p className="text-sm font-semibold text-blue-600">
          SKILL MANAGEMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          My Skills
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your current abilities and identify the skills you want to
          develop for your future career.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-5 sm:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Code size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Current Skills</p>
              <h2 className="text-2xl font-bold text-slate-900">
                {skills.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
              <BookOpen size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Skills to Learn</p>
              <h2 className="text-2xl font-bold text-slate-900">
                {learningSkills.length}
              </h2>
            </div>
          </div>
        </div>

      </div>

      {loading && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          Loading your saved skills...
        </div>
      )}

      {/* ADD CURRENT SKILL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Plus size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Add a Current Skill
            </h2>
            <p className="text-sm text-slate-500">
              Enter a skill and select your current proficiency.
            </p>
          </div>
        </div>

        <form onSubmit={addSkill} className="grid gap-4 md:grid-cols-4">

          <input
            className={inputClass}
            placeholder="Skill name"
            value={skillName}
            onChange={(event) => setSkillName(event.target.value)}
            required
          />

          <select
            className={inputClass}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="Technical">Technical</option>
            <option value="Professional">Professional</option>
            <option value="Communication">Communication</option>
            <option value="Other">Other</option>
          </select>

          <select
            className={inputClass}
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <button
            type="submit"
            disabled={saving || loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={18} />
            {saving ? 'Saving...' : 'Add Skill'}
          </button>

        </form>
      </section>

      {/* CURRENT SKILLS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6">
          <h2 className="font-bold text-slate-900">
            My Current Skills
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review and update your proficiency levels.
          </p>
        </div>

        {skills.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center">
            <Target className="mx-auto text-slate-300" size={35} />

            <p className="mt-3 font-medium text-slate-600">
              No skills added yet
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Add your first skill using the form above.
            </p>
          </div>
        ) : (
          <div className="space-y-3">

            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
              >

                <div>
                  <h3 className="font-semibold text-slate-900">
                    {skill.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {skill.category}
                  </p>
                </div>

                <div className="flex items-center gap-3">

                  <select
                    value={skill.level}
                    onChange={(event) =>
                      updateLevel(skill.id, event.target.value)
                    }
                    className={`rounded-lg px-3 py-2 text-xs font-semibold outline-none ${levelColors[skill.level]}`}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => removeSkill(skill.id)}
                    aria-label={`Remove ${skill.name}`}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}
      </section>

      {/* LEARNING GOALS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
            <BookOpen size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Skills I Want to Learn
            </h2>

            <p className="text-sm text-slate-500">
              Add technologies and abilities you want to develop.
            </p>
          </div>
        </div>

        <form
          onSubmit={addLearningSkill}
          className="flex flex-col gap-3 sm:flex-row"
        >

          <input
            className={inputClass}
            placeholder="Enter a skill you want to learn"
            value={learningInput}
            onChange={(event) => setLearningInput(event.target.value)}
            required
          />

          <button
            type="submit"
            disabled={saving || loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            <Plus size={18} />
            {saving ? 'Saving...' : 'Add Learning Goal'}
          </button>

        </form>

        <div className="mt-5 flex flex-wrap gap-3">

          {learningSkills.length === 0 ? (
            <p className="w-full rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
              No learning goals added yet.
            </p>
          ) : (
            learningSkills.map((skill) => (
              <span
                key={skill.id}
                className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-sm font-medium text-violet-700"
              >
                {skill.name}

                <button
                  type="button"
                  onClick={() => removeLearningSkill(skill.id)}
                  aria-label={`Remove ${skill.name}`}
                >
                  <X size={15} />
                </button>
              </span>
            ))
          )}

        </div>
      </section>

      {/* STATUS MESSAGE */}
      {message && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </div>
      )}

    </div>
  )
}

export default StudentSkills

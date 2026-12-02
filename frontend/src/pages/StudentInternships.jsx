
import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  MapPin,
  X,
  Save,
  ExternalLink,
} from 'lucide-react'

const API_URL = 'http://localhost:3000/student'

const emptyForm = {
  company: '',
  role: '',
  location: '',
  workType: 'On-site',
  applicationDate: '',
  deadline: '',
  status: 'Interested',
  description: '',
  applicationLink: '',
}

const formatDate = (value) => {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function StudentInternships() {
  const [internships, setInternships] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const token = sessionStorage.getItem('accessToken')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass = 'text-sm font-semibold text-slate-700'

  const statusStyles = {
    Interested: 'bg-slate-100 text-slate-700',
    Applied: 'bg-blue-50 text-blue-700',
    Interview: 'bg-violet-50 text-violet-700',
    Selected: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-red-50 text-red-700',
  }

  const loadInternships = async () => {
    try {
      setLoading(true)

      if (!token) {
        throw new Error('Please log in again to continue.')
      }

      const response = await fetch(`${API_URL}/internships`, {
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load internships.')
      }

      setInternships(data)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInternships()
    // Load records when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
    setMessage('')
  }

  const openAddForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
    setMessage('')
  }

  const openEditForm = (internship) => {
    setForm({
      company: internship.company || '',
      role: internship.role || '',
      location: internship.location || '',
      workType: internship.workType || 'On-site',
      applicationDate: formatDate(internship.applicationDate),
      deadline: formatDate(internship.deadline),
      status: internship.status || 'Interested',
      description: internship.description || '',
      applicationLink: internship.applicationLink || '',
    })

    setEditingId(internship.id)
    setShowForm(true)
    setMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (
      form.applicationDate &&
      form.deadline &&
      form.deadline < form.applicationDate
    ) {
      setMessage('The deadline cannot be earlier than the application date.')
      return
    }

    try {
      setSaving(true)
      setMessage('')

      const isEditing = editingId !== null

      const response = await fetch(
        isEditing
          ? `${API_URL}/internships/${editingId}`
          : `${API_URL}/internships`,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers,
          body: JSON.stringify(form),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save internship.')
      }

      setMessage(
        isEditing
          ? 'Internship record updated successfully.'
          : 'Internship record added successfully.'
      )

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)

      await loadInternships()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteInternship = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship?')) {
      return
    }

    try {
      setMessage('')

      const response = await fetch(`${API_URL}/internships/${id}`, {
        method: 'DELETE',
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete internship.')
      }

      setMessage('Internship record deleted successfully.')
      await loadInternships()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const countByStatus = (status) =>
    internships.filter((item) => item.status === status).length

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            CAREER OPPORTUNITIES
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Internship Management
          </h1>
          <p className="mt-2 text-slate-500">
            Organize your internship opportunities and track your applications.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Internship
        </button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Records', value: internships.length },
          { label: 'Interested', value: countByStatus('Interested') },
          { label: 'Applied', value: countByStatus('Applied') },
          { label: 'Interview', value: countByStatus('Interview') },
          { label: 'Selected', value: countByStatus('Selected') },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {showForm && (
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {editingId !== null
                  ? 'Edit Internship'
                  : 'Add Internship Record'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the details of the opportunity you want to track.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Company Name *
              <input
                className={inputClass}
                name="company"
                value={form.company}
                onChange={updateField}
                placeholder="Enter company name"
                required
              />
            </label>

            <label className={labelClass}>
              Internship Role *
              <input
                className={inputClass}
                name="role"
                value={form.role}
                onChange={updateField}
                placeholder="Enter internship position"
                required
              />
            </label>

            <label className={labelClass}>
              Location
              <input
                className={inputClass}
                name="location"
                value={form.location}
                onChange={updateField}
                placeholder="City or country"
              />
            </label>

            <label className={labelClass}>
              Work Type
              <select
                className={inputClass}
                name="workType"
                value={form.workType}
                onChange={updateField}
              >
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </label>

            <label className={labelClass}>
              Application Date
              <input
                className={inputClass}
                type="date"
                name="applicationDate"
                value={form.applicationDate}
                onChange={updateField}
              />
            </label>

            <label className={labelClass}>
              Application Deadline
              <input
                className={inputClass}
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={updateField}
              />
            </label>

            <label className={labelClass}>
              Application Status
              <select
                className={inputClass}
                name="status"
                value={form.status}
                onChange={updateField}
              >
                <option value="Interested">Interested</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>

            <label className={labelClass}>
              Application Website
              <input
                className={inputClass}
                type="url"
                name="applicationLink"
                value={form.applicationLink}
                onChange={updateField}
                placeholder="https://..."
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Notes / Job Description
              <textarea
                className={inputClass}
                name="description"
                value={form.description}
                onChange={updateField}
                rows="4"
                placeholder="Add responsibilities, requirements, or notes"
              />
            </label>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save size={17} />
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Record'
                    : 'Save Record'}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            My Internship Applications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your saved internship records will appear here.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            Loading your internship records...
          </div>
        ) : internships.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <BriefcaseBusiness
              className="mx-auto text-slate-300"
              size={42}
            />
            <h3 className="mt-4 font-semibold text-slate-700">
              No internship records yet
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Add an opportunity to start tracking your applications.
            </p>
            <button
              type="button"
              onClick={openAddForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Add Your First Internship
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {internships.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {item.role}
                      </h3>
                      <p className="mt-1 font-medium text-blue-700">
                        {item.company}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                        {item.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {item.location}
                          </span>
                        )}
                        <span>{item.workType}</span>
                        {item.applicationDate && (
                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            Applied: {formatDate(item.applicationDate)}
                          </span>
                        )}
                        {item.deadline && (
                          <span>
                            Deadline: {formatDate(item.deadline)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`h-fit w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[item.status] || statusStyles.Interested
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {item.description && (
                  <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  {item.applicationLink ? (
                    <a
                      href={item.applicationLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
                    >
                      Open Application Website
                      <ExternalLink size={15} />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">
                      No application link added
                    </span>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteInternship(item.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {message && (
        <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </p>
      )}
    </div>
  )
}

export default StudentInternships

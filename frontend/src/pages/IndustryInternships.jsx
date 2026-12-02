
import { useState, useEffect } from 'react'
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  CalendarDays,
  Clock,
  X,
  Trash2,
  ExternalLink,
} from 'lucide-react'

import api from '../services/api'

export default function IndustryInternships() {
  const [internships, setInternships] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const [form, setForm] = useState({
    title: '',
    department: '',
    location: '',
    workType: '',
    duration: '',
    deadline: '',
    description: '',
    skills: '',
    applicationLink: '',
  })

  // Format database records for the frontend
  const formatInternships = (data) => {
    return data.map(item => ({
      ...item,
      skills: item.skills
        ? item.skills.split(',').filter(Boolean)
        : [],
      deadline: item.deadline
        ? item.deadline.slice(0, 10)
        : '',
    }))
  }

  // Load internships from MySQL
  const loadInternships = async () => {
    try {
      setLoading(true)

      const response = await api.get('/industry/internships')

      setInternships(formatInternships(response.data))
    } catch (error) {
      console.error('Error loading internships:', error)

      setMessage(
        error.response?.data?.message ||
        'Unable to load internships.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInternships()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  // Create and save internship in MySQL
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.title.trim() ||
      !form.department.trim() ||
      !form.description.trim() ||
      !form.workType
    ) {
      setMessage('Please complete all required fields.')
      return
    }

    try {
      setSaving(true)
      setMessage('')

      const internshipData = {
        title: form.title.trim(),
        department: form.department.trim(),
        location: form.location.trim(),
        workType: form.workType,
        duration: form.duration.trim(),
        deadline: form.deadline || undefined,
        description: form.description.trim(),
        skills: form.skills
          .split(',')
          .map(skill => skill.trim())
          .filter(Boolean),
        applicationLink: form.applicationLink.trim(),
      }

      await api.post('/industry/internships', internshipData)

      await loadInternships()

      setForm({
        title: '',
        department: '',
        location: '',
        workType: '',
        duration: '',
        deadline: '',
        description: '',
        skills: '',
        applicationLink: '',
      })

      setMessage('Internship published successfully!')
      setShowForm(false)
    } catch (error) {
      console.error('Error creating internship:', error)

      setMessage(
        error.response?.data?.message ||
        'Unable to publish internship. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete internship from MySQL
  const deleteInternship = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this internship?'
    )

    if (!confirmed) return

    try {
      setDeletingId(id)
      setMessage('')

      await api.delete(`/industry/internships/${id}`)

      setInternships(previous =>
        previous.filter(item => item.id !== id)
      )

      setMessage('Internship deleted successfully!')
    } catch (error) {
      console.error('Error deleting internship:', error)

      setMessage(
        error.response?.data?.message ||
        'Unable to delete internship.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const filteredInternships = internships.filter(item =>
    `${item.title} ${item.department} ${item.location || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const inputClass =
    'w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            INDUSTRY WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Internship Opportunities
          </h1>

          <p className="mt-2 text-gray-500">
            Create and manage internship opportunities for students.
          </p>
        </div>

        <button
          onClick={() => {
            setMessage('')
            setShowForm(!showForm)
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Internship
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
          {message}
        </div>
      )}

      {/* Create Internship Form */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Create Internship
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Enter the details of the opportunity.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Internship Title *
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineering Intern"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Department *
                </label>

                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="e.g. Software Development"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location
                </label>

                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Work Arrangement *
                </label>

                <select
                  name="workType"
                  value={form.workType}
                  onChange={handleChange}
                  className={`${inputClass} bg-white`}
                >
                  <option value="">Select arrangement</option>
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Duration
                </label>

                <input
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="e.g. 3 months"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Application Deadline
                </label>

                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Internship Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe responsibilities, eligibility, and learning opportunities..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Required Skills
              </label>

              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React, JavaScript, SQL (separate with commas)"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Application Link
              </label>

              <input
                type="url"
                name="applicationLink"
                value={form.applicationLink}
                onChange={handleChange}
                placeholder="https://example.com/apply"
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Publishing...' : 'Add Internship'}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Published Opportunities */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Published Opportunities
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage the internships created by your organization.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 sm:w-72">
            <Search size={18} className="text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search internships..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

        </div>

        {/* Loading */}
        {loading ? (
          <div className="mt-8 flex min-h-64 items-center justify-center text-sm text-gray-500">
            Loading internships...
          </div>
        ) : filteredInternships.length === 0 ? (

          <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">

            <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
              <BriefcaseBusiness size={30} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {internships.length === 0
                ? 'No internships created yet'
                : 'No matching internships'}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
              {internships.length === 0
                ? 'Create your first internship opportunity to make it available for eligible students.'
                : 'Try searching with another internship title or department.'}
            </p>

          </div>

        ) : (

          <div className="mt-6 grid gap-5 lg:grid-cols-2">

            {filteredInternships.map(item => (

              <div
                key={item.id}
                className="rounded-xl border border-gray-200 p-5"
              >

                <div className="flex items-start justify-between gap-3">

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.department}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteInternship(item.id)}
                    disabled={deletingId === item.id}
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    title="Delete internship"
                  >
                    {deletingId === item.id
                      ? '...'
                      : <Trash2 size={18} />}
                  </button>

                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">

                  {item.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {item.location}
                    </span>
                  )}

                  <span className="flex items-center gap-1">
                    <BriefcaseBusiness size={14} />
                    {item.workType}
                  </span>

                  {item.duration && (
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {item.duration}
                    </span>
                  )}

                  {item.deadline && (
                    <span className="flex items-center gap-1">
                      <CalendarDays size={14} />
                      {item.deadline}
                    </span>
                  )}

                </div>

                <p className="mt-4 text-sm leading-6 text-gray-600">
                  {item.description}
                </p>

                {item.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">

                    {item.skills.map(skill => (
                      <span
                        key={skill}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs text-indigo-700"
                      >
                        {skill}
                      </span>
                    ))}

                  </div>
                )}

                {item.applicationLink && (
                  <a
                    href={item.applicationLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Application Link
                    <ExternalLink size={15} />
                  </a>
                )}

                <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-400">
                  Student applications: {item._count?.applications ?? 0}
                </p>

              </div>

            ))}

          </div>
        )}

      </div>

      <p className="text-xs text-gray-400">
        Internship opportunities are saved securely in your organization's database records.
      </p>

    </div>
  )
}

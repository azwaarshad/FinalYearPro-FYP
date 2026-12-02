
import { useState, useEffect } from 'react'
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Save,
} from 'lucide-react'

const API_URL = 'http://localhost:3000'

const emptyForm = {
  title: '',
  category: '',
  description: '',
  technologies: '',
  status: 'In Progress',
  githubLink: '',
  liveLink: '',
  startDate: '',
  completionDate: '',
}

function StudentProjects() {
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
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

  // Format database dates for date inputs
  const formatDate = (date) => {
    if (!date) return ''
    return String(date).slice(0, 10)
  }

  // Load projects from MySQL
  const fetchProjects = async () => {
    try {
      if (!token) {
        throw new Error('Please log in again.')
      }

      const response = await fetch(`${API_URL}/student/projects`, {
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load your projects.'
        )
      }

      setProjects(data)
    } catch (error) {
      setMessage(
        Array.isArray(error.message)
          ? error.message.join(', ')
          : error.message
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setMessage('')
  }

  const openAddForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
    setMessage('')
  }

  const openEditForm = (project) => {
    setForm({
      title: project.title,
      category: project.category,
      description: project.description,
      technologies: project.technologies.join(', '),
      status: project.status,
      githubLink: project.githubLink || '',
      liveLink: project.liveLink || '',
      startDate: formatDate(project.startDate),
      completionDate: formatDate(project.completionDate),
    })

    setEditingId(project.id)
    setShowForm(true)
    setMessage('')
  }

  // Add or update a project
  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')

    const projectData = {
      ...form,
      technologies: form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    }

    try {
      const isEditing = editingId !== null

      const url = isEditing
        ? `${API_URL}/student/projects/${editingId}`
        : `${API_URL}/student/projects`

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(projectData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Unable to save project.'
        )
      }

      if (isEditing) {
        setProjects((previous) =>
          previous.map((project) =>
            project.id === editingId ? data : project
          )
        )

        setMessage('Project updated successfully.')
      } else {
        setProjects((previous) => [data, ...previous])
        setMessage('Project added successfully.')
      }

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)
    } catch (error) {
      setMessage(error.message || 'Unable to save project.')
    } finally {
      setSaving(false)
    }
  }

  // Delete a project
  const deleteProject = async (id) => {
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/projects/${id}`,
        {
          method: 'DELETE',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to delete project.'
        )
      }

      setProjects((previous) =>
        previous.filter((project) => project.id !== id)
      )

      if (editingId === id) {
        closeForm()
      }

      setMessage('Project deleted successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to delete project.')
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const statusStyle = {
    'In Progress': 'bg-amber-50 text-amber-700',
    Completed: 'bg-emerald-50 text-emerald-700',
    Planned: 'bg-blue-50 text-blue-700',
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="text-sm font-semibold text-blue-600">
            PROJECT PORTFOLIO
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Projects
          </h1>

          <p className="mt-2 text-slate-500">
            Showcase your practical experience, technical abilities, and work.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Project
        </button>

      </div>

      {/* PROJECT STATISTICS */}
      <div className="grid gap-5 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Total Projects</p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {projects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Completed</p>

          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {projects.filter(
              (project) => project.status === 'Completed'
            ).length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">In Progress</p>

          <p className="mt-2 text-3xl font-bold text-amber-600">
            {projects.filter(
              (project) => project.status === 'In Progress'
            ).length}
          </p>
        </div>

      </div>

      {/* LOADING */}
      {loading && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          Loading your projects...
        </div>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">

          <div className="mb-6 flex items-center justify-between">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {editingId !== null ? 'Edit Project' : 'Add New Project'}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the details of your project.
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
              Project Title *

              <input
                className={inputClass}
                name="title"
                value={form.title}
                onChange={updateField}
                placeholder="Enter project title"
                required
              />
            </label>

            <label className={labelClass}>
              Project Category *

              <select
                className={inputClass}
                name="category"
                value={form.category}
                onChange={updateField}
                required
              >
                <option value="">Select category</option>
                <option value="Web Development">Web Development</option>
                <option value="Mobile Application">Mobile Application</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Data Science">Data Science</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Project Description *

              <textarea
                className={inputClass}
                name="description"
                value={form.description}
                onChange={updateField}
                rows="4"
                placeholder="Explain the purpose, features, and functionality of your project"
                required
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Technologies Used *

              <input
                className={inputClass}
                name="technologies"
                value={form.technologies}
                onChange={updateField}
                placeholder="Separate technologies with commas, e.g. React, Node.js, MySQL"
                required
              />
            </label>

            <label className={labelClass}>
              Project Status

              <select
                className={inputClass}
                name="status"
                value={form.status}
                onChange={updateField}
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            <label className={labelClass}>
              Start Date

              <input
                className={inputClass}
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={updateField}
              />
            </label>

            <label className={labelClass}>
              Completion Date

              <input
                className={inputClass}
                type="date"
                name="completionDate"
                value={form.completionDate}
                onChange={updateField}
              />
            </label>

            <label className={labelClass}>
              GitHub Repository URL

              <input
                className={inputClass}
                type="url"
                name="githubLink"
                value={form.githubLink}
                onChange={updateField}
                placeholder="https://github.com/..."
              />
            </label>

            <label className={labelClass}>
              Live Project URL

              <input
                className={inputClass}
                type="url"
                name="liveLink"
                value={form.liveLink}
                onChange={updateField}
                placeholder="https://..."
              />
            </label>

            <div className="flex flex-wrap gap-3 sm:col-span-2">

              <button
                type="submit"
                disabled={saving || loading}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Save size={17} />
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Project'
                    : 'Save Project'}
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

      {/* PROJECT PORTFOLIO */}
      <section>

        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Project Portfolio
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your added projects will appear here.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">

            <FolderKanban
              className="mx-auto text-slate-300"
              size={42}
            />

            <h3 className="mt-4 font-semibold text-slate-700">
              No projects added yet
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Add your first project to start building your portfolio.
            </p>

            <button
              type="button"
              onClick={openAddForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Add Your First Project
            </button>

          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">

            {projects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
              >

                <div className="flex items-start justify-between gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <FolderKanban size={22} />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyle[project.status]
                    }`}
                  >
                    {project.status}
                  </span>

                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {project.title}
                </h3>

                <p className="mt-1 text-xs font-medium text-blue-600">
                  {project.category}
                </p>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-500">
                  {project.description}
                </p>

                <div className="mt-5">

                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Technologies
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">

                    {project.technologies.map((technology, index) => (
                      <span
                        key={`${technology}-${index}`}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                      >
                        {technology}
                      </span>
                    ))}

                  </div>
                </div>

                {(project.startDate || project.completionDate) && (
                  <div className="mt-4 space-y-1 text-xs text-slate-500">

                    {project.startDate && (
                      <p>Started: {formatDate(project.startDate)}</p>
                    )}

                    {project.completionDate && (
                      <p>Completion: {formatDate(project.completionDate)}</p>
                    )}

                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-4">

                  {project.githubLink && (
                    <a
                      href={project.githubLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700"
                    >
                      <ExternalLink size={16} />
                      GitHub
                      <ExternalLink size={13} />
                    </a>
                  )}

                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700"
                    >
                      <ExternalLink size={16} />
                      Live Demo
                    </a>
                  )}

                </div>

                <div className="mt-5 flex gap-2">

                  <button
                    type="button"
                    onClick={() => openEditForm(project)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProject(project.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>

                </div>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* STATUS MESSAGE */}
      {message && (
        <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </p>
      )}

    </div>
  )
}

export default StudentProjects

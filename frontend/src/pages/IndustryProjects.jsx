
import { useState, useEffect } from 'react'
import {
  FolderKanban,
  Plus,
  Search,
  CalendarDays,
  Clock,
  Code2,
  Trash2,
  X,
  Users,
  Eye,
  CheckCircle,
  XCircle,
  MessageSquare,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import api from '../services/api'

const emptyForm = {
  title: '',
  category: '',
  duration: '',
  deadline: '',
  description: '',
  requirements: '',
  technologies: '',
  deliverables: '',
  difficulty: '',
}

export default function IndustryProjects() {
  const [projects, setProjects] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  // Participant management
  const [selectedProject, setSelectedProject] = useState(null)
  const [participants, setParticipants] = useState([])
  const [participantsLoading, setParticipantsLoading] = useState(false)
  const [participantsError, setParticipantsError] = useState('')
  const [updatingParticipationId, setUpdatingParticipationId] = useState(null)

  // Load industry projects
  const loadProjects = async () => {
    try {
      setLoading(true)

      const response = await api.get('/industry/projects')

      setProjects(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      console.error('Error loading projects:', error)

      setMessage(
        error.response?.data?.message ||
        'Unable to load projects. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  // Create project
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (
      !form.title.trim() ||
      !form.category.trim() ||
      !form.description.trim() ||
      !form.requirements.trim()
    ) {
      setMessage('Please complete the required project fields.')
      return
    }

    try {
      setSaving(true)
      setMessage('')

      const projectData = {
        title: form.title.trim(),
        category: form.category,
        duration: form.duration.trim(),
        deadline: form.deadline,
        description: form.description.trim(),
        requirements: form.requirements.trim(),
        technologies: form.technologies
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),
        deliverables: form.deliverables.trim(),
        difficulty: form.difficulty,
      }

      await api.post('/industry/projects', projectData)

      setForm(emptyForm)
      setShowForm(false)
      setMessage('Project published and saved successfully.')

      await loadProjects()
    } catch (error) {
      console.error('Error creating project:', error)

      setMessage(
        error.response?.data?.message ||
        'Unable to publish project. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete project
  const deleteProject = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project?'
    )

    if (!confirmed) return

    try {
      setDeletingId(id)
      setMessage('')

      await api.delete(`/industry/projects/${id}`)

      setProjects(current =>
        current.filter(project => project.id !== id)
      )

      if (selectedProject?.id === id) {
        closeParticipants()
      }

      setMessage('Project deleted successfully.')
    } catch (error) {
      console.error('Error deleting project:', error)

      setMessage(
        error.response?.data?.message ||
        'Unable to delete project. Please try again.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  // Load participants for a selected project
  const openParticipants = async (project) => {
    setSelectedProject(project)
    setParticipants([])
    setParticipantsError('')

    try {
      setParticipantsLoading(true)

      const response = await api.get(
        `/industry/projects/${project.id}/participants`
      )

      // Backend returns { project, participants: [...] }
      setParticipants(
        Array.isArray(response.data?.participants)
          ? response.data.participants
          : []
      )
    } catch (error) {
      console.error('Error loading project participants:', error)

      setParticipantsError(
        error.response?.data?.message ||
        'Unable to load participants. Please try again.'
      )
    } finally {
      setParticipantsLoading(false)
    }
  }

  const closeParticipants = () => {
    setSelectedProject(null)
    setParticipants([])
    setParticipantsError('')
    setUpdatingParticipationId(null)
  }

  // Accept or reject participation
  const updateParticipationStatus = async (
    participation,
    newStatus
  ) => {
    if (!selectedProject) return

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this student's participation?`
    )

    if (!confirmed) return

    try {
      setUpdatingParticipationId(participation.id)
      setParticipantsError('')

      await api.patch(
        `/industry/projects/${selectedProject.id}/participants/${participation.id}/status`,
        {
          status: newStatus,
        }
      )

      setParticipants(current =>
        current.map(item =>
          item.id === participation.id
            ? { ...item, status: newStatus }
            : item
        )
      )

      // Refresh project participation counts
      await loadProjects()
    } catch (error) {
      console.error('Error updating participation:', error)

      setParticipantsError(
        error.response?.data?.message ||
        'Unable to update participation status. Please try again.'
      )
    } finally {
      setUpdatingParticipationId(null)
    }
  }

  // Formatting helpers
  const formatDate = (date) => {
    if (!date) return ''

    const parsed = new Date(date)

    if (Number.isNaN(parsed.getTime())) return ''

    return parsed.toLocaleDateString()
  }

  const getTechnologies = (technologies) => {
    if (!technologies) return []

    if (Array.isArray(technologies)) return technologies

    return technologies
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
  }

  const getStudentName = (student) => {
    if (!student) return 'Student'

    return student.fullName || 'Student'
  }

  // Only show fields returned by the backend's consent-filtered profile.
  const getProfessionalDetails = (student) => {
    if (!student || typeof student !== 'object') return []

    const allowedFields = [
      ['university', 'University'],
      ['department', 'Department'],
      ['degree', 'Degree'],
      ['currentYear', 'Current Academic Year'],
      ['primaryInterests', 'Primary Interests'],
      ['careerGoal', 'Career Goal'],
      ['preferredWorkType', 'Preferred Work Type'],
      ['technicalSkills', 'Technical Skills'],
    ]

    const details = allowedFields
      .filter(([key]) =>
        student[key] !== undefined &&
        student[key] !== null &&
        student[key] !== ''
      )
      .map(([key, label]) => ({
        label,
        value: student[key],
      }))

    if (Array.isArray(student.skills) && student.skills.length > 0) {
      const skillsText = student.skills
        .map(skill => {
          if (typeof skill === 'string') return skill

          const name = skill.name || ''
          const level = skill.level ? ` (${skill.level})` : ''

          return `${name}${level}`
        })
        .filter(Boolean)
        .join(', ')

      if (skillsText) {
        details.push({
          label: 'Skills',
          value: skillsText,
        })
      }
    }

    return details
  }

  const filteredProjects = projects.filter(project =>
    `${project.title} ${project.category}`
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
            Real-World Projects
          </h1>

          <p className="mt-2 text-gray-500">
            Publish practical projects that help students gain industry experience.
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
          Create Project
        </button>
      </div>

      {/* Notification */}
      {message && (
        <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
          {message}
        </div>
      )}

      {/* Create Project Form */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Publish a Project
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Describe the project and what students are expected to deliver.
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
                  Project Title *
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter project title"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Project Category *
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={`${inputClass} bg-white`}
                >
                  <option value="">Select category</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Mobile App Development">Mobile App Development</option>
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Cloud Computing">Cloud Computing</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Project Duration
                </label>

                <input
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="e.g. 6 weeks"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Submission Deadline
                </label>

                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Difficulty Level
                </label>

                <select
                  name="difficulty"
                  value={form.difficulty}
                  onChange={handleChange}
                  className={`${inputClass} bg-white`}
                >
                  <option value="">Select difficulty</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Project Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Explain the project idea, objectives, and expected outcome..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Student Requirements *
              </label>

              <textarea
                name="requirements"
                value={form.requirements}
                onChange={handleChange}
                rows={3}
                placeholder="Describe the knowledge and skills students should have..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Required Technologies
              </label>

              <input
                name="technologies"
                value={form.technologies}
                onChange={handleChange}
                placeholder="React, Node.js, MySQL (separate with commas)"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Expected Deliverables
              </label>

              <textarea
                name="deliverables"
                value={form.deliverables}
                onChange={handleChange}
                rows={3}
                placeholder="What should students submit at the end?"
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Publishing...' : 'Publish Project'}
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

      {/* Published Projects */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Published Projects
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your organization's project opportunities.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 sm:w-72">
            <Search size={18} className="text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Loading projects...
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">

            <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
              <FolderKanban size={30} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {projects.length === 0
                ? 'No projects published yet'
                : 'No matching projects'}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
              {projects.length === 0
                ? 'Publish your first real-world project opportunity for students.'
                : 'Try searching with another project title or category.'}
            </p>

          </div>
        ) : (
          <div className="mt-6 grid gap-5 lg:grid-cols-2">

            {filteredProjects.map(project => (
              <div
                key={project.id}
                className="rounded-xl border border-gray-200 p-5"
              >

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {project.title}
                    </h3>

                    <p className="mt-1 text-sm text-indigo-600">
                      {project.category}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteProject(project.id)}
                    disabled={deletingId === project.id}
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    title="Delete project"
                  >
                    {deletingId === project.id
                      ? '...'
                      : <Trash2 size={18} />}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">

                  {project.duration && (
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {project.duration}
                    </span>
                  )}

                  {project.deadline && (
                    <span className="flex items-center gap-1">
                      <CalendarDays size={14} />
                      {formatDate(project.deadline)}
                    </span>
                  )}

                  {project.difficulty && (
                    <span className="rounded-lg bg-gray-100 px-2 py-1">
                      {project.difficulty}
                    </span>
                  )}

                </div>

                <p className="mt-4 text-sm leading-6 text-gray-600">
                  {project.description}
                </p>

                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase text-gray-400">
                    Student Requirements
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {project.requirements}
                  </p>
                </div>

                {getTechnologies(project.technologies).length > 0 && (
                  <div className="mt-4">

                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-gray-400">
                      <Code2 size={14} />
                      Technologies
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {getTechnologies(project.technologies).map(item => (
                        <span
                          key={item}
                          className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs text-indigo-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                  </div>
                )}

                {project.deliverables && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Expected Deliverables
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      {project.deliverables}
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">

                  <p className="flex items-center gap-2 text-xs text-gray-500">
                    <Users size={15} />
                    Student participation: {project._count?.participations ?? 0}
                  </p>

                  <button
                    onClick={() => openParticipants(project)}
                    className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Eye size={16} />
                    View Participants
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}
      </div>

      <p className="text-xs text-gray-400">
        Projects are saved in your organization's database and remain available after refreshing the page.
      </p>

      {/* PARTICIPANTS MODAL */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">

          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-gray-100 p-5 sm:p-6">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  Project Participants
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {selectedProject.title}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Review student interest and manage participation requests.
                </p>
              </div>

              <button
                onClick={closeParticipants}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close participants"
              >
                <X size={21} />
              </button>

            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto p-5 sm:p-6">

              {participantsError && (
                <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {participantsError}
                </div>
              )}

              {participantsLoading ? (
                <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500">
                  <Loader2 size={20} className="animate-spin" />
                  Loading participants...
                </div>
              ) : participants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">

                  <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
                    <Users size={30} />
                  </div>

                  <h3 className="mt-4 font-semibold text-gray-900">
                    No participants yet
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Students who express interest in this project will appear here.
                  </p>

                </div>
              ) : (
                <div className="space-y-5">

                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">
                      Interested Students
                    </h3>

                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {participants.length} participant{participants.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {participants.map(participation => {
                    const student = participation.student || {}

                    // Backend only supplies professional profile data
                    // when isProfileVisibleToIndustry is true.
                    const profileVisible =
                      student.profileVisible === true

                    const details = profileVisible
                      ? getProfessionalDetails(student)
                      : []

                    const status = (
                      participation.status || 'INTERESTED'
                    ).toUpperCase()

                    const isUpdating =
                      updatingParticipationId === participation.id

                    return (
                      <div
                        key={participation.id}
                        className="rounded-xl border border-gray-200 p-5"
                      >

                        {/* Student Header */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                          <div>
                            <h4 className="font-semibold text-gray-900">
                              {profileVisible
                                ? getStudentName(student)
                                : 'Student'}
                            </h4>

                            <p className="mt-1 text-xs text-gray-500">
                              Applied on {formatDate(participation.appliedAt)}
                            </p>
                          </div>

                          <span
                            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              status === 'ACCEPTED'
                                ? 'bg-green-50 text-green-700'
                                : status === 'REJECTED'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {status === 'ACCEPTED' ? (
                              <CheckCircle size={14} />
                            ) : status === 'REJECTED' ? (
                              <XCircle size={14} />
                            ) : (
                              <Clock size={14} />
                            )}

                            {status}
                          </span>

                        </div>

                        {/* Student Message */}
                        <div className="mt-4 rounded-lg bg-gray-50 p-4">

                          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-gray-500">
                            <MessageSquare size={14} />
                            Student's Message
                          </p>

                          <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                            {participation.message?.trim()
                              ? participation.message
                              : 'No message was submitted.'}
                          </p>

                        </div>

                        {/* Professional Profile */}
                        {profileVisible ? (
                          <div className="mt-4 rounded-lg border border-green-100 bg-green-50/50 p-4">

                            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-green-800">
                              <ShieldCheck size={16} />
                              Professional Profile Visible
                            </p>

                            {details.length > 0 ? (
                              <div className="grid gap-3 sm:grid-cols-2">

                                {details.map(detail => (
                                  <div key={detail.label}>

                                    <p className="text-xs font-semibold uppercase text-gray-400">
                                      {detail.label}
                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                                      {typeof detail.value === 'string'
                                        ? detail.value
                                        : JSON.stringify(detail.value)}
                                    </p>

                                  </div>
                                ))}

                              </div>
                            ) : (
                              <p className="text-sm text-gray-600">
                                The student has enabled visibility, but no additional professional details are available.
                              </p>
                            )}

                          </div>
                        ) : (
                          <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-100 bg-amber-50 p-4">

                            <ShieldCheck
                              size={18}
                              className="mt-0.5 shrink-0 text-amber-700"
                            />

                            <div>
                              <p className="text-sm font-semibold text-amber-800">
                                Student profile is private
                              </p>

                              <p className="mt-1 text-xs leading-5 text-amber-700">
                                This student has not enabled Industry Profile Visibility. Their professional profile details are hidden.
                              </p>
                            </div>

                          </div>
                        )}

                        {/* Accept / Reject */}
                        {status === 'INTERESTED' && (
                          <div className="mt-5 flex flex-wrap justify-end gap-3">

                            <button
                              onClick={() =>
                                updateParticipationStatus(
                                  participation,
                                  'REJECTED'
                                )
                              }
                              disabled={isUpdating}
                              className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isUpdating ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <XCircle size={16} />
                              )}

                              Reject
                            </button>

                            <button
                              onClick={() =>
                                updateParticipationStatus(
                                  participation,
                                  'ACCEPTED'
                                )
                              }
                              disabled={isUpdating}
                              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isUpdating ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <CheckCircle size={16} />
                              )}

                              Accept
                            </button>

                          </div>
                        )}

                      </div>
                    )
                  })}

                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-gray-100 p-4">
              <button
                onClick={closeParticipants}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

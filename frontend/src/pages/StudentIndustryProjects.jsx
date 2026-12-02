
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FolderKanban,
  LoaderCircle,
  MessageSquare,
  Send,
  X,
  XCircle,
} from 'lucide-react'
import api from '../services/api'

function formatDate(value) {
  if (!value) return 'Not specified'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not specified'
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    fallback
  )
}

function StudentIndustryProjects() {
  const [projects, setProjects] = useState([])
  const [participation, setParticipation] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [activeTab, setActiveTab] = useState('available')
  const [selectedProject, setSelectedProject] = useState(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setPageError('')

    try {
      const [projectsResponse, participationResponse] = await Promise.all([
        api.get('/student/industry-projects'),
        api.get('/student/industry-projects/my-participation'),
      ])

      const projectData = projectsResponse.data
      const participationData = participationResponse.data

      setProjects(
        Array.isArray(projectData)
          ? projectData
          : projectData?.projects || []
      )

      setParticipation(
        Array.isArray(participationData)
          ? participationData
          : participationData?.participations || []
      )
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          'Unable to load industry projects. Please try again.'
        )
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const participationByProject = useMemo(() => {
    const map = new Map()

    participation.forEach((item) => {
      const projectId = item.projectId ?? item.project?.id

      if (projectId != null) {
        map.set(Number(projectId), item)
      }
    })

    projects.forEach((project) => {
      const ownRecord = project.participations?.[0]

      if (ownRecord && !map.has(Number(project.id))) {
        map.set(Number(project.id), ownRecord)
      }
    })

    return map
  }, [participation, projects])

  const availableProjects = projects.filter(
    (project) => !participationByProject.has(Number(project.id))
  )

  const myProjects = projects.filter((project) =>
    participationByProject.has(Number(project.id))
  )

  const displayedProjects =
    activeTab === 'available' ? availableProjects : myProjects

  const openInterestForm = (project) => {
    setSelectedProject(project)
    setMessage('')
    setActionError('')
    setSuccessMessage('')
  }

  const submitInterest = async (event) => {
    event.preventDefault()

    if (!selectedProject) return

    setSubmitting(true)
    setActionError('')
    setSuccessMessage('')

    try {
      await api.post(
        `/student/industry-projects/${selectedProject.id}/interest`,
        { message: message.trim() || undefined }
      )

      setSuccessMessage(
        'Your interest has been submitted successfully.'
      )

      setSelectedProject(null)
      setMessage('')

      await loadData()
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          'Could not submit your interest. Please try again.'
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

  const renderProjectCard = (project) => {
    const company =
      project.companyName ||
      project.industry?.companyName ||
      'Industry partner'

    const status =
      participationByProject.get(Number(project.id))?.status

    const normalizedStatus = String(status || '').toUpperCase()

    const statusBadgeClass =
      normalizedStatus === 'REJECTED'
        ? 'bg-red-50 text-red-700'
        : normalizedStatus === 'ACCEPTED'
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-amber-50 text-amber-700'

    const StatusIcon =
      normalizedStatus === 'REJECTED'
        ? XCircle
        : normalizedStatus === 'ACCEPTED'
          ? CheckCircle2
          : Clock3

    return (
      <article
        key={project.id}
        className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <FolderKanban size={22} />
          </div>

          {status ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass}`}
            >
              <StatusIcon size={14} />
              {normalizedStatus.replaceAll('_', ' ')}
            </span>
          ) : (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {project.category || 'Industry project'}
            </span>
          )}
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-900">
          {project.title || 'Untitled project'}
        </h2>

        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <Building2 size={16} />
          <span>{company}</span>
          {project.industryType && (
            <span>· {project.industryType}</span>
          )}
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
          {project.description || 'No project description provided.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Clock3 size={16} className="shrink-0 text-slate-400" />
            <span>{project.duration || 'Duration not specified'}</span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-slate-400" />
            <span>Deadline: {formatDate(project.deadline)}</span>
          </div>
        </div>

        {project.difficulty && (
          <p className="mt-3 text-sm text-slate-600">
            <span className="font-semibold text-slate-700">
              Difficulty:
            </span>{' '}
            {project.difficulty}
          </p>
        )}

        {project.requirements && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Requirements
            </h3>

            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
              {project.requirements}
            </p>
          </div>
        )}

        {project.technologies && (
          <div className="mt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Technologies
            </h3>

            <p className="mt-1 whitespace-pre-line text-sm text-slate-600">
              {project.technologies}
            </p>
          </div>
        )}

        {project.deliverables && (
          <div className="mt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Expected deliverables
            </h3>

            <p className="mt-1 whitespace-pre-line text-sm text-slate-600">
              {project.deliverables}
            </p>
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {project.website || project.industry?.website ? (
            <a
              href={project.website || project.industry?.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
            >
              Company website <ExternalLink size={14} />
            </a>
          ) : (
            <span className="text-xs text-slate-400"> </span>
          )}

          {status ? (
            <span className="text-sm font-semibold text-emerald-700">
              Interest submitted
            </span>
          ) : (
            <button
              type="button"
              onClick={() => openInterestForm(project)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Send size={15} />
              Express interest
            </button>
          )}
        </div>
      </article>
    )
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-700">
            <BriefcaseBusiness size={17} />
            Industry opportunities
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Industry Projects
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Explore projects published by approved industry partners and express
            your interest in opportunities that match your skills.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <span className="font-semibold text-slate-900">
            {projects.length}
          </span>{' '}
          published {projects.length === 1 ? 'project' : 'projects'}
        </div>
      </div>

      {successMessage && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            className="ml-auto text-emerald-700"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('available')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'available'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Available projects ({availableProjects.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mine')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'mine'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My participation ({myProjects.length})
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-slate-500">
          <LoaderCircle className="animate-spin" size={22} />
          Loading industry projects...
        </div>
      ) : pageError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p>{pageError}</p>

          <button
            type="button"
            onClick={loadData}
            className="mt-3 rounded-lg bg-white px-4 py-2 font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      ) : displayedProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            {activeTab === 'available' ? (
              <BriefcaseBusiness size={26} />
            ) : (
              <CheckCircle2 size={26} />
            )}
          </div>

          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            {activeTab === 'available'
              ? 'No industry projects available'
              : 'You have not expressed interest in any projects yet'}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {activeTab === 'available'
              ? 'When approved industry partners publish projects, they will appear here.'
              : 'Projects you express interest in will appear in this section.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {displayedProjects.map(renderProjectCard)}
        </div>
      )}

      {selectedProject && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Industry project
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Express your interest
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedProject.title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitInterest} className="mt-5">
              <label
                htmlFor="interest-message"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Message to the industry partner (optional)
              </label>

              <div className="relative">
                <MessageSquare
                  size={17}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <textarea
                  id="interest-message"
                  rows={5}
                  maxLength={1500}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Briefly introduce yourself and explain why this project interests you..."
                  className="w-full resize-y rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {actionError && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {actionError}
                </p>
              )}

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <LoaderCircle className="animate-spin" size={16} />
                  ) : (
                    <Send size={15} />
                  )}

                  {submitting ? 'Submitting...' : 'Submit interest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentIndustryProjects

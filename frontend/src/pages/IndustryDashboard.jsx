
import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  FolderKanban,
  Users,
  Building2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function IndustryDashboard() {
  const [stats, setStats] = useState({
    internships: 0,
    projects: 0,
    students: 0,
    companyName: '',
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const modules = [
    {
      title: 'Industry Profile',
      description: 'Manage your company information and industry requirements.',
      icon: Building2,
      path: '/industry/profile',
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Internship Opportunities',
      description: 'Create and manage internship opportunities.',
      icon: BriefcaseBusiness,
      path: '/industry/internships',
      color: 'bg-green-50 text-green-600',
    },
    {
      title: 'Real-World Projects',
      description: 'Share industry projects for students to work on.',
      icon: FolderKanban,
      path: '/industry/projects',
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Student Matching',
      description: 'Discover students with relevant skills and career interests.',
      icon: Users,
      path: '/industry/students',
      color: 'bg-orange-50 text-orange-600',
    },
  ]

  const getList = (data) => {
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.internships)) return data.internships
    if (Array.isArray(data?.projects)) return data.projects
    if (Array.isArray(data?.students)) return data.students
    return []
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      const [profileResult, internshipResult, projectResult, studentResult] =
        await Promise.allSettled([
          api.get('/industry/profile'),
          api.get('/industry/internships'),
          api.get('/industry/projects'),
          api.get('/industry/students'),
        ])

      const nextStats = {
        internships: 0,
        projects: 0,
        students: 0,
        companyName: '',
      }

      const failures = []

      if (profileResult.status === 'fulfilled') {
        const profile = profileResult.value.data
        nextStats.companyName =
          profile?.companyName || profile?.industry?.companyName || ''
      } else {
        failures.push('company profile')
      }

      if (internshipResult.status === 'fulfilled') {
        nextStats.internships = getList(
          internshipResult.value.data
        ).length
      } else {
        failures.push('internships')
      }

      if (projectResult.status === 'fulfilled') {
        nextStats.projects = getList(
          projectResult.value.data
        ).length
      } else {
        failures.push('projects')
      }

      if (studentResult.status === 'fulfilled') {
        nextStats.students = getList(
          studentResult.value.data
        ).length
      } else {
        failures.push('student profiles')
      }

      setStats(nextStats)

      if (failures.length > 0) {
        setError(
          `Some dashboard information could not be loaded: ${failures.join(', ')}.`
        )
      }
    } catch (err) {
      console.error('Industry dashboard error:', err)
      setError('Unable to load dashboard information.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const statCards = [
    {
      title: 'Published Internships',
      value: stats.internships,
      description: 'Internship opportunities in your workspace',
      icon: BriefcaseBusiness,
      color: 'text-green-600',
      background: 'bg-green-50',
    },
    {
      title: 'Published Projects',
      value: stats.projects,
      description: 'Real-world projects shared with students',
      icon: FolderKanban,
      color: 'text-purple-600',
      background: 'bg-purple-50',
    },
    {
      title: 'Eligible Students',
      value: stats.students,
      description: 'Students who authorized industry visibility',
      icon: Users,
      color: 'text-orange-600',
      background: 'bg-orange-50',
    },
  ]

  return (
    <div className="space-y-8">

      {/* DASHBOARD HEADER */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-700 p-8 text-white sm:p-10">
        <p className="text-sm font-medium text-indigo-200">
          INDUSTRY LIAISON PORTAL
        </p>

        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
          Industry Dashboard
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-indigo-100">
          Connect with emerging talent, share real-world opportunities,
          and communicate the skills your industry needs.
        </p>

        {stats.companyName && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm">
            <Building2 size={17} />
            {stats.companyName}
          </div>
        )}
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-900">
              Dashboard information partially unavailable
            </p>
            <p className="mt-1 text-sm text-amber-800">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* STATISTICS */}
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Industry Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Live statistics from your industry workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh Statistics
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-200 bg-white p-5"
              >
                <div className={`inline-flex rounded-xl p-3 ${card.background} ${card.color}`}>
                  <Icon size={23} />
                </div>

                <p className="mt-4 text-sm text-gray-500">
                  {card.title}
                </p>

                <h3 className="mt-1 text-3xl font-bold text-gray-900">
                  {loading ? '—' : card.value}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {card.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* INDUSTRY WORKSPACE */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Industry Workspace
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Access your industry management modules.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {modules.map((module) => {
            const Icon = module.icon

            return (
              <Link
                key={module.title}
                to={module.path}
                className="group rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div className={`rounded-xl p-3 ${module.color}`}>
                    <Icon size={24} />
                  </div>

                  <ArrowRight
                    size={20}
                    className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                  />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-gray-900">
                  {module.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {module.description}
                </p>
              </Link>
            )
          })}
        </div>
      </div>

      {/* ACTIVITY INFORMATION */}
      <div className="rounded-2xl border border-gray-200 bg-white p-8">
        <div className="flex items-center gap-3">
          <Building2 size={25} className="text-indigo-600" />

          <div>
            <h3 className="font-semibold text-gray-900">
              Industry Workspace Status
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Your current industry workspace information.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-medium uppercase text-gray-400">
              Company
            </p>

            <p className="mt-2 font-semibold text-gray-900">
              {loading
                ? 'Loading...'
                : stats.companyName || 'Profile not completed'}
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-medium uppercase text-gray-400">
              Workspace
            </p>

            <p className="mt-2 font-semibold text-green-700">
              {loading ? 'Checking...' : 'Connected to database'}
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-6 text-gray-500">
          Your internship, project and authorized student profile
          information is retrieved from your industry account.
        </p>
      </div>
    </div>
  )
}

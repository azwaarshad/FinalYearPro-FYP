
import { useEffect, useMemo, useState } from 'react'
import {
  ChartNoAxesCombined,
  Search,
  ClipboardCheck,
  Target,
  TrendingUp,
  Activity,
  Loader2,
  AlertCircle,
  GraduationCap,
  CheckCircle,
  Clock,
} from 'lucide-react'

import api from '../services/api'

export default function MentorProgress() {
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/mentor/progress')
        setRecords(response.data)
      } catch (err) {
        console.error('MENTOR PROGRESS ERROR:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load student progress.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProgress()
  }, [])

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return records

    return records.filter(({ student }) => {
      return [
        student.fullName,
        student.email,
        student.university,
        student.department,
      ].some((value) =>
        (value || '').toLowerCase().includes(term)
      )
    })
  }, [records, search])

  const studentsMonitored = records.length

  const roadmapsCompleted = records.filter(
    (record) => record.progress.roadmapCompleted
  ).length

  const skillsDeveloped = records.reduce(
    (total, record) => total + record.progress.totalSkills,
    0
  )

  const averageProgress = studentsMonitored > 0
    ? Math.round(
        records.reduce(
          (total, record) =>
            total + record.progress.progressPercentage,
          0
        ) / studentsMonitored
      )
    : 0

  const summaryCards = [
    {
      title: 'Students Monitored',
      value: loading ? '—' : studentsMonitored,
      icon: Activity,
      color: 'bg-indigo-50 text-indigo-600',
      description: 'Students assigned to you',
    },
    {
      title: 'Roadmaps Completed',
      value: loading ? '—' : roadmapsCompleted,
      icon: ClipboardCheck,
      color: 'bg-green-50 text-green-600',
      description: 'Students with all milestones completed',
    },
    {
      title: 'Skills Developed',
      value: loading ? '—' : skillsDeveloped,
      icon: Target,
      color: 'bg-purple-50 text-purple-600',
      description: 'Total recorded student skills',
    },
    {
      title: 'Average Progress',
      value: loading ? '—' : `${averageProgress}%`,
      icon: TrendingUp,
      color: 'bg-orange-50 text-orange-600',
      description: 'Average current roadmap and task completion',
    },
  ]

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}
      <div>
        <p className="text-sm font-medium text-indigo-600">
          MENTOR WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Progress Monitoring
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor student development, learning progress, and career readiness.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

        {summaryCards.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center gap-3">

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    {item.value}
                  </h2>
                </div>

              </div>

              <p className="mt-4 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          )
        })}

      </div>

      {/* STUDENT PROGRESS RECORDS */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Student Progress Records
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review progress for students assigned to your account.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 sm:w-72">

            <Search size={18} className="text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student records..."
              className="w-full bg-transparent text-sm outline-none"
            />

          </div>

        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center text-gray-500">

            <Loader2
              size={30}
              className="animate-spin text-indigo-600"
            />

            <p className="mt-3 text-sm">
              Loading student progress...
            </p>

          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="mt-8 flex min-h-48 flex-col items-center justify-center rounded-xl bg-red-50 p-6 text-center">

            <AlertCircle size={30} className="text-red-500" />

            <h3 className="mt-3 font-semibold text-red-700">
              Unable to load progress
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {Array.isArray(error) ? error.join(', ') : error}
            </p>

          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredRecords.length === 0 && (
          <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">

            <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
              <ChartNoAxesCombined size={30} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {records.length === 0
                ? 'No progress records available'
                : 'No matching students found'}
            </h3>

            <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
              {records.length === 0
                ? 'Progress reports will appear when your assigned students begin updating their career roadmaps and tasks.'
                : 'Try searching with another student name, email or department.'}
            </p>

          </div>
        )}

        {/* PROGRESS RECORDS */}
        {!loading && !error && filteredRecords.length > 0 && (
          <div className="mt-8 space-y-5">

            {filteredRecords.map((record) => {
              const { student, progress } = record

              return (
                <div
                  key={record.assignmentId}
                  className="rounded-xl border border-gray-200 p-5 transition hover:border-indigo-200"
                >

                  {/* STUDENT INFORMATION */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-4">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <GraduationCap size={24} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {student.fullName}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {student.email}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {student.department || 'Department not provided'}
                          {student.university
                            ? ` • ${student.university}`
                            : ''}
                        </p>
                      </div>

                    </div>

                    <div className="text-left sm:text-right">

                      <p className="text-2xl font-bold text-indigo-600">
                        {progress.progressPercentage}%
                      </p>

                      <p className="text-xs text-gray-500">
                        Overall progress
                      </p>

                    </div>

                  </div>

                  {/* PROGRESS BAR */}
                  <div className="mt-6">

                    <div className="mb-2 flex justify-between text-xs text-gray-500">
                      <span>Career development progress</span>
                      <span>{progress.progressPercentage}%</span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                        style={{
                          width: `${progress.progressPercentage}%`,
                        }}
                      />
                    </div>

                  </div>

                  {/* PROGRESS STATISTICS */}
                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-4">

                    <div>
                      <p className="text-xs text-gray-400">
                        Milestones
                      </p>

                      <p className="mt-1 font-semibold text-gray-800">
                        {progress.completedMilestones} / {progress.totalMilestones}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Tasks Completed
                      </p>

                      <p className="mt-1 font-semibold text-gray-800">
                        {progress.completedTasks} / {progress.totalTasks}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Skills
                      </p>

                      <p className="mt-1 font-semibold text-gray-800">
                        {progress.totalSkills}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Learning Goals
                      </p>

                      <p className="mt-1 font-semibold text-gray-800">
                        {progress.totalLearningGoals}
                      </p>
                    </div>

                  </div>

                  {/* ROADMAP STATUS */}
                  <div className="mt-5 border-t border-gray-100 pt-4">

                    {progress.roadmapCompleted ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                        <CheckCircle size={15} />
                        All milestones completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700">
                        <Clock size={15} />
                        Roadmap in progress
                      </span>
                    )}

                  </div>

                </div>
              )
            })}

          </div>
        )}

      </div>
    </div>
  )
}

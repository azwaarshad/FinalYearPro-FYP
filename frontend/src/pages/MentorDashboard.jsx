
import {
  Users,
  ChartNoAxesCombined,
  MessageSquareText,
  UserRoundSearch,
  ArrowRight,
  ClipboardCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const mentorSections = [
  {
    title: 'Assigned Students',
    description: 'View and review the students assigned to your mentorship.',
    icon: Users,
    path: '/mentor/students',
  },
  {
    title: 'Progress Monitoring',
    description: 'Monitor student milestones, tasks, and development progress.',
    icon: ChartNoAxesCombined,
    path: '/mentor/progress',
  },
  {
    title: 'Feedback & Guidance',
    description: 'Provide feedback and guidance to your assigned students.',
    icon: MessageSquareText,
    path: '/mentor/feedback',
  },
]

function MentorDashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section>
        <p className="text-sm font-semibold text-indigo-600">
          MENTOR DASHBOARD
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Welcome to your Mentor Workspace
        </h1>
        <p className="mt-2 text-slate-500">
          Support student development, monitor progress, and help students
          prepare for their professional careers.
        </p>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-medium text-indigo-100">
              Student mentorship
            </p>
            <h2 className="text-2xl font-bold">
              Help students turn their goals into progress
            </h2>
            <p className="mt-2 text-sm leading-6 text-indigo-100">
              Review assigned student profiles, identify development needs,
              and provide meaningful career guidance.
            </p>
          </div>

          <Link
            to="/mentor/students"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
          >
            View Assigned Students
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Mentor Tools
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Access your student management and mentoring tools.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {mentorSections.map((section) => {
            const Icon = section.icon

            return (
              <Link
                key={section.title}
                to={section.path}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <Icon size={23} />
                </div>

                <h3 className="font-semibold text-slate-900">
                  {section.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {section.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-indigo-700">
                  Open section
                  <ArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <UserRoundSearch size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Assigned Students
              </h2>
              <p className="text-sm text-slate-500">
                Students assigned to your mentor account will appear here.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-sm font-medium text-slate-600">
              No assigned students available
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Student assignments will be displayed when configured by the
              system administrator.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Mentoring Activity
              </h2>
              <p className="text-sm text-slate-500">
                Feedback and student progress activity.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-sm font-medium text-slate-600">
              No mentoring activity yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Your mentoring activity will appear here as you work with
              assigned students.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default MentorDashboard

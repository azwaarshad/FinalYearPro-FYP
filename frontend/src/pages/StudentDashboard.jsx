
import {
  Target,
  Map,
  FolderKanban,
  BriefcaseBusiness,
  ArrowRight,
  Sparkles,
  ClipboardCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const sections = [
  {
    title: 'Career Roadmap',
    description: 'View your personalized career path and learning milestones.',
    icon: Map,
    path: '/student/roadmap',
  },
  {
    title: 'Skill Development',
    description: 'Manage your current skills and identify skills to improve.',
    icon: Target,
    path: '/student/skills',
  },
  {
    title: 'My Projects',
    description: 'Add projects and demonstrate your practical experience.',
    icon: FolderKanban,
    path: '/student/projects',
  },
  {
    title: 'Internship Opportunities',
    description: 'Explore opportunities that match your career interests.',
    icon: BriefcaseBusiness,
    path: '/student/internships',
  },
]

function StudentDashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section>
        <p className="text-sm font-semibold text-blue-600">
          STUDENT DASHBOARD
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Welcome to your career workspace
        </h1>
        <p className="mt-2 text-slate-500">
          Organize your learning, track your progress, and prepare for your
          professional journey.
        </p>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2 text-blue-100">
              <Sparkles size={18} />
              <span className="text-sm font-medium">Your career journey</span>
            </div>
            <h2 className="text-2xl font-bold">
              Start building your professional roadmap
            </h2>
            <p className="mt-2 text-sm leading-6 text-blue-100">
              Complete your profile and add your skills, interests, and career
              goals to receive relevant recommendations.
            </p>
          </div>

          <Link
            to="/student/profile"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            Complete Profile <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Your Workspace
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Access the main tools for managing your career development.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {sections.map((section) => {
            const Icon = section.icon

            return (
              <Link
                key={section.title}
                to={section.path}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={23} />
                </div>

                <h3 className="font-semibold text-slate-900">
                  {section.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {section.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-700">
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
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Your Tasks</h2>
              <p className="text-sm text-slate-500">
                Tasks will appear here once your roadmap is created.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-sm font-medium text-slate-600">
              No tasks added yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Your learning tasks will be organized here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Target size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Career Readiness</h2>
              <p className="text-sm text-slate-500">
                Your readiness assessment will be based on your actual profile.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-sm font-medium text-slate-600">
              Assessment not available yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Complete your profile to begin your assessment.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default StudentDashboard

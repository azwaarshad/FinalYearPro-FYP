
import { Link } from 'react-router-dom'
import {
  UserRound,
  Mail,
  ShieldCheck,
  Settings,
  FileText,
  ChevronRight,
} from 'lucide-react'

export default function StudentSettings() {
  let user = {}

  try {
    user = JSON.parse(sessionStorage.getItem('user') || '{}')
  } catch (error) {
    console.error('Unable to read student account:', error)
  }

  const fullName = user.fullName || 'Student'
  const email = user.email || 'Not available'
  const role = user.role || 'STUDENT'

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold tracking-wider text-blue-600">
          STUDENT WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Settings
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your account information and access your profile settings.
        </p>
      </div>

      {/* ACCOUNT INFORMATION */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Account Information
            </h2>
            <p className="text-sm text-slate-500">
              Your registered account details.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
            {initials || <UserRound size={28} />}
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {fullName}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Student Account
            </p>
          </div>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <UserRound size={17} />
              Full Name
            </div>
            <p className="mt-2 font-semibold text-slate-800">
              {fullName}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Mail size={17} />
              Email Address
            </div>
            <p className="mt-2 break-all font-semibold text-slate-800">
              {email}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <ShieldCheck size={17} />
              Account Role
            </div>
            <p className="mt-2 font-semibold text-blue-700">
              {role}
            </p>
          </div>
        </div>
      </section>

      {/* PROFILE SETTINGS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Settings size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Profile Management
            </h2>
            <p className="text-sm text-slate-500">
              Update your student profile and professional information.
            </p>
          </div>
        </div>

        <Link
          to="/student/profile"
          className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/50"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
              <FileText size={20} />
            </div>

            <div>
              <p className="font-semibold text-slate-800">
                Edit Student Profile
              </p>
              <p className="mt-1 text-xs text-slate-500">
                View and update your student profile information.
              </p>
            </div>
          </div>

          <ChevronRight size={20} className="shrink-0 text-slate-400" />
        </Link>
      </section>

      {/* SECURITY INFORMATION */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Account Security
            </h2>
            <p className="text-sm text-slate-500">
              Information about your account protection.
            </p>
          </div>
        </div>

        <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          Your account is protected by the FinalYearPro authentication
          system. Your password is not displayed on this page.
          To end your current session, use the Logout option in your
          account menu.
        </p>
      </section>
    </div>
  )
}

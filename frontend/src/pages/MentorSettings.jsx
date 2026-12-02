
import { useState } from 'react'
import {
  Settings,
  UserRound,
  Bell,
  Lock,
  Save,
} from 'lucide-react'

export default function MentorSettings() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [notifications, setNotifications] = useState(true)
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('Settings validated. Saving will be enabled after backend integration.')
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-indigo-600">
          MENTOR WORKSPACE
        </p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Settings
        </h1>
        <p className="mt-2 text-gray-500">
          Manage your mentor account preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <UserRound size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Account</h2>
              <p className="text-sm text-gray-500">Profile information</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Update your mentor profile and contact information.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <Bell size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Notifications</h2>
              <p className="text-sm text-gray-500">Activity preferences</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Choose whether you want to receive platform notifications.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Lock size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Security</h2>
              <p className="text-sm text-gray-500">Account protection</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Password management and security options will be added with authentication.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Settings size={22} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Profile Preferences
            </h2>
            <p className="text-sm text-gray-500">
              Enter your account details.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4">
            <div>
              <p className="text-sm font-medium text-gray-800">
                Email Notifications
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Receive updates about mentoring activities.
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="h-5 w-5 accent-indigo-600"
            />
          </div>

          {message && (
            <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Save size={17} />
            Save Preferences
          </button>
        </form>
      </div>
    </div>
  )
}


import { useEffect, useState } from 'react'
import {
  Building2,
  Bell,
  Lock,
  Save,
  UserRound,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import api from '../services/api'

export default function IndustrySettings() {
  const [form, setForm] = useState({
    contactName: '',
    email: '',
    phone: '',
    companyName: '',
    industryType: '',
    description: '',
  })

  const [notifications, setNotifications] = useState({
    internshipApplications: true,
    projectSubmissions: true,
    studentMatching: true,
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/industry/profile')
      const profile = response.data?.industry || response.data

      setForm({
        contactName: profile?.user?.fullName || profile?.contactName || '',
        email: profile?.user?.email || profile?.email || '',
        phone: profile?.contactPhone || '',
        companyName: profile?.companyName || '',
        industryType: profile?.industryType || '',
        description: profile?.description || '',
      })

      setNotifications({
        internshipApplications:
          profile?.notifyInternshipApplications ?? true,
        projectSubmissions:
          profile?.notifyProjectSubmissions ?? true,
        studentMatching:
          profile?.notifyStudentMatching ?? true,
      })
    } catch (err) {
      console.error('Industry settings loading error:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load organization settings.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }))
  }

  const handleNotificationChange = (e) => {
    setNotifications((previous) => ({
      ...previous,
      [e.target.name]: e.target.checked,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.companyName.trim()) {
      setMessage('')
      setError('Please enter your company name.')
      return
    }

    if (!form.industryType.trim()) {
      setMessage('')
      setError('Please select your industry sector.')
      return
    }

    if (!form.description.trim()) {
      setMessage('')
      setError('Please enter your company description.')
      return
    }

    try {
      setSaving(true)
      setMessage('')
      setError('')

      await api.patch('/industry/profile', {
        companyName: form.companyName.trim(),
        industryType: form.industryType.trim(),
        description: form.description.trim(),
        contactPhone: form.phone.trim(),
        notifyInternshipApplications:
          notifications.internshipApplications,
        notifyProjectSubmissions:
          notifications.projectSubmissions,
        notifyStudentMatching:
          notifications.studentMatching,
      })

      setMessage('Your industry settings have been saved successfully.')
    } catch (err) {
      console.error('Industry settings save error:', err)
      setError(
        err.response?.data?.message ||
        'Unable to save settings. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50 disabled:text-gray-500'

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <p className="text-sm font-medium text-indigo-600">
          INDUSTRY WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Settings
        </h1>

        <p className="mt-2 text-gray-500">
          Manage your industry account and platform preferences.
        </p>
      </div>

      {/* SETTINGS CATEGORIES */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="w-fit rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Building2 size={22} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            Organization
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Manage your company information and contact details.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="w-fit rounded-xl bg-green-50 p-3 text-green-600">
            <Bell size={22} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            Notifications
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Configure and save your notification preferences.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="w-fit rounded-xl bg-purple-50 p-3 text-purple-600">
            <Lock size={22} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            Security
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Your account authentication is managed by the platform.
          </p>
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
          <RefreshCw size={18} className="animate-spin text-indigo-600" />
          Loading organization settings...
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle size={19} className="mt-0.5 text-red-600" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {!loading && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ORGANIZATION INFORMATION */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Building2 size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Organization Information
                </h2>

                <p className="text-sm text-gray-500">
                  Update your company profile and business information.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Contact Person
                </label>

                <input
                  value={form.contactName}
                  disabled
                  placeholder="Managed by account"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Company Name *
                </label>

                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Official Email
                </label>

                <input
                  type="email"
                  value={form.email}
                  disabled
                  placeholder="Not available"
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-400">
                  Managed by your registered account.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Contact Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Industry Sector *
                </label>

                <select
                  name="industryType"
                  value={form.industryType}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select industry sector</option>
                  <option value="Information Technology">
                    Information Technology
                  </option>
                  <option value="Software Development">
                    Software Development
                  </option>
                  <option value="Finance and Banking">
                    Finance and Banking
                  </option>
                  <option value="Education">
                    Education
                  </option>
                  <option value="Healthcare">
                    Healthcare
                  </option>
                  <option value="Telecommunications">
                    Telecommunications
                  </option>
                  <option value="Engineering">
                    Engineering
                  </option>
                  <option value="Manufacturing">
                    Manufacturing
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Company Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your company, services and areas of expertise..."
                  rows={4}
                  required
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* NOTIFICATION PREFERENCES */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Bell size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Notification Preferences
                </h2>

                <p className="text-sm text-gray-500">
                  Choose your preferred notification categories.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  name: 'internshipApplications',
                  label: 'Internship Applications',
                  description:
                    'Receive updates when students apply for internships.',
                },
                {
                  name: 'projectSubmissions',
                  label: 'Project Submissions',
                  description:
                    'Receive updates about student project submissions.',
                },
                {
                  name: 'studentMatching',
                  label: 'Student Matching',
                  description:
                    'Receive updates about relevant student matches.',
                },
              ].map((item) => (
                <label
                  key={item.name}
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {item.label}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.description}
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    name={item.name}
                    checked={notifications[item.name]}
                    onChange={handleNotificationChange}
                    className="h-5 w-5 accent-indigo-600"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* SECURITY INFORMATION */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Lock size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Account Security
                </h2>

                <p className="text-sm text-gray-500">
                  Your account is protected by the platform's authentication system.
                </p>
              </div>
            </div>

            <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
              Password management is handled separately by the account
              authentication system. No password information is displayed
              or stored on this settings page.
            </p>
          </div>

          {/* SAVE SETTINGS */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-400">
              Company information, contact number and notification preferences
              are saved to your database.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>

          {message && (
            <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {message}
            </p>
          )}
        </form>
      )}
    </div>
  )
}

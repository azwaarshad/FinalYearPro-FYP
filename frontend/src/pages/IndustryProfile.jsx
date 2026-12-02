
import { useState, useEffect } from 'react'
import {
  Building2,
  Globe,
  MapPin,
  BriefcaseBusiness,
  Code2,
  Save,
  Plus,
  X,
} from 'lucide-react'

import api from '../services/api'

export default function IndustryProfile() {
  const [form, setForm] = useState({
    companyName: '',
    email: '',
    website: '',
    sector: '',
    location: '',
    description: '',
    workType: '',
  })

  const [technologies, setTechnologies] = useState([])
  const [skills, setSkills] = useState([])
  const [technologyInput, setTechnologyInput] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
  const loadProfile = async () => {
    try {
      setLoading(true)

      const response = await api.get('/industry/profile')
      const profile = response.data

      setForm({
        companyName: profile.companyName || '',
        email: profile.user?.email || '',
        website: profile.website || '',
        sector: profile.industryType || '',
        location: '',
        description: profile.description || '',
        workType: '',
      })
    } catch (error) {
      console.error('Error loading industry profile:', error)
      setMessage(
        error.response?.data?.message ||
        'Unable to load industry profile.'
      )
    } finally {
      setLoading(false)
    }
  }

  loadProfile()
}, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const addItem = (value, setter, list, clearInput) => {
    const cleaned = value.trim()

    if (cleaned && !list.some(item => item.toLowerCase() === cleaned.toLowerCase())) {
      setter([...list, cleaned])
      clearInput('')
    }
  }

  const removeItem = (item, setter, list) => {
    setter(list.filter(value => value !== item))
  }

  
const handleSubmit = async (e) => {
  e.preventDefault()

  if (
    !form.companyName.trim() ||
    !form.sector ||
    !form.description.trim()
  ) {
    setMessage(
      'Please complete the company name, industry sector, and description.'
    )
    return
  }

  try {
    setSaving(true)
    setMessage('')

    await api.patch('/industry/profile', {
      companyName: form.companyName.trim(),
      industryType: form.sector,
      website: form.website.trim(),
      description: form.description.trim(),
    })

    setMessage('Industry profile saved successfully!')
  } catch (error) {
    console.error('Error saving industry profile:', error)

    setMessage(
      error.response?.data?.message ||
      'Unable to save industry profile. Please try again.'
    )
  } finally {
    setSaving(false)
  }
}


  const inputClass =
    'w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-indigo-600">
          INDUSTRY WORKSPACE
        </p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Industry Profile
        </h1>
        <p className="mt-2 text-gray-500">
          Provide your company information and industry requirements.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Building2 size={22} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Company Information
              </h2>
              <p className="text-sm text-gray-500">
                Basic details about your organization.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Company Name *
              </label>
              <input
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                placeholder="Enter company name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Company Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="company@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Website
              </label>
              <div className="relative">
                <Globe size={17} className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Location
              </label>
              <div className="relative">
                <MapPin size={17} className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Industry Sector *
              </label>
              <select
                name="sector"
                value={form.sector}
                onChange={handleChange}
                className={`${inputClass} bg-white`}
              >
                <option value="">Select industry sector</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Software Development">Software Development</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Telecommunications">Telecommunications</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Engineering">Engineering</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Work Type
              </label>
              <select
                name="workType"
                value={form.workType}
                onChange={handleChange}
                className={`${inputClass} bg-white`}
              >
                <option value="">Select work type</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Company Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe your company, services, and areas of expertise..."
              className={inputClass}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Code2 size={22} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Technologies & Skills
              </h2>
              <p className="text-sm text-gray-500">
                Identify the technologies and skills your organization uses or requires.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Technologies Used
              </label>
              <div className="flex gap-2">
                <input
                  value={technologyInput}
                  onChange={(e) => setTechnologyInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addItem(technologyInput, setTechnologies, technologies, setTechnologyInput)
                    }
                  }}
                  placeholder="Enter a technology"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => addItem(technologyInput, setTechnologies, technologies, setTechnologyInput)}
                  className="rounded-xl bg-indigo-600 px-4 text-white hover:bg-indigo-700"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {technologies.map(item => (
                  <span key={item} className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
                    {item}
                    <button type="button" onClick={() => removeItem(item, setTechnologies, technologies)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Required Skills
              </label>
              <div className="flex gap-2">
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addItem(skillInput, setSkills, skills, setSkillInput)
                    }
                  }}
                  placeholder="Enter a required skill"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => addItem(skillInput, setSkills, skills, setSkillInput)}
                  className="rounded-xl bg-indigo-600 px-4 text-white hover:bg-indigo-700"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map(item => (
                  <span key={item} className="flex items-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-sm text-purple-700">
                    {item}
                    <button type="button" onClick={() => removeItem(item, setSkills, skills)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-400">
            Your profile will be saved securely after backend integration.
          </p>

          <button
  type="submit"
  disabled={saving || loading}
  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
>
  <Save size={17} />
  {saving ? 'Saving...' : 'Save Industry Profile'}
</button>
        </div>

        {message && (
          <p className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
            {message}
          </p>
        )}
      </form>
    </div>
  )
}

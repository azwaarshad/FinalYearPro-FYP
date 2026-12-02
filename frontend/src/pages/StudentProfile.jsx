
import { useState, useEffect } from 'react'
import {
  User,
  GraduationCap,
  Target,
  Code,
  Save,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react'

const initialForm = {
  fullName: '',
  email: '',
  mobile: '',
  university: '',
  degree: '',
  currentYear: '',
  currentSemester: '',
  cgpa: '',
  primaryInterests: '',
  careerGoal: '',
  preferredWorkType: '',
  technicalSkills: '',
  skillsToLearn: '',
  projectExperience: '',
  isProfileVisibleToIndustry: false,
}

const API_URL = 'http://localhost:3000'

function StudentProfile() {
  const [form, setForm] = useState(initialForm)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem('accessToken')

        if (!token) {
          throw new Error('Please log in again to access your profile.')
        }

        const response = await fetch(`${API_URL}/student/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load your profile.')
        }

        const profile = data.studentProfile || {}

        setForm({
          fullName: data.fullName || '',
          email: data.email || '',
          mobile: profile.mobile || '',
          university: profile.university || '',
          degree: profile.degree || '',
          currentYear: profile.currentYear || '',
          currentSemester: profile.semester
            ? String(profile.semester)
            : '',
          cgpa: profile.cgpa != null ? String(profile.cgpa) : '',
          primaryInterests: profile.primaryInterests || '',
          careerGoal: profile.careerGoal || '',
          preferredWorkType: profile.preferredWorkType || '',
          technicalSkills: profile.technicalSkills || '',
          skillsToLearn: profile.skillsToLearn || '',
          projectExperience: profile.projectExperience || '',
          isProfileVisibleToIndustry:
            profile.isProfileVisibleToIndustry === true,
        })
      } catch (error) {
        setMessage(error.message || 'Unable to load your profile.')
        setMessageType('error')
      } finally {
        setLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setMessage('')
  }

  const handleVisibilityChange = (event) => {
    setForm((previous) => ({
      ...previous,
      isProfileVisibleToIndustry: event.target.checked,
    }))

    setMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (
      form.cgpa &&
      (Number(form.cgpa) < 0 || Number(form.cgpa) > 4)
    ) {
      setMessage('Please enter a valid CGPA between 0 and 4.')
      setMessageType('error')
      return
    }

    if (
      form.currentSemester &&
      (Number(form.currentSemester) < 1 ||
        Number(form.currentSemester) > 10)
    ) {
      setMessage('Please select a valid semester.')
      setMessageType('error')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      const token = sessionStorage.getItem('accessToken')

      if (!token) {
        throw new Error('Please log in again to save your profile.')
      }

      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim() || null,
        university: form.university.trim() || null,
        degree: form.degree || null,
        currentYear: form.currentYear || null,
        semester: form.currentSemester
          ? Number(form.currentSemester)
          : null,
        cgpa: form.cgpa ? Number(form.cgpa) : null,
        primaryInterests: form.primaryInterests.trim() || null,
        careerGoal: form.careerGoal.trim() || null,
        preferredWorkType: form.preferredWorkType || null,
        technicalSkills: form.technicalSkills.trim() || null,
        skillsToLearn: form.skillsToLearn.trim() || null,
        projectExperience: form.projectExperience.trim() || null,
        isProfileVisibleToIndustry: form.isProfileVisibleToIndustry,
      }

      const response = await fetch(`${API_URL}/student/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save your profile.')
      }

      const savedUser = JSON.parse(
        sessionStorage.getItem('user') || '{}'
      )

      sessionStorage.setItem(
        'user',
        JSON.stringify({
          ...savedUser,
          fullName: data.fullName,
          email: data.email,
        })
      )

      setForm((previous) => ({
        ...previous,
        isProfileVisibleToIndustry:
          data.studentProfile?.isProfileVisibleToIndustry ??
          previous.isProfileVisibleToIndustry,
      }))

      setMessage('Your profile has been saved successfully!')
      setMessageType('success')
    } catch (error) {
      setMessage(error.message || 'Something went wrong while saving.')
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass = 'text-sm font-semibold text-slate-700'

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div>
        <p className="text-sm font-semibold text-blue-600">
          STUDENT PROFILE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Build your student profile
        </h1>

        <p className="mt-2 text-slate-500">
          Add your academic background, skills, interests, and career goals.
          This information will help generate your career roadmap.
        </p>
      </div>

      {loadingProfile && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          Loading your saved profile...
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* PERSONAL INFORMATION */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <User size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Personal Information
              </h2>
              <p className="text-sm text-slate-500">
                Your basic contact details
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Full Name *
              <input
                className={inputClass}
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </label>

            <label className={labelClass}>
              Email Address *
              <input
                className={inputClass}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </label>

            <label className={labelClass}>
              Mobile Number
              <input
                className={inputClass}
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                placeholder="Enter your mobile number"
              />
            </label>
          </div>
        </section>

        {/* ACADEMIC INFORMATION */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
              <GraduationCap size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Academic Information
              </h2>
              <p className="text-sm text-slate-500">
                Your current educational details
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              University *
              <input
                className={inputClass}
                name="university"
                value={form.university}
                onChange={handleChange}
                placeholder="Enter your university"
                required
              />
            </label>

            <label className={labelClass}>
              Degree Program *
              <select
                className={inputClass}
                name="degree"
                value={form.degree}
                onChange={handleChange}
                required
              >
                <option value="">Select your degree</option>
                <option value="BS Computer Science">BS Computer Science</option>
                <option value="BS Software Engineering">BS Software Engineering</option>
                <option value="BS Artificial Intelligence">BS Artificial Intelligence</option>
                <option value="BS Data Science">BS Data Science</option>
                <option value="BS Information Technology">BS Information Technology</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className={labelClass}>
              Current Year *
              <select
                className={inputClass}
                name="currentYear"
                value={form.currentYear}
                onChange={handleChange}
                required
              >
                <option value="">Select current year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="5th Year">5th Year</option>
              </select>
            </label>

            <label className={labelClass}>
              Current Semester *
              <select
                className={inputClass}
                name="currentSemester"
                value={form.currentSemester}
                onChange={handleChange}
                required
              >
                <option value="">Select semester</option>
                {Array.from({ length: 10 }, (_, index) => (
                  <option key={index + 1} value={String(index + 1)}>
                    Semester {index + 1}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              CGPA (out of 4.0)
              <input
                className={inputClass}
                type="number"
                name="cgpa"
                value={form.cgpa}
                onChange={handleChange}
                placeholder="e.g. 3.25"
                min="0"
                max="4"
                step="0.01"
              />
            </label>
          </div>
        </section>

        {/* CAREER PREFERENCES */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Target size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Career Preferences
              </h2>
              <p className="text-sm text-slate-500">
                Tell us what kind of career you want to pursue
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Primary Interests *
              <textarea
                className={inputClass}
                rows="3"
                name="primaryInterests"
                value={form.primaryInterests}
                onChange={handleChange}
                placeholder="e.g. Web development, AI, cybersecurity"
                required
              />
            </label>

            <label className={labelClass}>
              Career Goal *
              <textarea
                className={inputClass}
                rows="3"
                name="careerGoal"
                value={form.careerGoal}
                onChange={handleChange}
                placeholder="Describe the career you want to pursue"
                required
              />
            </label>

            <label className={labelClass}>
              Preferred Work Type
              <select
                className={inputClass}
                name="preferredWorkType"
                value={form.preferredWorkType}
                onChange={handleChange}
              >
                <option value="">Select work preference</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Any">No preference</option>
              </select>
            </label>
          </div>
        </section>

        {/* SKILLS AND EXPERIENCE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Code size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Skills & Experience
              </h2>
              <p className="text-sm text-slate-500">
                Describe your current abilities and practical experience
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Technical Skills You Know
              <textarea
                className={inputClass}
                rows="3"
                name="technicalSkills"
                value={form.technicalSkills}
                onChange={handleChange}
                placeholder="List your current technical skills"
              />
            </label>

            <label className={labelClass}>
              Skills You Want to Learn
              <textarea
                className={inputClass}
                rows="3"
                name="skillsToLearn"
                value={form.skillsToLearn}
                onChange={handleChange}
                placeholder="List the skills you want to develop"
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Project Experience
              <textarea
                className={inputClass}
                rows="4"
                name="projectExperience"
                value={form.projectExperience}
                onChange={handleChange}
                placeholder="Describe projects you have completed or are currently working on"
              />
            </label>
          </div>
        </section>

        {/* INDUSTRY VISIBILITY AND PRIVACY */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Industry Visibility & Privacy
              </h2>
              <p className="text-sm text-slate-500">
                You control whether industry partners can discover your profile
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                {form.isProfileVisibleToIndustry ? (
                  <Eye className="mt-1 shrink-0 text-emerald-600" size={22} />
                ) : (
                  <EyeOff className="mt-1 shrink-0 text-slate-500" size={22} />
                )}

                <div>
                  <h3 className="font-semibold text-slate-900">
                    Allow industry partners to view my profile
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Enable this option to appear in the Industry Student
                    Matching section.
                  </p>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-3">
                <span className="text-sm font-medium text-slate-600">
                  {form.isProfileVisibleToIndustry ? 'Enabled' : 'Disabled'}
                </span>

                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={form.isProfileVisibleToIndustry}
                  onChange={handleVisibilityChange}
                  disabled={loadingProfile || saving}
                />

                <span className="relative h-7 w-12 rounded-full bg-slate-300 transition peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 peer-focus-visible:ring-offset-2 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-700">
                What industry partners can see:
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Your name, university, degree, current year, career interests,
                preferred work type and technical skills.
              </p>

              <p className="mt-3 text-sm font-semibold text-slate-700">
                What remains private:
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Your email address, mobile number and CGPA are not shared
                through Industry Student Matching.
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Your choice is saved when you click Save Profile. You can disable
            visibility at any time.
          </p>
        </section>

        {/* STATUS MESSAGE */}
        {message && (
          <div
            className={`rounded-xl border p-4 text-sm ${
              messageType === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-green-200 bg-green-50 text-green-700'
            }`}
          >
            {message}
          </div>
        )}

        {/* SAVE BUTTON */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loadingProfile || saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Saving Profile...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default StudentProfile

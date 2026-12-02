
import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  GraduationCap,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft,
  BriefcaseBusiness,
  Building2
} from 'lucide-react'

function Signup() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [customDegree, setCustomDegree] = useState('')

  const [form, setForm] = useState({
    role: 'STUDENT',
    fullName: '',
    email: '',
    university: '',
    degree: '',
    year: '',
    semester: '',
    designation: '',
    department: '',
    companyName: '',
    industryType: '',
    website: '',
    description: '',
    password: '',
    confirmPassword: ''
  })

  const updateField = (e) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))

    if (name === 'degree' && value !== 'Other') {
      setCustomDegree('')
    }
  }

  const selectRole = (role) => {
    setForm(prev => ({
      ...prev,
      role
    }))

    setError('')
    setSuccess('')
  }

  const resetForm = () => {
    setForm({
      role: form.role,
      fullName: '',
      email: '',
      university: '',
      degree: '',
      year: '',
      semester: '',
      designation: '',
      department: '',
      companyName: '',
      industryType: '',
      website: '',
      description: '',
      password: '',
      confirmPassword: ''
    })

    setCustomDegree('')
    setShowPassword(false)
    setShowConfirm(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!form.fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (!form.email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (form.role === 'STUDENT') {
      if (
        !form.university.trim() ||
        !form.degree ||
        (form.degree === 'Other' && !customDegree.trim()) ||
        !form.year ||
        !form.semester
      ) {
        setError('Please complete all academic information.')
        return
      }
    }

    if (form.role === 'MENTOR') {
      if (!form.designation.trim() || !form.department.trim()) {
        setError('Please complete your professional information.')
        return
      }
    }

    if (form.role === 'INDUSTRY') {
      if (!form.companyName.trim() || !form.industryType.trim()) {
        setError('Please complete your company information.')
        return
      }
    }

    setLoading(true)

    try {
      const signupData = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,

        ...(form.role === 'STUDENT' && {
          university: form.university.trim(),
          department: form.degree === 'Other'
            ? customDegree.trim()
            : form.degree,
          semester: Number(form.semester)
        }),

        ...(form.role === 'MENTOR' && {
          designation: form.designation.trim(),
          department: form.department.trim()
        }),

        ...(form.role === 'INDUSTRY' && {
          companyName: form.companyName.trim(),
          industryType: form.industryType.trim(),
          website: form.website.trim(),
          description: form.description.trim()
        })
      }

      const response = await axios.post(
        'http://localhost:3000/auth/signup',
        signupData
      )

      if (form.role === 'STUDENT') {
        sessionStorage.setItem(
          'accessToken',
          response.data.accessToken
        )

        sessionStorage.setItem(
          'user',
          JSON.stringify(response.data.user)
        )

        setSuccess(
          'Student account created successfully! You can now log in.'
        )
      } else {
        setSuccess(
          'Registration submitted successfully! Your account is awaiting admin approval. You will be able to log in once approved.'
        )
      }

      resetForm()

    } catch (err) {
      console.error('SIGNUP ERROR:', err)
      console.error('SERVER RESPONSE:', err.response?.data)

      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || err.message || 'Registration failed.'
      )

    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition bg-white"

  const accountTypes = [
    {
      value: 'STUDENT',
      label: 'Student',
      description: 'Build your career',
      icon: GraduationCap
    },
    {
      value: 'MENTOR',
      label: 'Mentor',
      description: 'Guide students',
      icon: BriefcaseBusiness
    },
    {
      value: 'INDUSTRY',
      label: 'Industry',
      description: 'Connect with talent',
      icon: Building2
    }
  ]

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-5/12 bg-slate-950 text-white flex-col justify-between p-12">

        <Link to="/" className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <GraduationCap size={28} />
          </div>

          <span className="text-2xl font-bold">
            FinalYear<span className="text-blue-400">Pro</span>
          </span>
        </Link>

        <div>
          <p className="text-blue-400 font-semibold mb-5 uppercase tracking-widest text-sm">
            Start Your Journey
          </p>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
            Build Your Skills.
            <br />
            Shape Your Future.
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed">
            Create your professional profile and begin
            your personalized career development journey.
          </p>

          <div className="mt-10 space-y-5">
            {[
              'Personalized career roadmap',
              'Track your professional progress',
              'Connect with mentors and industry'
            ].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-slate-300">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-500 text-sm">
          Smart Career Roadmap & Industry Liaison System
        </p>
      </div>

      {/* SIGNUP FORM */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">

        <div className="w-full max-w-2xl">

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-8"
          >
            <ChevronLeft size={18} />
            Back to Home
          </Link>

          <div className="mb-8">

            <div className="lg:hidden flex items-center gap-2 mb-7">
              <GraduationCap className="text-blue-600" size={30} />

              <span className="text-xl font-bold">
                FinalYear<span className="text-blue-600">Pro</span>
              </span>
            </div>

            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">
              {form.role === 'STUDENT'
                ? 'Student Registration'
                : form.role === 'MENTOR'
                  ? 'Mentor Registration'
                  : 'Industry Registration'}
            </p>

            <h2 className="text-3xl font-bold text-slate-900">
              Create Your Account
            </h2>

            <p className="text-slate-500 mt-2">
              Select your account type and enter your information.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* ACCOUNT TYPE */}
            <div>
              <h3 className="font-bold text-slate-800 mb-4">
                Select Account Type
              </h3>

              <div className="grid grid-cols-3 gap-3">
                {accountTypes.map(item => {
                  const Icon = item.icon
                  const selected = form.role === item.value

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => selectRole(item.value)}
                      className={`border rounded-xl p-3 sm:p-4 flex flex-col items-center gap-2 transition ${
                        selected
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                      }`}
                    >
                      <Icon size={25} />

                      <span className="font-semibold text-sm">
                        {item.label}
                      </span>

                      <span className="text-xs text-center text-slate-400">
                        {item.description}
                      </span>
                    </button>
                  )
                })}
              </div>

              {form.role !== 'STUDENT' && (
                <p className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Your registration will require admin approval before account access is activated.
                </p>
              )}
            </div>

            {/* PERSONAL INFORMATION */}
            <div>
              <h3 className="font-bold text-slate-800 mb-4">
                Personal Information
              </h3>

              <div className="space-y-4">

                {/* FULL NAME */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {form.role === 'INDUSTRY'
                      ? 'Contact Person Name'
                      : 'Full Name'}
                  </label>

                  <div className="relative">
                    <User
                      className="absolute left-3 top-3.5 text-slate-400"
                      size={19}
                    />

                    <input
                      className={`${inputClass} pl-11`}
                      name="fullName"
                      value={form.fullName}
                      onChange={updateField}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      className="absolute left-3 top-3.5 text-slate-400"
                      size={19}
                    />

                    <input
                      className={`${inputClass} pl-11`}
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={updateField}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* STUDENT ACADEMIC INFORMATION */}
            {form.role === 'STUDENT' && (
              <div>
                <h3 className="font-bold text-slate-800 mb-4">
                  Academic Information
                </h3>

                <div className="space-y-4">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      University
                    </label>

                    <input
                      className={inputClass}
                      name="university"
                      value={form.university}
                      onChange={updateField}
                      placeholder="Enter your university"
                      required
                    />
                  </div>

                  {/* DEGREE / MAJOR */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Degree / Major
                    </label>

                    <select
                      className={inputClass}
                      name="degree"
                      value={form.degree}
                      onChange={updateField}
                      required
                    >
                      <option value="">Select your degree</option>
                      <option value="BS Computer Science">
                        BS Computer Science
                      </option>
                      <option value="BS Software Engineering">
                        BS Software Engineering
                      </option>
                      <option value="BS Artificial Intelligence">
                        BS Artificial Intelligence
                      </option>
                      <option value="BS Data Science">
                        BS Data Science
                      </option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* CUSTOM DEGREE - ONLY WHEN OTHER IS SELECTED */}
                  {form.degree === 'Other' && (
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Enter Your Degree Name
                      </label>

                      <input
                        className={inputClass}
                        type="text"
                        name="customDegree"
                        value={customDegree}
                        onChange={(e) => setCustomDegree(e.target.value)}
                        placeholder="e.g. BS Cyber Security"
                        maxLength={150}
                        required
                      />

                      <p className="text-xs text-slate-400 mt-2">
                        Please enter your complete degree or major name.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Current Year
                      </label>

                      <select
                        className={inputClass}
                        name="year"
                        value={form.year}
                        onChange={updateField}
                        required
                      >
                        <option value="">Select year</option>

                        {[1, 2, 3, 4].map(n => (
                          <option key={n} value={n}>
                            Year {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Semester
                      </label>

                      <select
                        className={inputClass}
                        name="semester"
                        value={form.semester}
                        onChange={updateField}
                        required
                      >
                        <option value="">Select</option>

                        {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* MENTOR INFORMATION */}
            {form.role === 'MENTOR' && (
              <div>
                <h3 className="font-bold text-slate-800 mb-4">
                  Professional Information
                </h3>

                <div className="space-y-4">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Designation
                    </label>

                    <input
                      className={inputClass}
                      name="designation"
                      value={form.designation}
                      onChange={updateField}
                      placeholder="e.g. Senior Lecturer"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Department
                    </label>

                    <input
                      className={inputClass}
                      name="department"
                      value={form.department}
                      onChange={updateField}
                      placeholder="e.g. Computer Science"
                      required
                    />
                  </div>

                </div>
              </div>
            )}

            {/* INDUSTRY INFORMATION */}
            {form.role === 'INDUSTRY' && (
              <div>
                <h3 className="font-bold text-slate-800 mb-4">
                  Company Information
                </h3>

                <div className="space-y-4">

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Company Name
                    </label>

                    <input
                      className={inputClass}
                      name="companyName"
                      value={form.companyName}
                      onChange={updateField}
                      placeholder="Enter company name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Industry Type
                    </label>

                    <input
                      className={inputClass}
                      name="industryType"
                      value={form.industryType}
                      onChange={updateField}
                      placeholder="e.g. Software Development"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Company Website
                    </label>

                    <input
                      className={inputClass}
                      type="url"
                      name="website"
                      value={form.website}
                      onChange={updateField}
                      placeholder="https://example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Company Description
                    </label>

                    <textarea
                      className={inputClass}
                      name="description"
                      value={form.description}
                      onChange={updateField}
                      placeholder="Briefly describe your company"
                      rows={4}
                    />
                  </div>

                </div>
              </div>
            )}

            {/* ACCOUNT SECURITY */}
            <div>
              <h3 className="font-bold text-slate-800 mb-4">
                Account Security
              </h3>

              <div className="space-y-4">

                {/* PASSWORD */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Password
                  </label>

                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-3.5 text-slate-400"
                      size={19}
                    />

                    <input
                      className={`${inputClass} pl-11 pr-12`}
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={updateField}
                      placeholder="Create a password"
                      required
                      minLength={8}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-400"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                      }
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 mt-2">
                    Minimum 8 characters.
                  </p>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Confirm Password
                  </label>

                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-3.5 text-slate-400"
                      size={19}
                    />

                    <input
                      className={`${inputClass} pl-11 pr-12`}
                      type={showConfirm ? 'text' : 'password'}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={updateField}
                      placeholder="Confirm your password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-3.5 text-slate-400"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirm
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                      }
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm"
              >
                {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
              <div
                role="status"
                className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-sm"
              >
                {success}

                <Link
                  to="/login"
                  className="block font-semibold underline mt-2"
                >
                  Go to Login
                </Link>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl flex justify-center items-center gap-3 transition"
            >
              {loading
                ? 'Creating Account...'
                : form.role === 'STUDENT'
                  ? 'Create Student Account'
                  : form.role === 'MENTOR'
                    ? 'Submit Mentor Registration'
                    : 'Submit Industry Registration'}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <p className="text-center text-sm text-slate-500 mt-7">
            Already have an account?{' '}

            <Link
              to="/login"
              className="text-blue-600 font-semibold hover:underline"
            >
              Login
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Signup

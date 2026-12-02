
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft
} from 'lucide-react'

function Login() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!form.email.trim() || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:3000/auth/login',
        {
          email: form.email.trim(),
          password: form.password
        }
      )

      // Save authentication information
      sessionStorage.setItem(
        'accessToken',
        response.data.accessToken
      )

      sessionStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      )

      // Dashboard routes for all account types
      const dashboardPaths = {
        STUDENT: '/student/dashboard',
        MENTOR: '/mentor/dashboard',
        INDUSTRY: '/industry/dashboard',
        ADMIN: '/admin/dashboard'
      }

      const userRole = response.data.user.role
      const destination = dashboardPaths[userRole]

      if (!destination) {
        sessionStorage.removeItem('accessToken')
        sessionStorage.removeItem('user')

        setError('Your account has an invalid role.')
        return
      }

      setSuccess('Login successful! Your account has been verified.')

      setForm({
        email: '',
        password: ''
      })

      navigate(destination, { replace: true })

    } catch (err) {
      console.error('LOGIN ERROR:', err)
      console.error('SERVER RESPONSE:', err.response?.data)

      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || err.message || 'Login failed. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">

      {/* LEFT SIDE */}
      <div className="hidden lg:flex bg-slate-950 text-white flex-col justify-between p-14">

        <Link to="/" className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <GraduationCap size={28} />
          </div>

          <span className="text-2xl font-bold">
            FinalYear<span className="text-blue-400">Pro</span>
          </span>
        </Link>

        <div>
          <p className="text-blue-400 text-sm font-semibold tracking-widest mb-5">
            WELCOME BACK
          </p>

          <h1 className="text-5xl font-bold leading-tight mb-6">
            Your Career Journey
            <span className="text-blue-500"> Continues Here.</span>
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed max-w-lg">
            Access your career roadmap, manage your progress
            and continue building your professional future.
          </p>
        </div>

        <p className="text-slate-500 text-sm">
          Smart Career Roadmap & Industry Liaison System
        </p>
      </div>

      {/* LOGIN FORM */}
      <div className="flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-md">

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-12"
          >
            <ChevronLeft size={18} />
            Back to Home
          </Link>

          <div className="lg:hidden flex items-center gap-2 mb-9">
            <GraduationCap size={30} className="text-blue-600" />

            <span className="text-xl font-bold">
              FinalYear<span className="text-blue-600">Pro</span>
            </span>
          </div>

          <p className="text-blue-600 uppercase tracking-widest font-semibold text-sm mb-3">
            Account Access
          </p>

          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            Login to Your Account
          </h2>

          <p className="text-slate-500 mb-9">
            Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">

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
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <Lock
                  className="absolute left-3 top-3.5 text-slate-400"
                  size={19}
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full border border-slate-300 rounded-lg pl-11 pr-12 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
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
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm"
              >
                {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
              <div
                role="status"
                className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm"
              >
                {success}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl flex justify-center items-center gap-3 transition"
            >
              {loading ? 'Logging In...' : 'Login'}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <p className="text-center text-slate-500 text-sm mt-8">
            Don't have an account?{' '}

            <Link
              to="/signup"
              className="text-blue-600 font-semibold hover:underline"
            >
              Create Account
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Login

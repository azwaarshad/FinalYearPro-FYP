import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from 'react-router-dom'

import { useEffect, useState, useRef } from 'react'
import Footer from "./components/Footer";

// PUBLIC PAGES
import Home from './pages/Home'
import Signup from './pages/Signup'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'

// STUDENT PAGES
import DashboardLayout from './layouts/DashboardLayout'
import StudentDashboard from './pages/StudentDashboard'
import StudentProfile from './pages/StudentProfile'
import StudentSkills from './pages/StudentSkills'
import CareerRoadmap from './pages/CareerRoadmap'
import StudentProjects from './pages/StudentProjects'
import StudentIndustryProjects from './pages/StudentIndustryProjects'
import StudentInternships from './pages/StudentInternships'
import StudentResume from './pages/StudentResume'
import StudentFeedback from './pages/StudentFeedback'
import MockInterview from './pages/MockInterview'
import StudentSettings from './pages/StudentSettings'
import CareerReadiness from './pages/CareerReadiness'

// MENTOR PAGES
import MentorLayout from './layouts/MentorLayout'
import MentorDashboard from './pages/MentorDashboard'
import MentorStudents from './pages/MentorStudents'
import MentorProgress from './pages/MentorProgress'
import MentorFeedback from './pages/MentorFeedback'
import MentorSettings from './pages/MentorSettings'

// INDUSTRY PAGES
import IndustryLayout from './layouts/IndustryLayout'
import IndustryDashboard from './pages/IndustryDashboard'
import IndustryProfile from './pages/IndustryProfile'
import IndustryInternships from './pages/IndustryInternships'
import IndustryProjects from './pages/IndustryProjects'
import IndustryStudents from './pages/IndustryStudents'
import IndustrySettings from './pages/IndustrySettings'

// ADMIN PAGES
import AdminAssignments from './pages/admin/AdminAssignments'
import AdminUsers from './pages/admin/AdminUsers'

// ROLE DASHBOARD PATHS
const dashboardPaths = {
  STUDENT: '/student/dashboard',
  MENTOR: '/mentor/dashboard',
  INDUSTRY: '/industry/dashboard',
  ADMIN: '/admin/dashboard',
}

// PROTECTED ROUTE
function RequireRole({ allowedRole, children }) {
  const token = sessionStorage.getItem('accessToken')
  const storedUser = sessionStorage.getItem('user')

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />
  }

  let user

  try {
    user = JSON.parse(storedUser)
  } catch {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('user')

    return <Navigate to="/login" replace />
  }

  if (!user?.role || !dashboardPaths[user.role]) {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('user')

    return <Navigate to="/login" replace />
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={dashboardPaths[user.role]}
        replace
      />
    )
  }

  return children
}

// ADMIN DASHBOARD
function AdminDashboard() {
  const navigate = useNavigate()
  const profileMenuRef = useRef(null)

  const user = JSON.parse(
    sessionStorage.getItem('user') || '{}'
  )

  const [profileOpen, setProfileOpen] = useState(false)

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  const API_URL = 'http://localhost:3000'

  // Generate avatar initials
  const initials = (user.fullName || 'Admin')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('user')

    navigate('/login', { replace: true })
  }

  // Fetch pending applications from the backend
  const fetchApplications = async () => {
    setLoading(true)
    setError('')

    try {
      const token = sessionStorage.getItem('accessToken')

      const response = await fetch(
        `${API_URL}/admin/applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load applications.'
        )
      }

      setApplications(data)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  // Approve or reject an application
  const handleApplicationAction = async (id, action) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this application?`
    )

    if (!confirmed) return

    setActionLoading(`${id}-${action}`)
    setError('')

    try {
      const token = sessionStorage.getItem('accessToken')

      const response = await fetch(
        `${API_URL}/admin/applications/${id}/${action}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to ${action} application.`
        )
      }

      await fetchApplications()
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setActionLoading(null)
    }
  }

  const mentorApplications = applications.filter(
    (app) => app.role === 'MENTOR'
  )

  const industryApplications = applications.filter(
    (app) => app.role === 'INDUSTRY'
  )

  // Reusable application card
  const ApplicationCard = ({ application }) => (
    <div className="border border-slate-200 rounded-xl p-5 mt-4">

      <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">
            {application.fullName}
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            {application.email}
          </p>
        </div>

        <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-2 rounded-full h-fit">
          PENDING
        </span>
      </div>

      {application.role === 'MENTOR' && (
        <div className="mt-4 space-y-2 text-sm">
          <p>
            <span className="text-slate-500">Designation: </span>
            <span className="font-medium">
              {application.mentorProfile?.designation || 'Not provided'}
            </span>
          </p>

          <p>
            <span className="text-slate-500">Department: </span>
            <span className="font-medium">
              {application.mentorProfile?.department || 'Not provided'}
            </span>
          </p>
        </div>
      )}

      {application.role === 'INDUSTRY' && (
        <div className="mt-4 space-y-2 text-sm">
          <p>
            <span className="text-slate-500">Company: </span>
            <span className="font-medium">
              {application.industryProfile?.companyName || 'Not provided'}
            </span>
          </p>

          <p>
            <span className="text-slate-500">Industry Type: </span>
            <span className="font-medium">
              {application.industryProfile?.industryType || 'Not provided'}
            </span>
          </p>

          <p>
            <span className="text-slate-500">Website: </span>

            {application.industryProfile?.website ? (
              <a
                href={application.industryProfile.website}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline"
              >
                Visit website
              </a>
            ) : (
              <span className="font-medium">Not provided</span>
            )}
          </p>

          <p>
            <span className="text-slate-500">Description: </span>
            <span className="font-medium">
              {application.industryProfile?.description || 'Not provided'}
            </span>
          </p>
        </div>
      )}

      <p className="text-xs text-slate-400 mt-4">
        Registered: {new Date(application.createdAt).toLocaleDateString()}
      </p>

      <div className="flex flex-wrap gap-3 mt-5">

        <button
          onClick={() => handleApplicationAction(application.id, 'approve')}
          disabled={actionLoading !== null}
          className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-semibold"
        >
          {actionLoading === `${application.id}-approve`
            ? 'Approving...'
            : 'Approve'}
        </button>

        <button
          onClick={() => handleApplicationAction(application.id, 'reject')}
          disabled={actionLoading !== null}
          className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-semibold"
        >
          {actionLoading === `${application.id}-reject`
            ? 'Rejecting...'
            : 'Reject'}
        </button>

      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-100">

      {/* ADMIN HEADER */}
      <header className="bg-slate-950 text-white px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

          <Link to="/admin/dashboard" className="text-2xl font-bold">
            FinalYear<span className="text-blue-400">Pro</span>
            <span className="text-sm text-slate-400 ml-3">
              Admin Panel
            </span>
          </Link>

          {/* ADMIN PROFILE MENU */}
          <div className="relative" ref={profileMenuRef}>

            <button
              type="button"
              onClick={() => setProfileOpen((previous) => !previous)}
              aria-expanded={profileOpen}
              aria-haspopup="true"
              className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-slate-800 transition"
            >
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold">
                  {user.fullName || 'Administrator'}
                </p>

                <p className="text-xs text-slate-400">
                  Administrator
                </p>
              </div>

              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
                {initials}
              </div>

              <span className="text-slate-300">
                {profileOpen ? '▲' : '▼'}
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-3 w-72 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">

                <div className="p-4 border-b border-slate-100">
                  <p className="font-bold">
                    {user.fullName || 'Administrator'}
                  </p>

                  <p className="text-sm text-slate-500 break-all mt-1">
                    {user.email || 'No email available'}
                  </p>

                  <span className="inline-block mt-2 text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    ADMIN
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/admin/settings')
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 text-sm font-medium"
                >
                  ⚙️ Settings
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 text-sm font-semibold border-t border-slate-100"
                >
                  ↪ Logout
                </button>

              </div>
            )}
          </div>

        </div>
      </header>

      {/* ADMIN CONTENT */}
      <main className="max-w-7xl mx-auto px-6 py-10">

        <div className="mb-8">
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest">
            Administration
          </p>

          <h1 className="text-3xl font-bold text-slate-900 mt-2">
            Admin Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Welcome, {user.fullName || 'Administrator'}.
            Manage registrations and platform activities.
          </p>

          <div className="mt-5">
            <Link
              to="/admin/assignments"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg text-sm font-semibold transition"
            >
              <span>Manage Student–Mentor Assignments</span>
            </Link>
            <Link
  to="/admin/users"
  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold transition ml-2"
>
  <span>Manage Registered Users</span>
</Link>
          </div>
        </div>

        {/* APPLICATION SUMMARY */}
        <div className="grid md:grid-cols-2 gap-6">

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
              <span className="text-xl">👨‍🏫</span>
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Mentor Applications
            </h2>

            <p className="text-3xl font-bold text-blue-600 mt-3">
              {loading ? '...' : mentorApplications.length}
            </p>

            <p className="text-slate-500 mt-1">
              Pending mentor registrations
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="bg-orange-50 text-orange-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
              <span className="text-xl">🏢</span>
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Industry Applications
            </h2>

            <p className="text-3xl font-bold text-orange-600 mt-3">
              {loading ? '...' : industryApplications.length}
            </p>

            <p className="text-slate-500 mt-1">
              Pending industry registrations
            </p>
          </div>

        </div>

        {/* REFRESH AND ERROR */}
        <div className="flex flex-wrap justify-between items-center mt-8 gap-3">

          <h2 className="text-xl font-bold text-slate-900">
            Application Management
          </h2>

          <button
            onClick={fetchApplications}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-semibold"
          >
            {loading ? 'Loading...' : 'Refresh Applications'}
          </button>

        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mt-5">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-xl p-8 text-center mt-5 text-slate-500">
            Loading applications from database...
          </div>
        )}

        {!loading && !error && (
          <>
            {/* MENTOR APPLICATIONS */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 mt-6 shadow-sm">

              <h2 className="text-xl font-bold text-slate-900">
                Mentor Applications
              </h2>

              {mentorApplications.length === 0 ? (
                <p className="text-slate-500 mt-4">
                  No pending mentor applications.
                </p>
              ) : (
                mentorApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application}
                  />
                ))
              )}

            </section>

            {/* INDUSTRY APPLICATIONS */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 mt-6 shadow-sm">

              <h2 className="text-xl font-bold text-slate-900">
                Industry Applications
              </h2>

              {industryApplications.length === 0 ? (
                <p className="text-slate-500 mt-4">
                  No pending industry applications.
                </p>
              ) : (
                industryApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application}
                  />
                ))
              )}

            </section>
          </>
        )}

        {/* ADMIN INFORMATION */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 mt-8">

          <h2 className="text-lg font-bold text-slate-900">
            Administration Information
          </h2>

          <div className="mt-5 space-y-3 text-sm">

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Admin Name</span>
              <span className="font-medium text-slate-800">
                {user.fullName || 'Administrator'}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Admin Email</span>
              <span className="font-medium text-slate-800">
                {user.email || 'Not available'}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Account Role</span>
              <span className="font-semibold text-blue-600">
                ADMIN
              </span>
            </div>

          </div>

        </div>

      </main>
    </div>
  )
}

// ADMIN SETTINGS
function AdminSettings() {
  const navigate = useNavigate()

  const user = JSON.parse(
    sessionStorage.getItem('user') || '{}'
  )

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('user')

    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}
      <header className="bg-slate-950 text-white px-6 py-5">
        <div className="max-w-5xl mx-auto flex justify-between items-center gap-4">

          <Link to="/admin/dashboard" className="text-2xl font-bold">
            FinalYear<span className="text-blue-400">Pro</span>
            <span className="text-sm text-slate-400 ml-3">
              Admin Panel
            </span>
          </Link>

          <button
            onClick={() => navigate('/admin/dashboard')}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
          >
            Back to Dashboard
          </button>

        </div>
      </header>

      {/* SETTINGS CONTENT */}
      <main className="max-w-5xl mx-auto px-6 py-10">

        <h1 className="text-3xl font-bold text-slate-900">
          Admin Settings
        </h1>

        <p className="text-slate-500 mt-2">
          Manage and review your administrator account information.
        </p>

        {/* ACCOUNT INFORMATION */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 mt-8 shadow-sm">

          <h2 className="text-xl font-bold text-slate-900">
            Account Information
          </h2>

          <div className="mt-6 space-y-5">

            <div>
              <p className="text-sm text-slate-500">
                Full Name
              </p>

              <p className="font-semibold text-slate-900 mt-1">
                {user.fullName || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Email Address
              </p>

              <p className="font-semibold text-slate-900 mt-1">
                {user.email || 'Not available'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Account Role
              </p>

              <p className="font-semibold text-blue-600 mt-1">
                {user.role || 'ADMIN'}
              </p>
            </div>

          </div>
        </section>

        {/* SECURITY */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 mt-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-900">
            Security
          </h2>

          <p className="text-slate-500 text-sm mt-3">
            Your account session is managed through the application's
            authentication system.
          </p>

          <button
            onClick={handleLogout}
            className="mt-5 bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-semibold"
          >
            Sign Out
          </button>

        </section>

      </main>
    </div>
  )
}

// 404 PAGE
function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">

      <h1 className="text-4xl font-bold">
        404
      </h1>

      <p className="text-slate-500">
        Page not found.
      </p>

      <Link to="/" className="font-semibold text-blue-600">
        Back to Home
      </Link>

    </div>
  )
}

// MAIN APP
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route
  path="/"
  element={
    <>
      <Home />
      <Footer />
    </>
  }
/>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* STUDENT ROUTES */}
        <Route
          path="/student"
          element={
            <RequireRole allowedRole="STUDENT">
              <DashboardLayout />
            </RequireRole>
          }
        >
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="settings" element={<StudentSettings />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="skills" element={<StudentSkills />} />
          <Route path="roadmap" element={<CareerRoadmap />} />
          <Route path="projects" element={<StudentProjects />} />
          <Route path="industry-projects" element={<StudentIndustryProjects />} />
          <Route path="internships" element={<StudentInternships />} />
          <Route path="resume" element={<StudentResume />} />
          <Route path="feedback" element={<StudentFeedback />} />
          <Route path="mock-interview" element={<MockInterview />} />
          <Route path="career-readiness" element={<CareerReadiness />} />
        </Route>

        {/* MENTOR ROUTES */}
        <Route
          path="/mentor"
          element={
            <RequireRole allowedRole="MENTOR">
              <MentorLayout />
            </RequireRole>
          }
        >
          <Route path="dashboard" element={<MentorDashboard />} />
          <Route path="students" element={<MentorStudents />} />
          <Route path="progress" element={<MentorProgress />} />
          <Route path="feedback" element={<MentorFeedback />} />
          <Route path="settings" element={<MentorSettings />} />
        </Route>

        {/* INDUSTRY ROUTES */}
        <Route
          path="/industry"
          element={
            <RequireRole allowedRole="INDUSTRY">
              <IndustryLayout />
            </RequireRole>
          }
        >
          <Route path="dashboard" element={<IndustryDashboard />} />
          <Route path="profile" element={<IndustryProfile />} />
          <Route path="internships" element={<IndustryInternships />} />
          <Route path="projects" element={<IndustryProjects />} />
          <Route path="students" element={<IndustryStudents />} />
          <Route path="settings" element={<IndustrySettings />} />
        </Route>

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/dashboard"
          element={
            <RequireRole allowedRole="ADMIN">
              <AdminDashboard />
            </RequireRole>
          }
        />

        {/* ADMIN SETTINGS */}
        <Route
          path="/admin/settings"
          element={
            <RequireRole allowedRole="ADMIN">
              <AdminSettings />
            </RequireRole>
          }
        />

        {/* ADMIN STUDENT ASSIGNMENTS */}
        <Route
          path="/admin/assignments"
          element={
            <RequireRole allowedRole="ADMIN">
              <AdminAssignments />
            </RequireRole>
          }
        />
      {/* ADMIN USER MANAGEMENT */}
<Route
  path="/admin/users"
  element={
    <RequireRole allowedRole="ADMIN">
      <AdminUsers />
    </RequireRole>
  }
/>
        {/* 404 ROUTE */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App



import { useEffect, useRef, useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  Map,
  Target,
  FolderKanban,
  BriefcaseBusiness,
  Building2,
  FileText,
  BrainCircuit,
  Menu,
  X,
  Activity,
  LogOut,
  GraduationCap,
  Settings,
  MessageSquareText,
  Bell,
  ChevronDown,
} from 'lucide-react'
import api from '../services/api'

const navigation = [
  { name: 'Overview', path: '/student/dashboard', icon: LayoutDashboard },
  { name: 'My Profile', path: '/student/profile', icon: User },
  { name: 'Career Readiness', path: '/student/career-readiness', icon: Activity },
  { name: 'Career Roadmap', path: '/student/roadmap', icon: Map },
  { name: 'My Skills', path: '/student/skills', icon: Target },
  { name: 'Projects', path: '/student/projects', icon: FolderKanban },
  { name: 'Industry Projects', path: '/student/industry-projects', icon: Building2 },
  { name: 'Internships', path: '/student/internships', icon: BriefcaseBusiness },
  { name: 'Resume & Portfolio', path: '/student/resume', icon: FileText },
  { name: 'Mentor Feedback', path: '/student/feedback', icon: MessageSquareText },
  { name: 'AI Mock Interview', path: '/student/mock-interview', icon: BrainCircuit },
]

function DashboardLayout() {
  const navigate = useNavigate()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const profileRef = useRef(null)
  const notificationRef = useRef(null)

  let user = {}

  try {
    user = JSON.parse(sessionStorage.getItem('user') || '{}')
  } catch (error) {
    console.error('Unable to read logged-in user:', error)
  }

  const fullName = user.fullName || 'Student'
  const email = user.email || ''
  const role = user.role || 'STUDENT'

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  useEffect(() => {
    fetchNotifications()

    const interval = setInterval(() => {
      fetchNotifications()
    }, 15000)

    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/feedback/notifications')
      setNotifications(response.data)
    } catch (error) {
      console.error('Unable to load notifications:', error)
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.patch(
          `/feedback/notifications/${notification.id}/read`
        )

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? { ...item, isRead: true }
              : item
          )
        )
      } catch (error) {
        console.error('Unable to mark notification as read:', error)
      }
    }
  }

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false)
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false)
        setNotificationOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('user')

    setProfileOpen(false)

    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col overflow-hidden border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >

        {/* Fixed Logo Section */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <GraduationCap size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                FinalYearPro
              </h1>
              <p className="text-xs text-slate-500">
                Student Portal
              </p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-500 lg:hidden"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Independently Scrollable Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/student/dashboard'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon size={19} className="shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Fixed Bottom Section */}
        <div className="shrink-0 border-t border-slate-100 bg-white p-4">
          <NavLink
            to="/student/settings"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <div className="min-h-screen lg:pl-72">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-600 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Student Workspace
            </p>
            <p className="text-xs text-slate-500">
              Build your skills. Plan your career.
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">

            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setNotificationOpen((previous) => !previous)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
                aria-label="Notifications"
                aria-expanded={notificationOpen}
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <h3 className="font-semibold text-slate-900">
                      Notifications
                    </h3>
                    <span className="text-xs text-slate-500">
                      {unreadCount} unread
                    </span>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-10 text-center">
                        <Bell
                          size={28}
                          className="mx-auto mb-2 text-slate-300"
                        />
                        <p className="text-sm font-medium text-slate-600">
                          No notifications yet
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          New mentor updates will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`w-full border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${
                            notification.isRead ? 'bg-white' : 'bg-blue-50/60'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                              <MessageSquareText size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-800">
                                  {notification.title}
                                </p>

                                {!notification.isRead && (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                                )}
                              </div>

                              <p className="mt-1 text-sm text-slate-600">
                                {notification.message}
                              </p>

                              <p className="mt-2 text-xs text-slate-400">
                                {new Date(
                                  notification.createdAt
                                ).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Account Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((previous) => !previous)}
                aria-label="Open account menu"
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl p-2 transition hover:bg-slate-50"
              >
                <div className="hidden text-right sm:block">
                  <p className="max-w-40 truncate text-sm font-semibold text-slate-800">
                    {fullName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Student Account
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                  {initials || <User size={20} />}
                </div>

                <ChevronDown
                  size={16}
                  className={`text-slate-500 transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                        {initials || <User size={21} />}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {fullName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {email}
                        </p>
                        <p className="mt-1 text-xs font-medium text-blue-600">
                          {role === 'STUDENT' ? 'Student Account' : role}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/student/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      <User size={18} className="text-slate-500" />
                      My Profile
                    </Link>

                    <Link
                      to="/student/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      <Settings size={18} className="text-slate-500" />
                      Settings
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout

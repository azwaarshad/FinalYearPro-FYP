
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  FolderKanban,
  Users,
  Settings,
  LogOut,
  Building2,
  Menu,
  X,
  UserRound,
  Bell,
  Check,
  CheckCheck,
  LoaderCircle,
  ChevronDown,
} from 'lucide-react'
import api from '../services/api'

const navigation = [
  {
    name: 'Overview',
    path: '/industry/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Industry Profile',
    path: '/industry/profile',
    icon: Building2,
  },
  {
    name: 'Internships',
    path: '/industry/internships',
    icon: BriefcaseBusiness,
  },
  {
    name: 'Projects',
    path: '/industry/projects',
    icon: FolderKanban,
  },
  {
    name: 'Student Matching',
    path: '/industry/students',
    icon: Users,
  },
  {
    name: 'Settings',
    path: '/industry/settings',
    icon: Settings,
  },
]

export default function IndustryLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loadingNotifications, setLoadingNotifications] = useState(false)
  const [markingRead, setMarkingRead] = useState(null)
  const [notificationError, setNotificationError] = useState('')

  const notificationRef = useRef(null)
  const profileRef = useRef(null)

  let user = {}

  try {
    user = JSON.parse(sessionStorage.getItem('user') || '{}')
  } catch (error) {
    console.error('Unable to read logged-in user:', error)
  }

  const fullName = user.fullName || 'Industry Account'
  const email = user.email || ''
  const role = user.role || 'INDUSTRY'

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length

  const fetchNotifications = useCallback(async () => {
    try {
      setLoadingNotifications(true)
      setNotificationError('')

      const response = await api.get('/industry/notifications')
      const data = response.data

      setNotifications(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.notifications)
            ? data.notifications
            : [],
      )
    } catch (error) {
      console.error('Failed to load industry notifications:', error)
      setNotificationError(
        error.response?.data?.message ||
          'Unable to load notifications.',
      )
    } finally {
      setLoadingNotifications(false)
    }
  }, [])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Close dropdowns when clicking outside.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false)
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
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

  const handleMarkAsRead = async (notificationId) => {
    try {
      setMarkingRead(notificationId)

      await api.patch(
        `/industry/notifications/${notificationId}/read`,
      )

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error)

      setNotificationError(
        error.response?.data?.message ||
          'Unable to update notification.',
      )
    } finally {
      setMarkingRead(null)
    }
  }

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (notification) => !notification.isRead,
    )

    for (const notification of unreadNotifications) {
      try {
        await api.patch(
          `/industry/notifications/${notification.id}/read`,
        )

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? { ...item, isRead: true }
              : item,
          ),
        )
      } catch (error) {
        console.error(
          'Failed to mark notification as read:',
          error,
        )

        setNotificationError(
          error.response?.data?.message ||
            'Some notifications could not be marked as read.',
        )
        break
      }
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('user')

    setProfileOpen(false)

    navigate('/login', { replace: true })
  }

  const formatNotificationDate = (date) => {
    if (!date) return ''

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return ''

    return parsedDate.toLocaleString()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <Link to="/industry/dashboard" className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <Building2 size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-gray-900">
                FinalYearPro
              </h1>
              <p className="text-xs text-gray-500">Industry Portal</p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-500 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Industry Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.path

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-gray-100 p-5">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 sm:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-600 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={23} />
          </button>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-900">
              Industry Workspace
            </p>
            <p className="text-xs text-gray-500">
              Industry Liaison Portal
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">

            {/* Notification Bell */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  setNotificationsOpen((previous) => !previous)

                  if (!notificationsOpen) {
                    fetchNotifications()
                  }
                }}
                className="relative rounded-full p-2.5 text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-600"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-14 z-50 w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:w-[390px]">
                  <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Notifications
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {unreadCount} unread notification
                        {unreadCount !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllAsRead}
                        className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        <CheckCheck size={15} />
                        Mark all read
                      </button>
                    )}
                  </div>

                  {notificationError && (
                    <div className="border-b border-red-100 bg-red-50 px-5 py-3 text-xs text-red-600">
                      {notificationError}
                    </div>
                  )}

                  <div className="max-h-[420px] overflow-y-auto">
                    {loadingNotifications ? (
                      <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                        Loading notifications...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="px-5 py-12 text-center">
                        <Bell
                          size={30}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="text-sm font-medium text-gray-700">
                          No notifications yet
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          New project interests will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`border-b border-gray-100 px-5 py-4 transition hover:bg-gray-50 ${
                            !notification.isRead ? 'bg-indigo-50/40' : ''
                          }`}
                        >
                          <div className="flex gap-3">
                            <div
                              className={`mt-0.5 rounded-full p-2 ${
                                notification.isRead
                                  ? 'bg-gray-100 text-gray-500'
                                  : 'bg-indigo-100 text-indigo-600'
                              }`}
                            >
                              <Bell size={16} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-gray-900">
                                  {notification.title}
                                </p>

                                {!notification.isRead && (
                                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                                )}
                              </div>

                              <p className="mt-1 text-sm leading-5 text-gray-600">
                                {notification.message}
                              </p>

                              <div className="mt-3 flex items-center justify-between gap-2">
                                <span className="text-[11px] text-gray-400">
                                  {formatNotificationDate(
                                    notification.createdAt,
                                  )}
                                </span>

                                {!notification.isRead && (
                                  <button
                                    disabled={
                                      markingRead === notification.id
                                    }
                                    onClick={() =>
                                      handleMarkAsRead(notification.id)
                                    }
                                    className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                                  >
                                    {markingRead === notification.id ? (
                                      <LoaderCircle
                                        size={13}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Check size={13} />
                                    )}
                                    Mark read
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="border-t border-gray-100 px-5 py-3">
                    <button
                      onClick={fetchNotifications}
                      className="w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Refresh notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Industry Account Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((previous) => !previous)}
                aria-label="Open account menu"
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl p-2 transition hover:bg-gray-50"
              >
                <div className="hidden text-right sm:block">
                  <p className="max-w-40 truncate text-sm font-semibold text-gray-800">
                    {fullName}
                  </p>
                  <p className="text-xs text-gray-500">
                    Industry Account
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700">
                  {initials || <UserRound size={20} />}
                </div>

                <ChevronDown
                  size={16}
                  className={`text-gray-500 transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
                  <div className="border-b border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700">
                        {initials || <UserRound size={21} />}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {fullName}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {email}
                        </p>
                        <p className="mt-1 text-xs font-medium text-indigo-600">
                          {role === 'INDUSTRY' ? 'Industry Account' : role}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/industry/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      <Building2 size={18} className="text-gray-500" />
                      My Profile
                    </Link>

                    <Link
                      to="/industry/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      <Settings size={18} className="text-gray-500" />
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

        <main className="p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

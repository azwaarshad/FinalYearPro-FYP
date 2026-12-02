
import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  UserRoundSearch,
  GraduationCap,
  Mail,
  BookOpen,
  AlertCircle,
  Loader2,
} from 'lucide-react'

import api from '../services/api'
export default function MentorStudents() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/mentor/students')
        setStudents(response.data)
      } catch (err) {
        console.error('FETCH MENTOR STUDENTS ERROR:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load assigned students. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [])

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return students

    return students.filter((assignment) => {
      const student = assignment.student
      const name = student.user?.fullName || ''
      const email = student.user?.email || ''
      const university = student.university || ''
      const department = student.department || ''

      return [name, email, university, department]
        .some((value) => value.toLowerCase().includes(term))
    })
  }, [students, search])

  return (
    <div className="space-y-8">

      <div>
        <p className="text-sm font-medium text-indigo-600">
          MENTOR WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Assigned Students
        </h1>

        <p className="mt-2 text-gray-500">
          View and manage students assigned to your mentorship.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Users size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Assigned Students
              </p>

              <h2 className="text-2xl font-bold text-gray-900">
                {loading ? '—' : students.length}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Students assigned to your mentor account.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <GraduationCap size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Student Records
              </p>

              <h2 className="text-2xl font-bold text-gray-900">
                {loading ? '—' : students.length}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Accessible student profiles.
          </p>
        </div>

      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Student Directory
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Search through your assigned students.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 sm:w-72">
            <Search size={18} className="text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

        </div>

        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center text-gray-500">
            <Loader2 size={30} className="animate-spin text-indigo-600" />
            <p className="mt-3 text-sm">Loading assigned students...</p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 flex min-h-48 flex-col items-center justify-center rounded-xl bg-red-50 p-6 text-center">
            <AlertCircle size={30} className="text-red-500" />

            <p className="mt-3 font-medium text-red-700">
              Could not load students
            </p>

            <p className="mt-2 text-sm text-red-600">
              {Array.isArray(error) ? error.join(', ') : error}
            </p>
          </div>
        )}

        {!loading && !error && filteredStudents.length === 0 && (
          <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">

            <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
              <UserRoundSearch size={30} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {students.length === 0
                ? 'No assigned students yet'
                : 'No matching students found'}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
              {students.length === 0
                ? 'Students assigned to your mentor account will appear here.'
                : 'Try searching with a different name, email or department.'}
            </p>

          </div>
        )}

        {!loading && !error && filteredStudents.length > 0 && (
          <div className="mt-8 grid gap-4">

            {filteredStudents.map((assignment) => {
              const student = assignment.student
              const user = student.user || {}

              return (
                <div
                  key={assignment.assignmentId}
                  className="rounded-xl border border-gray-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
                >

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="flex items-start gap-4">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-600">
                        {(user.fullName || 'S').charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {user.fullName || 'Student'}
                        </h3>

                        <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                          <Mail size={15} />
                          {user.email || 'No email available'}
                        </div>
                      </div>

                    </div>

                    <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      Assigned
                    </span>

                  </div>

                  <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">

                    <div>
                      <p className="text-xs text-gray-400">University</p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {student.university || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Department</p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {student.department || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Degree</p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {student.degree || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Current Year</p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {student.currentYear || 'Not provided'}
                      </p>
                    </div>

                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 border-t border-gray-100 pt-4 text-xs text-gray-500">

                    <span className="flex items-center gap-1.5">
                      <GraduationCap size={15} />
                      {student.skills?.length || 0} Skills
                    </span>

                    <span className="flex items-center gap-1.5">
                      <BookOpen size={15} />
                      {student.learningGoals?.length || 0} Learning Goals
                    </span>

                  </div>

                </div>
              )
            })}

          </div>
        )}

      </div>
    </div>
  )
}

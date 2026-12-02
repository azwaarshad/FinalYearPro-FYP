
import { useEffect, useState } from 'react'
import {
  Users,
  GraduationCap,
  UserPlus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react'

import api from '../../services/api'

export default function AdminAssignments() {
  const [students, setStudents] = useState([])
  const [mentors, setMentors] = useState([])

  const [selectedStudent, setSelectedStudent] = useState('')
  const [selectedMentor, setSelectedMentor] = useState('')

  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [studentsResponse, mentorsResponse] = await Promise.all([
        api.get('/admin/assignment/students'),
        api.get('/admin/assignment/mentors'),
      ])

      setStudents(studentsResponse.data)
      setMentors(
        mentorsResponse.data.filter((mentor) => mentor.mentorProfile)
      )
    } catch (err) {
      console.error('ADMIN ASSIGNMENT FETCH ERROR:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load students and mentors.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAssign = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!selectedStudent || !selectedMentor) {
      setError('Please select both a student and a mentor.')
      return
    }

    const student = students.find(
      (item) => item.studentProfile?.id === Number(selectedStudent)
    )

    const mentor = mentors.find(
      (item) => item.mentorProfile?.id === Number(selectedMentor)
    )

    if (!student || !mentor) {
      setError('The selected student or mentor could not be found.')
      return
    }

    try {
      setAssigning(true)

      await api.post('/admin/assignment', {
        mentorProfileId: Number(selectedMentor),
        studentProfileId: Number(selectedStudent),
      })

      setSuccess(
        `${student.fullName} has been assigned to ${mentor.fullName}.`
      )

      setSelectedStudent('')
      setSelectedMentor('')

      await fetchData()
    } catch (err) {
      console.error('STUDENT ASSIGNMENT ERROR:', err)

      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to assign student.'
      )
    } finally {
      setAssigning(false)
    }
  }

  const assignedCount = students.reduce(
    (total, student) =>
      total + (student.studentProfile?.mentorAssignments?.length || 0),
    0
  )

  const studentsWithProfiles = students.filter(
    (student) => student.studentProfile
  )

  return (
    <div className="space-y-8">

      <div>
        <p className="text-sm font-semibold tracking-wider text-indigo-600">
          ADMIN WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Student–Mentor Assignments
        </h1>

        <p className="mt-2 text-gray-500">
          Manage student mentorship assignments and monitor allocation.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-5 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <GraduationCap size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Students</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {loading ? '—' : studentsWithProfiles.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Users size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Approved Mentors</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {loading ? '—' : mentors.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <UserPlus size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Assignments</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {loading ? '—' : assignedCount}
              </h2>
            </div>
          </div>
        </div>

      </div>

      {/* ASSIGNMENT FORM */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">

        <div className="mb-7">
          <h2 className="text-xl font-bold text-gray-900">
            Assign Student to Mentor
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Select a registered student and an approved mentor.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <span>
              {Array.isArray(error) ? error.join(', ') : error}
            </span>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle size={19} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleAssign} className="space-y-6">

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Select Student
              </label>

              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                disabled={loading || assigning}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Choose a student</option>

                {studentsWithProfiles.map((student) => (
                  <option
                    key={student.studentProfile.id}
                    value={student.studentProfile.id}
                  >
                    {student.fullName} — {student.email}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Select Mentor
              </label>

              <select
                value={selectedMentor}
                onChange={(e) => setSelectedMentor(e.target.value)}
                disabled={loading || assigning}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Choose an approved mentor</option>

                {mentors.map((mentor) => (
                  <option
                    key={mentor.mentorProfile.id}
                    value={mentor.mentorProfile.id}
                  >
                    {mentor.fullName} — {mentor.email}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <button
            type="submit"
            disabled={loading || assigning || !studentsWithProfiles.length || !mentors.length}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assigning ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Assign Student
              </>
            )}
          </button>

        </form>
      </div>

      {/* EXISTING ASSIGNMENTS */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Current Assignments
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View which mentors are assigned to each student.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center gap-3 text-gray-500">
            <Loader2 size={22} className="animate-spin" />
            Loading assignments...
          </div>
        ) : studentsWithProfiles.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            No student profiles are available yet.
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">

              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Assigned Mentor(s)</th>
                </tr>
              </thead>

              <tbody>
                {studentsWithProfiles.map((student) => {
                  const assignments =
                    student.studentProfile.mentorAssignments || []

                  return (
                    <tr
                      key={student.studentProfile.id}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">
                          {student.fullName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {student.email}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {student.studentProfile.department || 'Not provided'}
                      </td>

                      <td className="px-4 py-4">
                        {assignments.length > 0 ? (
                          <div className="space-y-2">
                            {assignments.map((assignment) => (
                              <div
                                key={assignment.id}
                                className="w-fit rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700"
                              >
                                {assignment.mentor?.user?.fullName || 'Mentor'}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs text-gray-500">
                            Not assigned
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>

    </div>
  )
}

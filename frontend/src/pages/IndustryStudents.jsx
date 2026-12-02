
import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  Target,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import api from '../services/api'

export default function IndustryStudents() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [skill, setSkill] = useState('')
  const [careerGoal, setCareerGoal] = useState('')
  const [submittedFilters, setSubmittedFilters] = useState({
    search: '',
    skill: '',
    careerGoal: '',
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const fetchStudents = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const response = await api.get('/industry/students')

      const data = response.data
      const studentList = Array.isArray(data)
        ? data
        : Array.isArray(data?.students)
          ? data.students
          : []

      setStudents(studentList)
    } catch (err) {
      console.error('Failed to load industry students:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load student profiles. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()

    setSubmittedFilters({
      search: search.trim().toLowerCase(),
      skill,
      careerGoal,
    })
  }

  const getStudentSkills = (student) => {
    const result = []

    if (Array.isArray(student.skills)) {
      student.skills.forEach((item) => {
        if (typeof item === 'string') {
          result.push(item)
        } else if (item?.name) {
          result.push(item.name)
        }
      })
    }

    if (Array.isArray(student.technicalSkills)) {
      student.technicalSkills.forEach((item) => {
        if (typeof item === 'string') {
          result.push(item)
        } else if (item?.name) {
          result.push(item.name)
        }
      })
    } else if (typeof student.technicalSkills === 'string') {
      try {
        const parsed = JSON.parse(student.technicalSkills)

        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            result.push(
              typeof item === 'string' ? item : item?.name
            )
          })
        } else {
          result.push(student.technicalSkills)
        }
      } catch {
        result.push(
          ...student.technicalSkills.split(',').map((item) => item.trim())
        )
      }
    }

    return [...new Set(result.filter(Boolean))]
  }

  const getStudentName = (student) => {
    return student.user?.fullName || student.fullName || 'Student'
  }

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const studentSkills = getStudentSkills(student)

      const searchableText = [
        getStudentName(student),
        student.university,
        student.department,
        student.degree,
        student.careerGoal,
        student.primaryInterests,
        ...studentSkills,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !submittedFilters.search ||
        searchableText.includes(submittedFilters.search)

      const matchesSkill =
        !submittedFilters.skill ||
        studentSkills.some(
          (item) =>
            item.toLowerCase() ===
            submittedFilters.skill.toLowerCase()
        )

      const matchesCareer =
        !submittedFilters.careerGoal ||
        student.careerGoal?.toLowerCase() ===
          submittedFilters.careerGoal.toLowerCase()

      return matchesSearch && matchesSkill && matchesCareer
    })
  }, [students, submittedFilters])

  const skillMatchCount = useMemo(() => {
    if (!submittedFilters.skill) {
      return filteredStudents.reduce((total, student) => {
        return total + getStudentSkills(student).length
      }, 0)
    }

    return filteredStudents.filter((student) =>
      getStudentSkills(student).some(
        (item) =>
          item.toLowerCase() ===
          submittedFilters.skill.toLowerCase()
      )
    ).length
  }, [filteredStudents, submittedFilters.skill])

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="space-y-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            INDUSTRY WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Student Matching
          </h1>

          <p className="mt-2 text-gray-500">
            Discover students whose professional skills and career interests
            align with your organization's requirements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchStudents(true)}
          disabled={loading || refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh Profiles
        </button>
      </div>

      {/* PRIVACY NOTICE */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-3 text-indigo-600">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-indigo-900">
              Student Privacy Protection
            </h2>

            <p className="mt-1 text-sm leading-6 text-indigo-800">
              Only students who have authorized industry visibility will
              appear in matching results. Personal and academic information
              such as email, mobile number and CGPA is not displayed here.
            </p>
          </div>
        </div>
      </div>

      {/* FILTER SECTION */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Filter size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Find Matching Students
            </h2>

            <p className="text-sm text-gray-500">
              Filter eligible student profiles by professional criteria.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSearch}
          className="grid gap-5 sm:grid-cols-2"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Search by Skill or Keyword
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. React, Python, Data Analysis"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Technical Skill
            </label>

            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className={inputClass}
            >
              <option value="">All skills</option>
              <option value="Frontend Development">
                Frontend Development
              </option>
              <option value="Backend Development">
                Backend Development
              </option>
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="Database Management">
                Database Management
              </option>
              <option value="Cybersecurity">Cybersecurity</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Career Interest
            </label>

            <select
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className={inputClass}
            >
              <option value="">All career interests</option>
              <option value="Software Engineer">Software Engineer</option>
              <option value="Web Developer">Web Developer</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="AI Engineer">AI Engineer</option>
              <option value="Cybersecurity Analyst">
                Cybersecurity Analyst
              </option>
              <option value="Mobile App Developer">
                Mobile App Developer
              </option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Search size={17} />
              Search Students
            </button>
          </div>
        </form>
      </div>

      {/* STATISTICS */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <Users size={22} className="text-indigo-600" />

          <p className="mt-4 text-sm text-gray-500">
            Eligible Profiles
          </p>

          <h3 className="mt-1 text-2xl font-bold text-gray-900">
            {loading ? '—' : students.length}
          </h3>

          <p className="mt-2 text-xs text-gray-400">
            Authorized student profiles
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <Target size={22} className="text-purple-600" />

          <p className="mt-4 text-sm text-gray-500">
            Matching Results
          </p>

          <h3 className="mt-1 text-2xl font-bold text-gray-900">
            {loading ? '—' : filteredStudents.length}
          </h3>

          <p className="mt-2 text-xs text-gray-400">
            Students matching selected filters
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <Code2 size={22} className="text-green-600" />

          <p className="mt-4 text-sm text-gray-500">
            Skill Matches
          </p>

          <h3 className="mt-1 text-2xl font-bold text-gray-900">
            {loading ? '—' : skillMatchCount}
          </h3>

          <p className="mt-2 text-xs text-gray-400">
            Matching student profiles with skills
          </p>
        </div>
      </div>

      {/* RESULTS */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <BriefcaseBusiness size={22} className="text-indigo-600" />

          <div>
            <h2 className="font-semibold text-gray-900">
              Matching Results
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Authorized student professional profiles.
            </p>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <RefreshCw size={30} className="animate-spin text-indigo-600" />

            <p className="mt-4 font-medium text-gray-700">
              Loading student profiles...
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Connecting to the database.
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle size={30} className="mx-auto text-red-500" />

            <h3 className="mt-3 font-semibold text-red-800">
              Unable to load profiles
            </h3>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => fetchStudents()}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredStudents.length === 0 && (
          <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">
            <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
              <Users size={30} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {students.length === 0
                ? 'No authorized profiles available'
                : 'No matching profiles found'}
            </h3>

            <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
              {students.length === 0
                ? 'Student profiles will appear here when approved students enable industry visibility in their Student Profile.'
                : 'Try changing your search keyword, technical skill or career interest filters.'}
            </p>
          </div>
        )}

        {/* STUDENT CARDS */}
        {!loading && !error && filteredStudents.length > 0 && (
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {filteredStudents.map((student) => {
              const studentSkills = getStudentSkills(student)

              return (
                <div
                  key={student.id}
                  className="rounded-2xl border border-gray-200 p-5 transition hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <GraduationCap size={24} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {getStudentName(student)}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {student.degree || 'Degree not specified'}
                      </p>

                      <div className="mt-2 flex items-center gap-1 text-xs text-green-700">
                        <ShieldCheck size={14} />
                        Authorized professional profile
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-sm">
                    {student.university && (
                      <div className="flex items-start gap-2">
                        <GraduationCap
                          size={17}
                          className="mt-0.5 shrink-0 text-gray-400"
                        />

                        <span className="text-gray-600">
                          {student.university}
                        </span>
                      </div>
                    )}

                    {student.department && (
                      <div className="flex items-start gap-2">
                        <BriefcaseBusiness
                          size={16}
                          className="mt-0.5 shrink-0 text-gray-400"
                        />

                        <span className="text-gray-600">
                          {student.department}
                        </span>
                      </div>
                    )}

                    {student.currentYear && (
                      <div className="text-gray-600">
                        Current Year: {student.currentYear}
                      </div>
                    )}

                    {student.careerGoal && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Career Interest
                        </p>

                        <p className="font-medium text-indigo-700">
                          {student.careerGoal}
                        </p>
                      </div>
                    )}

                    {student.primaryInterests && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Professional Interests
                        </p>

                        <p className="text-gray-600">
                          {Array.isArray(student.primaryInterests)
                            ? student.primaryInterests.join(', ')
                            : student.primaryInterests}
                        </p>
                      </div>
                    )}

                    {student.preferredWorkType && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin size={16} className="text-gray-400" />

                        {student.preferredWorkType}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Technical Skills
                    </p>

                    {studentSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {studentSkills.map((item, index) => (
                          <span
                            key={`${item}-${index}`}
                            className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">
                        No technical skills added yet.
                      </p>
                    )}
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

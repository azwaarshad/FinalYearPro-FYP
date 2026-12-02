
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  FolderKanban,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  Route,
  Sparkles,
  Target,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'

const emptyData = {
  profile: null,
  skills: [],
  learningGoals: [],
  projects: [],
  internships: [],
  resume: null,
  milestones: [],
  tasks: [],
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function getLevelValue(level) {
  const normalized = String(level || '').toLowerCase()

  if (normalized === 'advanced') return 1
  if (normalized === 'intermediate') return 0.7
  if (normalized === 'beginner') return 0.4

  return 0
}

function hasResumeContent(resume) {
  if (!resume) return false

  return Boolean(
    resume.resumeFileName ||
    resume.headline ||
    resume.summary ||
    resume.linkedIn ||
    resume.github ||
    resume.portfolio ||
    (Array.isArray(resume.education) && resume.education.length > 0) ||
    (Array.isArray(resume.experience) && resume.experience.length > 0) ||
    (Array.isArray(resume.certifications) && resume.certifications.length > 0)
  )
}

function calculateReadiness(data) {
  const profile = data.profile?.studentProfile || {}
  const skills = data.skills
  const projects = data.projects
  const internships = data.internships
  const milestones = data.milestones
  const tasks = data.tasks

  // 1. Career profile: 15 points
  let profileScore = 0

  if (profile.careerGoal?.trim()) profileScore += 5
  if (profile.primaryInterests?.trim()) profileScore += 4
  if (profile.degree?.trim() || profile.department?.trim()) {
    profileScore += 3
  }
  if (profile.currentYear?.trim() || profile.semester) {
    profileScore += 3
  }

  // 2. Skills: 25 points
  const averageLevel = skills.length
    ? skills.reduce((sum, skill) => sum + getLevelValue(skill.level), 0) /
      skills.length
    : 0

  const skillScore = Math.min(
    25,
    Math.min(skills.length, 5) * 3 + averageLevel * 10
  )

  // 3. Projects: 20 points
  const projectScore = Math.min(
    20,
    projects.reduce((score, project) => {
      const completed =
        String(project.status || '').toLowerCase() === 'completed'

      return score + (completed ? 10 : 5)
    }, 0)
  )

  // 4. Internship experience: 15 points
  const internshipScore = Math.min(
    15,
    internships.reduce((score, internship) => {
      const status = String(internship.status || '').toLowerCase()

      if (status === 'completed') return score + 15
      if (
        status === 'accepted' ||
        status === 'ongoing' ||
        status === 'in progress'
      ) {
        return score + 10
      }

      return score + 5
    }, 0)
  )

  // 5. Resume and portfolio: 10 points
  const resumeScore = hasResumeContent(data.resume) ? 10 : 0

  // 6. Career roadmap: 15 points
  const completedMilestones = milestones.filter(
    (milestone) => milestone.completed
  ).length

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length

  const roadmapScore =
    (milestones.length
      ? (completedMilestones / milestones.length) * 8
      : 0) +
    (tasks.length
      ? (completedTasks / tasks.length) * 7
      : 0)

  const total = Math.round(
    profileScore +
    skillScore +
    projectScore +
    internshipScore +
    resumeScore +
    roadmapScore
  )

  return {
    total: Math.min(100, total),
    sections: [
      {
        name: 'Career Profile',
        score: Math.round(profileScore),
        maximum: 15,
        detail: 'Career goal, interests and academic information',
      },
      {
        name: 'Skills Development',
        score: Math.round(skillScore),
        maximum: 25,
        detail: `${skills.length} recorded skills`,
      },
      {
        name: 'Project Experience',
        score: Math.round(projectScore),
        maximum: 20,
        detail: `${projects.length} recorded projects`,
      },
      {
        name: 'Internship Experience',
        score: Math.round(internshipScore),
        maximum: 15,
        detail: `${internships.length} recorded internships`,
      },
      {
        name: 'Resume & Portfolio',
        score: resumeScore,
        maximum: 10,
        detail: hasResumeContent(data.resume)
          ? 'Resume or portfolio information available'
          : 'No resume or portfolio information found',
      },
      {
        name: 'Career Roadmap Progress',
        score: Math.round(roadmapScore),
        maximum: 15,
        detail: `${completedMilestones} of ${milestones.length} milestones and ${completedTasks} of ${tasks.length} tasks completed`,
      },
    ],
  }
}

function getReadinessLabel(score) {
  if (score >= 80) {
    return {
      label: 'Strong preparation',
      description: 'Your recorded profile shows strong career preparation. Continue building practical experience.',
      color: 'text-emerald-700',
      background: 'bg-emerald-50',
    }
  }

  if (score >= 60) {
    return {
      label: 'Developing',
      description: 'You have made progress. Focus on the areas that still need improvement.',
      color: 'text-blue-700',
      background: 'bg-blue-50',
    }
  }

  if (score >= 35) {
    return {
      label: 'Early preparation',
      description: 'Build your skills, practical experience and career roadmap step by step.',
      color: 'text-amber-700',
      background: 'bg-amber-50',
    }
  }

  return {
    label: 'Getting started',
    description: 'Complete your profile and start recording your skills, projects and learning progress.',
    color: 'text-slate-700',
    background: 'bg-slate-100',
  }
}

function CareerReadiness() {
  const [data, setData] = useState(emptyData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchReadinessData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const endpoints = [
        ['/student/profile', 'profile'],
        ['/student/skills', 'skills'],
        ['/student/learning-goals', 'learningGoals'],
        ['/student/projects', 'projects'],
        ['/student/internships', 'internships'],
        ['/student/resume', 'resume'],
        ['/student/career-milestones', 'milestones'],
        ['/student/career-tasks', 'tasks'],
      ]

      const results = await Promise.all(
        endpoints.map(async ([endpoint, key]) => {
          const response = await api.get(endpoint)
          return [key, response.data]
        })
      )

      const nextData = { ...emptyData }

      results.forEach(([key, value]) => {
        if (key === 'profile') {
          nextData.profile = value
        } else if (key === 'resume') {
          nextData.resume = value
        } else {
          nextData[key] = asArray(value)
        }
      })

      setData(nextData)
    } catch (err) {
      console.error('Career readiness loading error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load your career readiness information. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReadinessData()
  }, [fetchReadinessData])

  const analysis = useMemo(
    () => calculateReadiness(data),
    [data]
  )

  const readiness = getReadinessLabel(analysis.total)

  const learningPriorities = [
    ...data.learningGoals.map((goal) => goal.name),
    ...(data.profile?.studentProfile?.skillsToLearn
      ? data.profile.studentProfile.skillsToLearn
          .split(/[,;\n]/)
          .map((skill) => skill.trim())
          .filter(Boolean)
      : []),
  ]

  const uniquePriorities = [
    ...new Map(
      learningPriorities.map((item) => [
        item.toLowerCase(),
        item,
      ])
    ).values(),
  ]

  const suggestions = analysis.sections
    .filter((section) => section.score < section.maximum)
    .sort(
      (a, b) =>
        (a.score / a.maximum) - (b.score / b.maximum)
    )
    .slice(0, 3)

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl py-20 text-center">
        <RefreshCw className="mx-auto animate-spin text-blue-600" size={32} />
        <p className="mt-4 font-medium text-slate-700">
          Analyzing your career preparation...
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Collecting your saved profile, skills and experience.
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-1 text-red-600" size={22} />
          <div className="flex-1">
            <h2 className="font-bold text-red-800">
              Analysis could not be loaded
            </h2>
            <p className="mt-1 text-sm text-red-700">{error}</p>
            <button
              onClick={fetchReadinessData}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const careerGoal =
    data.profile?.studentProfile?.careerGoal || 'Career goal not set'

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            CAREER ANALYTICS
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Career Readiness Analyzer
          </h1>
          <p className="mt-2 text-slate-500">
            Understand your preparation and identify what to improve next.
          </p>
        </div>

        <button
          onClick={fetchReadinessData}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={17} />
          Refresh Analysis
        </button>
      </div>

      {/* MAIN SCORE */}
      <section className="grid gap-6 lg:grid-cols-5">

        <div className="rounded-2xl bg-slate-950 p-7 text-white lg:col-span-2">
          <div className="flex items-center gap-2 text-blue-300">
            <Activity size={19} />
            <span className="text-sm font-semibold">
              Overall Preparation Score
            </span>
          </div>

          <div className="mt-7 flex items-end gap-2">
            <span className="text-6xl font-bold">
              {analysis.total}
            </span>
            <span className="pb-2 text-xl text-slate-400">/100</span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-blue-400 transition-all"
              style={{ width: `${analysis.total}%` }}
            />
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-slate-300">
            <Target size={17} />
            Based on your saved student information
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-7 lg:col-span-3">
          <span className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${readiness.background} ${readiness.color}`}>
            {readiness.label}
          </span>

          <h2 className="mt-4 text-2xl font-bold text-slate-900">
            Your career preparation overview
          </h2>

          <p className="mt-3 leading-7 text-slate-600">
            {readiness.description}
          </p>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your career goal
            </p>
            <p className="mt-2 font-semibold text-slate-900">
              {careerGoal}
            </p>
          </div>
        </div>
      </section>

      {/* SCORE BREAKDOWN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="mb-7">
          <h2 className="text-xl font-bold text-slate-900">
            Readiness Breakdown
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            See how each part contributes to your overall score.
          </p>
        </div>

        <div className="space-y-6">
          {analysis.sections.map((section) => {
            const percentage = Math.round(
              (section.score / section.maximum) * 100
            )

            return (
              <div key={section.name}>
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {section.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {section.detail}
                    </p>
                  </div>

                  <p className="text-sm font-bold text-slate-700">
                    {section.score} / {section.maximum} points
                  </p>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* STUDENT STATISTICS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          icon={Target}
          label="Current Skills"
          value={data.skills.length}
          color="blue"
          link="/student/skills"
        />

        <StatCard
          icon={FolderKanban}
          label="Projects"
          value={data.projects.length}
          color="violet"
          link="/student/projects"
        />

        <StatCard
          icon={BriefcaseBusiness}
          label="Internships"
          value={data.internships.length}
          color="orange"
          link="/student/internships"
        />

        <StatCard
          icon={Route}
          label="Completed Tasks"
          value={data.tasks.filter((task) => task.completed).length}
          color="emerald"
          link="/student/roadmap"
        />

      </section>

      {/* SKILL ANALYSIS */}
      <section className="grid gap-6 lg:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <GraduationCap size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Your Skill Profile
              </h2>
              <p className="text-sm text-slate-500">
                Recorded proficiency levels
              </p>
            </div>
          </div>

          {data.skills.length === 0 ? (
            <EmptyState
              message="You have not added any skills yet."
              link="/student/skills"
              action="Add your skills"
            />
          ) : (
            <div className="mt-6 space-y-4">
              {data.skills.map((skill) => (
                <div key={skill.id} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-800">
                      {skill.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {skill.category}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {skill.level}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <BookOpen size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Skills to Develop
              </h2>
              <p className="text-sm text-slate-500">
                Your own recorded learning priorities
              </p>
            </div>
          </div>

          {uniquePriorities.length === 0 ? (
            <EmptyState
              message="You have not recorded any learning priorities."
              link="/student/skills"
              action="Add learning goals"
            />
          ) : (
            <div className="mt-6 flex flex-wrap gap-2">
              {uniquePriorities.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

      </section>

      {/* NEXT ACTIONS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
            <Sparkles size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Recommended Next Steps
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Based on the areas with the most room for improvement.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {suggestions.map((section) => {
            const links = {
              'Career Profile': '/student/profile',
              'Skills Development': '/student/skills',
              'Project Experience': '/student/projects',
              'Internship Experience': '/student/internships',
              'Resume & Portfolio': '/student/resume',
              'Career Roadmap Progress': '/student/roadmap',
            }

            return (
              <Link
                key={section.name}
                to={links[section.name]}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-200 hover:bg-blue-50/40"
              >
                <div className="flex items-start gap-3">
                  <Lightbulb className="mt-1 shrink-0 text-amber-500" size={19} />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Improve {section.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {section.detail}
                    </p>
                  </div>
                </div>
                <ArrowRight className="shrink-0 text-slate-400" size={19} />
              </Link>
            )
          })}

          {suggestions.length === 0 && (
            <div className="rounded-xl bg-emerald-50 p-5 text-emerald-800">
              <CheckCircle2 className="mb-2" size={24} />
              <p className="font-semibold">
                All readiness categories have reached their current maximum.
              </p>
              <p className="mt-1 text-sm">
                Continue updating your experience and learning progress.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* IMPORTANT SCORING NOTE */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 shrink-0 text-blue-700" size={20} />
          <div>
            <h3 className="font-semibold text-blue-900">
              How this score works
            </h3>
            <p className="mt-1 text-sm leading-6 text-blue-800">
              This is an indicative preparation score, not a prediction of
              employment or proof of job readiness. It measures the
              completeness and progress of your saved profile, skills,
              projects, internships, resume and roadmap. It does not yet
              compare your skills against a specific job's requirements.
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, link }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    violet: 'bg-violet-50 text-violet-700',
    orange: 'bg-orange-50 text-orange-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <Link
      to={link}
      className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}>
        <Icon size={21} />
      </div>
      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </Link>
  )
}

function EmptyState({ message, link, action }) {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center">
      <p className="text-sm text-slate-500">{message}</p>
      <Link
        to={link}
        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        {action}
        <ArrowRight size={16} />
      </Link>
    </div>
  )
}

export default CareerReadiness

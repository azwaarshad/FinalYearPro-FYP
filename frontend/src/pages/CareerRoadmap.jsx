
import { useState, useEffect } from 'react'
import {
  Map,
  Plus,
  CalendarDays,
  CheckCircle2,
  Circle,
  Trash2,
  Flag,
  ListTodo,
} from 'lucide-react'

const API_URL = 'http://localhost:3000'

function CareerRoadmap() {
  const [milestones, setMilestones] = useState([])
  const [tasks, setTasks] = useState([])

  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    semester: '',
    targetDate: '',
    description: '',
  })

  const [taskForm, setTaskForm] = useState({
    title: '',
    milestoneId: '',
    frequency: 'Weekly',
    dueDate: '',
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const token = sessionStorage.getItem('accessToken')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // Load milestones and tasks from the database
  const fetchRoadmap = async () => {
    try {
      if (!token) {
        throw new Error('Please log in again.')
      }

      const [milestoneResponse, taskResponse] = await Promise.all([
        fetch(`${API_URL}/student/career-milestones`, {
          headers,
        }),
        fetch(`${API_URL}/student/career-tasks`, {
          headers,
        }),
      ])

      const milestoneData = await milestoneResponse.json()
      const taskData = await taskResponse.json()

      if (!milestoneResponse.ok) {
        throw new Error(
          milestoneData.message || 'Unable to load milestones.'
        )
      }

      if (!taskResponse.ok) {
        throw new Error(
          taskData.message || 'Unable to load learning tasks.'
        )
      }

      setMilestones(milestoneData)
      setTasks(taskData)
    } catch (error) {
      setMessage(
        Array.isArray(error.message)
          ? error.message.join(', ')
          : error.message
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoadmap()
  }, [])

  // Add a career milestone
  const addMilestone = async (event) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/career-milestones`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title: milestoneForm.title.trim(),
            semester: milestoneForm.semester || null,
            targetDate: milestoneForm.targetDate || null,
            description: milestoneForm.description.trim(),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Unable to add milestone.'
        )
      }

      setMilestones((previous) => [data, ...previous])

      setMilestoneForm({
        title: '',
        semester: '',
        targetDate: '',
        description: '',
      })

      setMessage('Milestone added successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to add milestone.')
    } finally {
      setSaving(false)
    }
  }

  // Add a learning task
  const addTask = async (event) => {
    event.preventDefault()

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/career-tasks`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title: taskForm.title.trim(),
            milestoneId: taskForm.milestoneId
              ? Number(taskForm.milestoneId)
              : null,
            frequency: taskForm.frequency,
            dueDate: taskForm.dueDate || null,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Unable to add learning task.'
        )
      }

      setTasks((previous) => [data, ...previous])

      setTaskForm({
        title: '',
        milestoneId: '',
        frequency: 'Weekly',
        dueDate: '',
      })

      setMessage('Learning task added successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to add learning task.')
    } finally {
      setSaving(false)
    }
  }

  // Toggle milestone completion
  const toggleMilestone = async (id) => {
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/career-milestones/${id}/toggle`,
        {
          method: 'PATCH',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update milestone.'
        )
      }

      setMilestones((previous) =>
        previous.map((item) =>
          item.id === id ? data : item
        )
      )
    } catch (error) {
      setMessage(error.message || 'Unable to update milestone.')
    }
  }

  // Toggle task completion
  const toggleTask = async (id) => {
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/career-tasks/${id}/toggle`,
        {
          method: 'PATCH',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to update learning task.'
        )
      }

      setTasks((previous) =>
        previous.map((task) =>
          task.id === id ? data : task
        )
      )
    } catch (error) {
      setMessage(error.message || 'Unable to update learning task.')
    }
  }

  // Delete a milestone
  const deleteMilestone = async (id) => {
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/career-milestones/${id}`,
        {
          method: 'DELETE',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to delete milestone.'
        )
      }

      setMilestones((previous) =>
        previous.filter((item) => item.id !== id)
      )

      // Tasks remain, but their milestone association is removed.
      setTasks((previous) =>
        previous.map((task) =>
          task.milestoneId === id
            ? { ...task, milestoneId: null }
            : task
        )
      )

      setMessage('Milestone deleted successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to delete milestone.')
    }
  }

  // Delete a learning task
  const deleteTask = async (id) => {
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/student/career-tasks/${id}`,
        {
          method: 'DELETE',
          headers,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to delete learning task.'
        )
      }

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      )

      setMessage('Learning task deleted successfully.')
    } catch (error) {
      setMessage(error.message || 'Unable to delete learning task.')
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass = 'text-sm font-semibold text-slate-700'

  const completedMilestones = milestones.filter(
    (item) => item.completed
  ).length

  const completedTasks = tasks.filter(
    (item) => item.completed
  ).length

  // Format database dates for date display
  const formatDate = (date) => {
    if (!date) return ''

    return String(date).slice(0, 10)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* PAGE HEADER */}
      <div>
        <p className="text-sm font-semibold text-blue-600">
          CAREER DEVELOPMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          My Career Roadmap
        </h1>

        <p className="mt-2 text-slate-500">
          Plan your career journey, set milestones, and organize your learning
          activities.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <section className="grid gap-5 sm:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Flag size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Milestones completed
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {completedMilestones} / {milestones.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ListTodo size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Tasks completed
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {completedTasks} / {tasks.length}
              </h2>
            </div>
          </div>
        </div>

      </section>

      {loading && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
          Loading your career roadmap...
        </div>
      )}

      {/* ADD MILESTONE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Map size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Add a Career Milestone
            </h2>

            <p className="text-sm text-slate-500">
              Define an important goal in your career journey.
            </p>
          </div>
        </div>

        <form
          onSubmit={addMilestone}
          className="grid gap-5 sm:grid-cols-2"
        >

          <label className={labelClass}>
            Milestone Title *

            <input
              className={inputClass}
              value={milestoneForm.title}
              onChange={(event) =>
                setMilestoneForm({
                  ...milestoneForm,
                  title: event.target.value,
                })
              }
              placeholder="e.g. Complete a portfolio project"
              required
            />
          </label>

          <label className={labelClass}>
            Semester

            <select
              className={inputClass}
              value={milestoneForm.semester}
              onChange={(event) =>
                setMilestoneForm({
                  ...milestoneForm,
                  semester: event.target.value,
                })
              }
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
            Target Date

            <input
              className={inputClass}
              type="date"
              value={milestoneForm.targetDate}
              onChange={(event) =>
                setMilestoneForm({
                  ...milestoneForm,
                  targetDate: event.target.value,
                })
              }
            />
          </label>

          <label className={labelClass}>
            Description

            <input
              className={inputClass}
              value={milestoneForm.description}
              onChange={(event) =>
                setMilestoneForm({
                  ...milestoneForm,
                  description: event.target.value,
                })
              }
              placeholder="Describe what you want to achieve"
            />
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus size={18} />
              {saving ? 'Saving...' : 'Add Milestone'}
            </button>
          </div>

        </form>
      </section>

      {/* CAREER MILESTONES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6">
          <h2 className="font-bold text-slate-900">
            Career Milestones
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track the important stages of your development.
          </p>
        </div>

        {milestones.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center">

            <Flag className="mx-auto text-slate-300" size={35} />

            <p className="mt-3 font-medium text-slate-600">
              No milestones created yet
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Add your first career milestone using the form above.
            </p>

          </div>
        ) : (
          <div className="space-y-4">

            {milestones.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 sm:flex-row sm:items-start"
              >

                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={() => toggleMilestone(item.id)}
                    aria-label="Toggle milestone completion"
                    className="mt-1 shrink-0"
                  >
                    {item.completed ? (
                      <CheckCircle2
                        className="text-emerald-600"
                        size={22}
                      />
                    ) : (
                      <Circle
                        className="text-slate-300"
                        size={22}
                      />
                    )}
                  </button>

                  <div>

                    <h3
                      className={`font-semibold ${
                        item.completed
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">

                      {item.semester && (
                        <span>Semester {item.semester}</span>
                      )}

                      {item.targetDate && (
                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(item.targetDate)}
                        </span>
                      )}

                      <span>
                        {item.completed ? 'Completed' : 'In progress'}
                      </span>

                    </div>

                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteMilestone(item.id)}
                  aria-label="Delete milestone"
                  className="self-end rounded-lg p-2 text-red-500 hover:bg-red-50 sm:self-auto"
                >
                  <Trash2 size={18} />
                </button>

              </div>
            ))}

          </div>
        )}
      </section>

      {/* ADD LEARNING TASK */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <ListTodo size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Add a Learning Task
            </h2>

            <p className="text-sm text-slate-500">
              Break your career goals into smaller activities.
            </p>
          </div>

        </div>

        <form onSubmit={addTask} className="grid gap-5 sm:grid-cols-2">

          <label className={labelClass}>
            Task Name *

            <input
              className={inputClass}
              value={taskForm.title}
              onChange={(event) =>
                setTaskForm({
                  ...taskForm,
                  title: event.target.value,
                })
              }
              placeholder="Enter a learning task"
              required
            />
          </label>

          <label className={labelClass}>
            Related Milestone

            <select
              className={inputClass}
              value={taskForm.milestoneId}
              onChange={(event) =>
                setTaskForm({
                  ...taskForm,
                  milestoneId: event.target.value,
                })
              }
            >
              <option value="">No linked milestone</option>

              {milestones.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Task Frequency

            <select
              className={inputClass}
              value={taskForm.frequency}
              onChange={(event) =>
                setTaskForm({
                  ...taskForm,
                  frequency: event.target.value,
                })
              }
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="One-time">One-time</option>
            </select>
          </label>

          <label className={labelClass}>
            Due Date

            <input
              className={inputClass}
              type="date"
              value={taskForm.dueDate}
              onChange={(event) =>
                setTaskForm({
                  ...taskForm,
                  dueDate: event.target.value,
                })
              }
            />
          </label>

          <div className="sm:col-span-2">

            <button
              type="submit"
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Plus size={18} />
              {saving ? 'Saving...' : 'Add Task'}
            </button>

          </div>

        </form>
      </section>

      {/* MY LEARNING TASKS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

        <div className="mb-6">

          <h2 className="font-bold text-slate-900">
            My Learning Tasks
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Mark tasks as complete as you make progress.
          </p>

        </div>

        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center">

            <ListTodo className="mx-auto text-slate-300" size={35} />

            <p className="mt-3 font-medium text-slate-600">
              No learning tasks added yet
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Your weekly and monthly tasks will appear here.
            </p>

          </div>
        ) : (
          <div className="space-y-3">

            {tasks.map((task) => {
              const linkedMilestone = milestones.find(
                (item) => item.id === task.milestoneId
              )

              return (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                >

                  <div className="flex items-start gap-3">

                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label="Toggle task completion"
                      className="mt-1 shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2
                          className="text-emerald-600"
                          size={21}
                        />
                      ) : (
                        <Circle
                          className="text-slate-300"
                          size={21}
                        />
                      )}
                    </button>

                    <div>

                      <h3
                        className={`font-semibold ${
                          task.completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">

                        <span>{task.frequency}</span>

                        {task.dueDate && (
                          <span>
                            Due: {formatDate(task.dueDate)}
                          </span>
                        )}

                        {linkedMilestone && (
                          <span>
                            Milestone: {linkedMilestone.title}
                          </span>
                        )}

                      </div>

                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                    className="self-end rounded-lg p-2 text-red-500 hover:bg-red-50 sm:self-auto"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              )
            })}

          </div>
        )}

      </section>

      {/* STATUS MESSAGE */}
      {message && (
        <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </p>
      )}

    </div>
  )
}

export default CareerRoadmap

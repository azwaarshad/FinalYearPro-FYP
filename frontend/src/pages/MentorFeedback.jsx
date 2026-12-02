
import { useEffect, useState } from 'react'
import {
  MessageSquareText,
  Send,
  UserRound,
  Lightbulb,
  ClipboardList,
} from 'lucide-react'
import api from '../services/api'

export default function MentorFeedback() {
  const [student, setStudent] = useState('')
  const [category, setCategory] = useState('General Guidance')
  const [feedback, setFeedback] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)

  const loadFeedbackHistory = async () => {
    try {
      setHistoryLoading(true)
      const response = await api.get('/feedback/mentor')
      setHistory(response.data)
    } catch (error) {
      console.error('Feedback history error:', error)
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    loadFeedbackHistory()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!student.trim() || !feedback.trim()) {
      setMessage('Please enter a student identifier and feedback.')
      return
    }

    try {
      setLoading(true)
      setMessage('')

      await api.post('/feedback', {
        studentIdentifier: student.trim(),
        category,
        feedback: feedback.trim(),
        recommendedSteps: recommendation.trim(),
      })

      setMessage('Feedback successfully submitted and saved!')
      setStudent('')
      setCategory('General Guidance')
      setFeedback('')
      setRecommendation('')

      await loadFeedbackHistory()
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to submit feedback. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-indigo-600">
          MENTOR WORKSPACE
        </p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Feedback & Guidance
        </h1>
        <p className="mt-2 text-gray-500">
          Guide assigned students with constructive feedback and recommendations.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <MessageSquareText size={22} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Provide Student Feedback
              </h2>
              <p className="text-sm text-gray-500">
                Submit feedback directly to your assigned student.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Student Identifier
              </label>
              <input
                type="text"
                value={student}
                onChange={(e) => setStudent(e.target.value)}
                placeholder="Enter assigned student's email or ID"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-1 text-xs text-gray-400">
                Only students assigned to you can receive feedback.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Feedback Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option>General Guidance</option>
                <option>Technical Skills</option>
                <option>Academic Performance</option>
                <option>Career Readiness</option>
                <option>Project Development</option>
                <option>Communication Skills</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Feedback
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write constructive feedback for the student..."
                rows={5}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Recommended Next Steps
              </label>
              <textarea
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                placeholder="Suggest skills, tasks, projects, or improvements..."
                rows={4}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {message && (
              <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={17} />
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="w-fit rounded-xl bg-purple-50 p-3 text-purple-600">
              <Lightbulb size={22} />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Guidance Principles
            </h3>
            <ul className="mt-3 space-y-3 text-sm leading-6 text-gray-500">
              <li>• Give clear and constructive feedback.</li>
              <li>• Identify specific improvement areas.</li>
              <li>• Recommend achievable next steps.</li>
              <li>• Connect guidance with career goals.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="w-fit rounded-xl bg-green-50 p-3 text-green-600">
              <ClipboardList size={22} />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Feedback History
            </h3>

            {historyLoading ? (
              <p className="mt-3 text-sm text-gray-500">
                Loading feedback history...
              </p>
            ) : history.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-gray-500">
                No feedback has been submitted yet.
              </p>
            ) : (
              <div className="mt-4 max-h-96 space-y-4 overflow-y-auto">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <UserRound size={16} className="text-indigo-600" />
                      <p className="text-sm font-semibold text-gray-900">
                        {item.student?.user?.fullName || 'Student'}
                      </p>
                    </div>

                    <p className="mt-2 text-xs font-medium text-indigo-600">
                      {item.category}
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                      {item.feedback}
                    </p>

                    {item.recommendedSteps && (
                      <div className="mt-3 border-t border-gray-200 pt-3">
                        <p className="text-xs font-semibold text-gray-700">
                          Recommended Next Steps
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">
                          {item.recommendedSteps}
                        </p>
                      </div>
                    )}

                    <p className="mt-3 text-xs text-gray-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

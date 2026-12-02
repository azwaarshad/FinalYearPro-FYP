
import { useEffect, useState } from 'react'
import { MessageSquareText, Lightbulb, ClipboardList } from 'lucide-react'
import api from '../services/api'

export default function StudentFeedback() {
  const [feedbackList, setFeedbackList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const response = await api.get('/feedback/student')
        setFeedbackList(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load mentor feedback.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadFeedback()
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-blue-600">
          STUDENT WORKSPACE
        </p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Mentor Feedback
        </h1>
        <p className="mt-2 text-gray-500">
          Review guidance and recommendations shared by your mentors.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <MessageSquareText size={22} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Feedback Received
            </h2>
            <p className="text-sm text-gray-500">
              Your mentor's feedback and career guidance.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading mentor feedback...
          </p>
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        ) : feedbackList.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquareText
              size={40}
              className="mx-auto text-gray-300"
            />
            <h3 className="mt-4 font-semibold text-gray-800">
              No feedback received yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Feedback from your assigned mentors will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {feedbackList.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {item.mentor?.user?.fullName || 'Your Mentor'}
                    </p>
                    <p className="mt-1 text-sm text-blue-600">
                      {item.category}
                    </p>
                  </div>

                  <span className="text-xs text-gray-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-5">
                  <h3 className="font-medium text-gray-800">
                    Mentor Feedback
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                    {item.feedback}
                  </p>
                </div>

                {item.recommendedSteps && (
                  <div className="mt-5 rounded-xl bg-blue-50 p-4">
                    <div className="flex items-center gap-2">
                      <Lightbulb size={18} className="text-blue-600" />
                      <h3 className="font-semibold text-gray-800">
                        Recommended Next Steps
                      </h3>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                      {item.recommendedSteps}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

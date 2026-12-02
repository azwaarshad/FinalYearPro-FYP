
import { useEffect, useState } from 'react'
import {
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Award,
  Target,
  Lightbulb,
  TrendingUp,
  History,
  ArrowRight,
  RotateCcw,
} from 'lucide-react'
import api from '../services/api'

function MockInterview() {
  const [view, setView] = useState('setup')
  const [jobRole, setJobRole] = useState('')
  const [interviewType, setInterviewType] = useState('Technical')
  const [difficulty, setDifficulty] = useState('Medium')
  const [totalQuestions, setTotalQuestions] = useState(5)

  const [interview, setInterview] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [history, setHistory] = useState([])
  const [report, setReport] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const response = await api.get('/interviews')
      setHistory(response.data)
    } catch (err) {
      console.error('Unable to load interview history:', err)
    }
  }

  const handleStartInterview = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await api.post('/interviews', {
        jobRole,
        interviewType,
        difficulty,
        totalQuestions: Number(totalQuestions),
      })

      setInterview(response.data)
      setQuestions(response.data.questions || [])
      setCurrentIndex(0)
      setAnswer('')
      setReport(null)
      setView('interview')
      await loadHistory()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to start interview. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setError('Please enter your answer before submitting.')
      return
    }

    setError('')
    setLoading(true)

    try {
      const question = questions[currentIndex]

      const answerResponse = await api.patch(
        `/interviews/${interview.id}/questions/${question.id}/answer`,
        { answer }
      )

      const updatedQuestion = answerResponse.data

      const evaluationResponse = await api.post(
        `/interviews/${interview.id}/questions/${question.id}/evaluate`
      )

      const updatedQuestions = questions.map((item) =>
        item.id === question.id
          ? {
              ...updatedQuestion,
              ...evaluationResponse.data,
            }
          : item
      )

      setQuestions(updatedQuestions)
      setAnswer('')
      setSuccess('Your answer has been evaluated successfully.')
      setView('evaluation')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to submit or evaluate your answer.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((previous) => previous + 1)
      setAnswer('')
      setError('')
      setSuccess('')
      setView('interview')
    } else {
      handleCompleteInterview()
    }
  }

  const handleCompleteInterview = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.post(
        `/interviews/${interview.id}/complete`
      )

      setReport(response.data)
      setView('report')
      await loadHistory()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to complete interview.'
      )
    } finally {
      setLoading(false)
    }
  }

  const openInterviewHistory = async (interviewId) => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(`/interviews/${interviewId}`)
      const selectedInterview = response.data

      setInterview(selectedInterview)
      setQuestions(selectedInterview.questions || [])
      setCurrentIndex(0)
      setReport(selectedInterview)

      setView(
        selectedInterview.status === 'COMPLETED'
          ? 'report'
          : 'history-detail'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load interview details.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getEvaluation = (question) => {
    try {
      return question.evaluation
        ? JSON.parse(question.evaluation)
        : null
    } catch {
      return null
    }
  }

  const resetInterview = () => {
    setView('setup')
    setInterview(null)
    setQuestions([])
    setCurrentIndex(0)
    setAnswer('')
    setReport(null)
    setError('')
    setSuccess('')
    setJobRole('')
    setInterviewType('Technical')
    setDifficulty('Medium')
    setTotalQuestions(5)
    loadHistory()
  }

  const overallReport = (() => {
    try {
      return report?.overallFeedback
        ? JSON.parse(report.overallFeedback)
        : null
    } catch {
      return null
    }
  })()

  const currentQuestion = questions[currentIndex]

  const currentEvaluation = currentQuestion
    ? getEvaluation(currentQuestion)
    : null

  const errorMessage = (message) => (
    <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
      {message}
    </div>
  )

  const StatCard = ({ icon: Icon, label, value }) => (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={20} />
      </div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-blue-600" size={27} />
            <h1 className="text-2xl font-bold text-slate-900">
              AI Mock Interviews
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Practise interviews, evaluate your answers and improve your career readiness.
          </p>
        </div>

        {view !== 'setup' && (
          <button
            onClick={resetInterview}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            New Interview
          </button>
        )}
      </div>

      {error && errorMessage(error)}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* INTERVIEW SETUP */}

      {view === 'setup' && (
        <>
          <div className="grid gap-5 lg:grid-cols-3">

            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white lg:col-span-2">
              <BrainCircuit size={34} />

              <h2 className="mt-5 text-2xl font-bold">
                Prepare for your next interview
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                Practise with locally powered AI. Get role-specific questions,
                answer evaluations and actionable recommendations.
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-xs">
                <span className="rounded-full bg-white/15 px-3 py-2">
                  AI-generated questions
                </span>

                <span className="rounded-full bg-white/15 px-3 py-2">
                  Personalised evaluation
                </span>

                <span className="rounded-full bg-white/15 px-3 py-2">
                  Performance reports
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-sm font-medium text-slate-500">
                Your interview activity
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {history.length}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Total interview attempts
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  Your results are saved to your student account.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

            <h2 className="text-lg font-bold text-slate-900">
              Set up your interview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose your preferred interview settings.
            </p>

            <form
              onSubmit={handleStartInterview}
              className="mt-6 space-y-5"
            >

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Job Role
                </label>

                <input
                  value={jobRole}
                  onChange={(event) => setJobRole(event.target.value)}
                  placeholder="e.g. React.js Developer"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Interview Type
                  </label>

                  <select
                    value={interviewType}
                    onChange={(event) => setInterviewType(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="Technical">Technical</option>
                    <option value="Behavioral">Behavioral</option>
                    <option value="HR">HR</option>
                    <option value="Mixed">Mixed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Difficulty
                  </label>

                  <select
                    value={difficulty}
                    onChange={(event) => setDifficulty(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Number of Questions
                </label>

                <select
                  value={totalQuestions}
                  onChange={(event) => setTotalQuestions(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 sm:w-1/2"
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                  <option value={20}>20 Questions</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Generating AI Questions...
                  </>
                ) : (
                  <>
                    Start Mock Interview
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>
          </div>
        </>
      )}

      {/* INTERVIEW QUESTIONS */}

      {view === 'interview' && currentQuestion && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                {interview?.jobRole}
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Interview Session
              </h2>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <div className="mt-8 rounded-xl bg-slate-50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              AI Interview Question
            </p>

            <h3 className="mt-3 text-lg font-semibold leading-8 text-slate-900">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="mt-6">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Your Answer
            </label>

            <textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              rows={7}
              placeholder="Write your answer here..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-slate-400">
              Write a clear and detailed answer. Your AI evaluator will review it.
            </p>
          </div>

          <button
            onClick={handleSubmitAnswer}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Evaluating Answer...
              </>
            ) : (
              <>
                Submit & Evaluate Answer
                <ArrowRight size={18} />
              </>
            )}
          </button>

        </div>
      )}

      {/* INDIVIDUAL ANSWER EVALUATION */}

      {view === 'evaluation' && currentQuestion && currentEvaluation && (
        <div className="space-y-5">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

            <p className="text-sm font-semibold text-blue-600">
              Question {currentIndex + 1}
            </p>

            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {currentQuestion.question}
            </h2>

            <div className="mt-6 flex flex-wrap items-center gap-5">

              <div className="flex h-24 w-24 flex-col items-center justify-center rounded-2xl bg-blue-50">
                <p className="text-3xl font-bold text-blue-700">
                  {currentQuestion.score}/10
                </p>

                <p className="text-xs text-blue-600">
                  Your score
                </p>
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  AI Evaluation
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Your answer has been evaluated.
                </p>
              </div>

            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              {
                title: 'Relevance',
                value: currentEvaluation.relevance,
                icon: Target,
              },
              {
                title: 'Technical Accuracy',
                value: currentEvaluation.technicalAccuracy,
                icon: CheckCircle2,
              },
              {
                title: 'Strengths',
                value: currentEvaluation.strengths,
                icon: Award,
              },
              {
                title: 'Areas to Improve',
                value: currentEvaluation.weaknesses,
                icon: AlertCircle,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="mb-3 flex items-center gap-2">
                  <item.icon size={19} className="text-blue-600" />

                  <h3 className="font-semibold text-slate-900">
                    {item.title}
                  </h3>
                </div>

                <p className="text-sm leading-6 text-slate-600">
                  {item.value}
                </p>
              </div>
            ))}

          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
            <div className="flex items-center gap-2 font-semibold text-blue-900">
              <Lightbulb size={20} />
              Suggested Improved Answer
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-blue-900">
              {currentEvaluation.improvedAnswer}
            </p>
          </div>

          <button
            onClick={handleNextQuestion}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : currentIndex === questions.length - 1 ? (
              'Generate Final Report'
            ) : (
              'Next Question'
            )}

            <ArrowRight size={18} />
          </button>

        </div>
      )}

      {/* FINAL PERFORMANCE REPORT */}

      {view === 'report' && report && (
        <div className="space-y-5">

          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-7 text-white sm:p-9">

            <div className="flex items-center gap-3">
              <Award size={30} />

              <div>
                <p className="text-sm text-blue-100">
                  Interview Completed
                </p>

                <h2 className="text-2xl font-bold">
                  Performance Report
                </h2>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-end gap-8">

              <div>
                <p className="text-sm text-blue-100">
                  Overall Score
                </p>

                <p className="mt-1 text-5xl font-bold">
                  {Number(report.totalScore || 0).toFixed(2)}
                  <span className="text-2xl text-blue-100">/10</span>
                </p>
              </div>

              <div className="pb-1">
                <p className="text-sm text-blue-100">
                  Job Role
                </p>

                <p className="font-semibold">
                  {report.jobRole}
                </p>
              </div>

            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">

            <StatCard
              icon={BriefcaseBusiness}
              label="Questions"
              value={report.questions?.length || questions.length}
            />

            <StatCard
              icon={Target}
              label="Average Score"
              value={`${Number(report.totalScore || 0).toFixed(2)}/10`}
            />

            <StatCard
              icon={TrendingUp}
              label="Difficulty"
              value={report.difficulty}
            />

          </div>

          {/* OVERALL AI FEEDBACK */}

          {overallReport && (
            <div className="grid gap-4 sm:grid-cols-2">

              {[
                {
                  title: 'Overall Feedback',
                  value: overallReport.overallFeedback,
                },
                {
                  title: 'Your Strengths',
                  value: overallReport.strengths,
                },
                {
                  title: 'Areas to Improve',
                  value: overallReport.weaknesses,
                },
                {
                  title: 'Recommendations',
                  value: overallReport.recommendations,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="font-semibold text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {item.value}
                  </p>
                </div>
              ))}

            </div>
          )}

          {/* QUESTION-WISE PERFORMANCE */}

          <div className="rounded-xl border border-slate-200 bg-white p-6">

            <h3 className="font-bold text-slate-900">
              Question-wise Performance
            </h3>

            <div className="mt-4 space-y-5">

              {report.questions?.map((question, index) => {
                const evaluation = getEvaluation(question)

                return (
                  <div
                    key={question.id}
                    className="rounded-xl bg-slate-50 p-5"
                  >

                    {/* QUESTION AND SCORE */}

                    <div className="flex items-start justify-between gap-3">

                      <p className="text-sm font-semibold text-slate-800">
                        {index + 1}. {question.question}
                      </p>

                      <span className="shrink-0 rounded-lg bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">
                        {question.score}/10
                      </span>

                    </div>

                    {/* ORIGINAL STUDENT ANSWER */}

                    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">

                      <h4 className="text-sm font-semibold text-slate-800">
                        Your Original Answer
                      </h4>

                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                        {question.answer || 'No answer submitted.'}
                      </p>

                    </div>

                    {/* AI EVALUATION */}

                    {evaluation && (
                      <>

                        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">

                          <h4 className="text-sm font-semibold text-slate-800">
                            AI Evaluation
                          </h4>

                          <div className="mt-3 space-y-3 text-sm leading-6 text-slate-600">

                            <p>
                              <strong>Relevance:</strong>{' '}
                              {evaluation.relevance}
                            </p>

                            <p>
                              <strong>Technical Accuracy:</strong>{' '}
                              {evaluation.technicalAccuracy}
                            </p>

                            <p>
                              <strong>Strengths:</strong>{' '}
                              {evaluation.strengths}
                            </p>

                            <p>
                              <strong>Areas to Improve:</strong>{' '}
                              {evaluation.weaknesses}
                            </p>

                          </div>
                        </div>

                        {/* AI IMPROVED ANSWER */}

                        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">

                          <h4 className="text-sm font-semibold text-blue-900">
                            Suggested Improved Answer
                          </h4>

                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-blue-900">
                            {evaluation.improvedAnswer || question.improvementTips}
                          </p>

                        </div>

                      </>
                    )}

                  </div>
                )
              })}

            </div>
          </div>

          <button
            onClick={resetInterview}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RotateCcw size={17} />
            Start Another Interview
          </button>

        </div>
      )}

      {/* INCOMPLETE INTERVIEW HISTORY */}

      {view === 'history-detail' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Interview in Progress
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            This interview has not been completed. You can review its saved answers here.
          </p>

          <div className="mt-5 space-y-4">

            {questions.map((question, index) => (
              <div
                key={question.id}
                className="rounded-xl bg-slate-50 p-4"
              >

                <p className="font-medium text-slate-800">
                  {index + 1}. {question.question}
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                  {question.answer || 'No answer submitted yet.'}
                </p>

              </div>
            ))}

          </div>
        </div>
      )}

      {/* INTERVIEW HISTORY */}

      {view === 'setup' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">

          <div className="mb-5 flex items-center gap-2">
            <History size={20} className="text-blue-600" />

            <h2 className="text-lg font-bold text-slate-900">
              Interview History
            </h2>
          </div>

          {history.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              You haven't completed any mock interviews yet.
            </p>
          ) : (
            <div className="space-y-3">

              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => openInterviewHistory(item.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/40"
                >

                  <div>
                    <p className="font-semibold text-slate-800">
                      {item.jobRole}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.interviewType} · {item.difficulty} ·{' '}
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === 'COMPLETED'
                          ? 'bg-green-50 text-green-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.status}
                    </span>

                    {item.totalScore !== null && (
                      <span className="text-sm font-bold text-blue-700">
                        {item.totalScore}/10
                      </span>
                    )}

                    <ArrowRight size={17} className="text-slate-400" />

                  </div>

                </button>
              ))}

            </div>
          )}

        </div>
      )}

    </div>
  )
}

export default MockInterview

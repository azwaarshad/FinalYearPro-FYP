
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Mail, ArrowRight } from 'lucide-react'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('Password recovery will be enabled after backend integration.')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">

      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-8 sm:p-12 max-w-md w-full">

        <Link to="/" className="flex items-center justify-center gap-2 mb-10">
          <GraduationCap className="text-blue-600" size={32}/>
          <span className="text-xl font-bold">
            FinalYear<span className="text-blue-600">Pro</span>
          </span>
        </Link>

        <div className="text-center mb-8">
          <div className="bg-blue-50 text-blue-600 w-16 h-16 flex items-center justify-center rounded-2xl mx-auto mb-5">
            <Mail size={29}/>
          </div>

          <h1 className="text-2xl font-bold mb-3">
            Forgot Password?
          </h1>

          <p className="text-slate-500 text-sm leading-relaxed">
            Enter your registered email address to begin
            the password recovery process.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Email Address
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {message && (
            <div role="status" className="bg-blue-50 text-blue-700 rounded-lg p-3 text-sm">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            Continue
            <ArrowRight size={18}/>
          </button>

        </form>

        <div className="text-center mt-7">
          <Link to="/login" className="text-blue-600 text-sm font-semibold hover:underline">
            Back to Login
          </Link>
        </div>

      </div>
    </div>
  )
}

export default ForgotPassword

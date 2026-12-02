import {
  ArrowRight,
  GraduationCap,
  Target,
  BookOpen,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Users,
  CheckCircle2,
  Menu,
  X
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { useState } from 'react'

function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  const features = [
    {
      icon: Target,
      title: 'Personalized Career Roadmap',
      description: 'Build a structured career journey according to your interests, skills and goals.'
    },
    {
      icon: BookOpen,
      title: 'Smart Learning Recommendations',
      description: 'Discover the skills, technologies and certifications you should learn next.'
    },
    {
      icon: ChartNoAxesCombined,
      title: 'Progress Tracking',
      description: 'Monitor your academic progress, projects and professional development.'
    },
    {
      icon: BriefcaseBusiness,
      title: 'Industry Connection',
      description: 'Connect your skills with real-world industry requirements and opportunities.'
    }
  ]

  const steps = [
    'Create your professional profile',
    'Discover your career interests',
    'Follow your personalized roadmap',
    'Build your professional portfolio'
  ]

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          <Link to="/" className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-xl">
              <GraduationCap className="text-white" size={25} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              FinalYear<span className="text-blue-600">Pro</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-blue-600">Home</a>
            <a href="#features" className="hover:text-blue-600">Features</a>
            <a href="#about" className="hover:text-blue-600">About</a>
            <a href="#how-it-works" className="hover:text-blue-600">How It Works</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login"
              className="px-5 py-2.5 font-semibold text-slate-700 hover:text-blue-600">
              Login
            </Link>

            <Link to="/signup"
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">
              Get Started
            </Link>
          </div>

          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>

        {menuOpen && (
          <div className="md:hidden px-6 pb-5 flex flex-col gap-4 bg-white">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="text-blue-600 font-semibold">Create Account</Link>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section id="home" className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32 grid md:grid-cols-2 gap-14 items-center">

          <div>
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-full text-sm mb-7">
              <Target size={16} />
              Your Career Journey Starts Here
            </div>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-7">
              From University
              <span className="text-blue-500"> to Industry.</span>
              <br />
              With a Clear Roadmap.
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed mb-9 max-w-xl">
              FinalYearPro helps university students build the right
              skills, track their progress and prepare for real-world
              career opportunities.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/signup"
                className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 px-7 py-4 rounded-xl font-semibold">
                Create Your Account
                <ArrowRight size={19} />
              </Link>

              <a href="#features"
                className="border border-slate-600 hover:border-white px-7 py-4 rounded-xl font-semibold">
                Explore Features
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-400" />
                Personalized Roadmaps
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-400" />
                Industry Alignment
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-blue-600/20 blur-3xl rounded-full" />

            <div className="relative bg-slate-900 border border-slate-700 rounded-3xl p-7 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <p className="text-slate-400 text-sm">Career Development</p>
                  <h3 className="text-xl font-bold mt-1">Your Roadmap</h3>
                </div>
                <GraduationCap size={32} className="text-blue-400" />
              </div>

              {steps.map((step, index) => (
                <div key={step} className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
                    {index + 1}
                  </div>

                  <div className="flex-1">
                    <p className="font-medium">{step}</p>
                    <div className="h-1.5 bg-slate-700 rounded-full mt-3">
                      <div className="h-1.5 bg-blue-500 rounded-full"
                        style={{ width: `${(index + 1) * 25}%` }} />
                    </div>
                  </div>
                </div>
              ))}

              <div className="border-t border-slate-700 pt-5 mt-5">
                <p className="text-sm text-slate-400">
                  A structured journey towards professional readiness.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">

          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm mb-3">
              Platform Features
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-5">
              Everything You Need to Build Your Career
            </h2>
            <p className="text-slate-500 leading-relaxed">
              One platform to manage your learning journey,
              professional development and industry readiness.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <div key={feature.title}
                  className="border border-slate-200 rounded-2xl p-7 hover:shadow-xl hover:-translate-y-1 transition duration-300">

                  <div className="bg-blue-50 text-blue-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                    <Icon size={27} />
                  </div>

                  <h3 className="font-bold text-lg mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-slate-500 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>

        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="bg-slate-50 py-24 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <div>
            <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm mb-4">
              About FinalYearPro
            </p>

            <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-6">
              Your University Journey Should Prepare You for Your Career.
            </h2>

            <p className="text-slate-600 leading-relaxed">
              FinalYearPro connects students, mentors and industry
              partners through a structured career development
              platform. It helps students understand what to learn,
              when to learn it and how to become industry-ready.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-9 shadow-sm">
            <div className="grid grid-cols-2 gap-7">
              <div>
                <GraduationCap className="text-blue-600 mb-4" size={32} />
                <h3 className="font-bold mb-2">Students</h3>
                <p className="text-sm text-slate-500">Plan and develop their careers.</p>
              </div>

              <div>
                <Users className="text-blue-600 mb-4" size={32} />
                <h3 className="font-bold mb-2">Mentors</h3>
                <p className="text-sm text-slate-500">Guide and monitor student progress.</p>
              </div>

              <div>
                <BriefcaseBusiness className="text-blue-600 mb-4" size={32} />
                <h3 className="font-bold mb-2">Industry</h3>
                <p className="text-sm text-slate-500">Define skills and opportunities.</p>
              </div>

              <div>
                <Target className="text-blue-600 mb-4" size={32} />
                <h3 className="font-bold mb-2">Career Goals</h3>
                <p className="text-sm text-slate-500">Move towards professional readiness.</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-6xl mx-auto text-center">

          <p className="text-blue-600 font-semibold uppercase tracking-widest text-sm mb-4">
            Getting Started
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mb-14">
            Start Building Your Future in Four Steps
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={step}>
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold mx-auto mb-5">
                  {index + 1}
                </div>
                <h3 className="font-semibold">{step}</h3>
              </div>
            ))}
          </div>

          <Link to="/signup"
            className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold mt-14">
            Get Started Today
            <ArrowRight size={19} />
          </Link>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-white py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-5">

          <div className="flex items-center gap-2">
            <GraduationCap className="text-blue-400" size={27} />
            <span className="text-xl font-bold">
              FinalYear<span className="text-blue-400">Pro</span>
            </span>
          </div>

          <p className="text-slate-400 text-sm text-center">
            Smart Career Roadmap & Industry Liaison System
          </p>

          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} FinalYearPro
          </p>

        </div>
      </footer>

    </div>
  )
}

export default Home



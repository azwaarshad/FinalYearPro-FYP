
import { useEffect, useState } from 'react'
import {
  FileText,
  FileDown,
  User,
  GraduationCap,
  BriefcaseBusiness,
  Award,
  Globe,
  Plus,
  Trash2,
  Save,
  Upload,
  Download,
  X,
} from 'lucide-react'

const API_URL = 'http://localhost:3000/student'

const emptyPersonal = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  headline: '',
  summary: '',
  linkedIn: '',
  github: '',
  portfolio: '',
}

const emptyEducation = {
  institution: '',
  degree: '',
  startYear: '',
  endYear: '',
  details: '',
}

const emptyExperience = {
  organization: '',
  position: '',
  startDate: '',
  endDate: '',
  description: '',
}

const emptyCertification = {
  name: '',
  issuer: '',
  issueDate: '',
  credentialLink: '',
}

const formatDate = (value) => {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function StudentResume() {
  const [personal, setPersonal] = useState(emptyPersonal)

  const [education, setEducation] = useState([])
  const [experience, setExperience] = useState([])
  const [certifications, setCertifications] = useState([])

  const [resumeFile, setResumeFile] = useState(null)
  const [savedFileName, setSavedFileName] = useState('')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [generating, setGenerating] = useState(false)

  const [educationForm, setEducationForm] = useState(emptyEducation)
  const [experienceForm, setExperienceForm] = useState(emptyExperience)
  const [certificationForm, setCertificationForm] =
    useState(emptyCertification)

  const token = sessionStorage.getItem('accessToken')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass = 'text-sm font-semibold text-slate-700'

  // ==========================================
  // LOAD SAVED RESUME
  // ==========================================

  useEffect(() => {
    const loadResume = async () => {
      try {
        if (!token) {
          throw new Error('Please log in again to continue.')
        }

        const response = await fetch(`${API_URL}/resume`, {
          headers,
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load resume.')
        }

        if (data) {
          setPersonal({
            fullName: data.fullName || '',
            email: data.email || '',
            phone: data.phone || '',
            location: data.location || '',
            headline: data.headline || '',
            summary: data.summary || '',
            linkedIn: data.linkedIn || '',
            github: data.github || '',
            portfolio: data.portfolio || '',
          })

          setEducation(
            (data.education || []).map((item) => ({
              ...item,
              startYear: item.startYear ?? '',
              endYear: item.endYear ?? '',
            })),
          )

          setExperience(
            (data.experience || []).map((item) => ({
              ...item,
              startDate: formatDate(item.startDate),
              endDate: formatDate(item.endDate),
            })),
          )

          setCertifications(
            (data.certifications || []).map((item) => ({
              ...item,
              issueDate: formatDate(item.issueDate),
            })),
          )

          setSavedFileName(data.resumeFileName || '')
        }
      } catch (error) {
        setMessage(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadResume()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ==========================================
  // UPDATE PERSONAL DETAILS
  // ==========================================

  const updatePersonal = (event) => {
    const { name, value } = event.target

    setPersonal((previous) => ({
      ...previous,
      [name]: value,
    }))

    setMessage('')
  }

  // ==========================================
  // ADD EDUCATION
  // ==========================================

  const addEducation = (event) => {
    event.preventDefault()

    if (
      !educationForm.institution.trim() ||
      !educationForm.degree.trim()
    ) {
      setMessage('Enter the institution and degree first.')
      return
    }

    setEducation((previous) => [
      ...previous,
      { ...educationForm, id: `temp-${Date.now()}` },
    ])

    setEducationForm({ ...emptyEducation })
    setMessage('Education entry added. Click Save Resume to store it.')
  }

  // ==========================================
  // ADD EXPERIENCE
  // ==========================================

  const addExperience = (event) => {
    event.preventDefault()

    if (
      !experienceForm.organization.trim() ||
      !experienceForm.position.trim()
    ) {
      setMessage('Enter the organization and position first.')
      return
    }

    setExperience((previous) => [
      ...previous,
      { ...experienceForm, id: `temp-${Date.now()}` },
    ])

    setExperienceForm({ ...emptyExperience })
    setMessage('Experience entry added. Click Save Resume to store it.')
  }

  // ==========================================
  // ADD CERTIFICATION
  // ==========================================

  const addCertification = (event) => {
    event.preventDefault()

    if (!certificationForm.name.trim()) {
      setMessage('Enter a certification name first.')
      return
    }

    setCertifications((previous) => [
      ...previous,
      { ...certificationForm, id: `temp-${Date.now()}` },
    ])

    setCertificationForm({ ...emptyCertification })
    setMessage('Certification added. Click Save Resume to store it.')
  }

  // ==========================================
  // REMOVE ENTRY
  // ==========================================

  const removeEntry = (setter, id) => {
    setter((previous) => previous.filter((item) => item.id !== id))
    setMessage('Entry removed. Click Save Resume to store the changes.')
  }

  // ==========================================
  // RESUME FILE SELECTION
  // ==========================================

  const handleResumeFile = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]

    const extension = file.name.split('.').pop()?.toLowerCase()

    if (
      !['pdf', 'doc', 'docx'].includes(extension) ||
      !allowedTypes.includes(file.type)
    ) {
      setMessage('Please select a valid PDF, DOC or DOCX document.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Resume file must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setResumeFile(file)
    setMessage('File selected. Click Upload File to save it.')
  }

  // ==========================================
  // UPLOAD RESUME FILE
  // ==========================================

  const uploadResume = async () => {
    if (!resumeFile) {
      setMessage('Please select a resume file first.')
      return
    }

    if (!personal.fullName.trim() || !personal.email.trim()) {
      setMessage('Please save your resume information before uploading.')
      return
    }

    if (!token) {
      setMessage('Please log in again to continue.')
      return
    }

    try {
      setUploading(true)
      setMessage('')

      // Save resume details first, ensuring ResumeProfile exists.
      const saveResponse = await fetch(`${API_URL}/resume`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          ...personal,
          education: education.map((item) => ({
            institution: item.institution,
            degree: item.degree,
            startYear: item.startYear || null,
            endYear: item.endYear || null,
            details: item.details || '',
          })),
          experience: experience.map((item) => ({
            organization: item.organization,
            position: item.position,
            startDate: item.startDate || null,
            endDate: item.endDate || null,
            description: item.description || '',
          })),
          certifications: certifications.map((item) => ({
            name: item.name,
            issuer: item.issuer || '',
            issueDate: item.issueDate || null,
            credentialLink: item.credentialLink || '',
          })),
        }),
      })

      const saveData = await saveResponse.json()

      if (!saveResponse.ok) {
        throw new Error(saveData.message || 'Please save resume details first.')
      }

      const formData = new FormData()
      formData.append('file', resumeFile)

      const response = await fetch(`${API_URL}/resume/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Resume upload failed.',
        )
      }

      setSavedFileName(data.resumeFileName || resumeFile.name)
      setResumeFile(null)

      setMessage('Resume file uploaded successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setUploading(false)
    }
  }

  // ==========================================
  // DOWNLOAD SAVED RESUME
  // ==========================================

  const downloadResume = async () => {
    if (!token) {
      setMessage('Please log in again to continue.')
      return
    }

    try {
      setDownloading(true)
      setMessage('')

      const response = await fetch(`${API_URL}/resume/download`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to download resume.')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = savedFileName || 'resume'
      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)

      setMessage('Resume downloaded successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setDownloading(false)
    }
  }

  // ==========================================
  // DELETE SAVED RESUME
  // ==========================================

  const deleteResumeFile = async () => {
    if (
      !window.confirm(
        'Are you sure you want to delete your uploaded resume?',
      )
    ) {
      return
    }

    if (!token) {
      setMessage('Please log in again to continue.')
      return
    }

    try {
      setDeleting(true)
      setMessage('')

      const response = await fetch(`${API_URL}/resume/file`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete resume.')
      }

      setSavedFileName('')
      setResumeFile(null)

      setMessage('Resume file deleted successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setDeleting(false)
    }
  }

  // ==========================================
  // SAVE RESUME INFORMATION
  // ==========================================
  
  // ==========================================
  // GENERATE RESUME PDF
  // ==========================================

  const generateResumePdf = async () => {
    if (!personal.fullName.trim() || !personal.email.trim()) {
      setMessage('Please enter your full name and email address first.')
      return
    }

    if (!token) {
      setMessage('Please log in again to continue.')
      return
    }

    try {
      setGenerating(true)
      setMessage('')

      // Save the latest resume information first.
      const payload = {
        ...personal,

        education: education.map((item) => ({
          institution: item.institution,
          degree: item.degree,
          startYear: item.startYear || null,
          endYear: item.endYear || null,
          details: item.details || '',
        })),

        experience: experience.map((item) => ({
          organization: item.organization,
          position: item.position,
          startDate: item.startDate || null,
          endDate: item.endDate || null,
          description: item.description || '',
        })),

        certifications: certifications.map((item) => ({
          name: item.name,
          issuer: item.issuer || '',
          issueDate: item.issueDate || null,
          credentialLink: item.credentialLink || '',
        })),
      }

      const saveResponse = await fetch(`${API_URL}/resume`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload),
      })

      const saveData = await saveResponse.json()

      if (!saveResponse.ok) {
        throw new Error(
          saveData.message || 'Unable to save resume information.',
        )
      }

      // Request generated PDF from backend.
      const response = await fetch(
        `${API_URL}/resume/generate-pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.message || 'Unable to generate resume PDF.',
        )
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      const safeName = personal.fullName
        .trim()
        .replace(/[^a-zA-Z0-9]/g, '_')

      link.href = url
      link.download = `${safeName}_Resume.pdf`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)

      setMessage('Your professional resume PDF was generated successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!personal.fullName.trim() || !personal.email.trim()) {
      setMessage('Full name and email address are required.')
      return
    }

    try {
      setSaving(true)
      setMessage('')

      if (!token) {
        throw new Error('Please log in again to continue.')
      }

      const payload = {
        ...personal,

        education: education.map((item) => ({
          institution: item.institution,
          degree: item.degree,
          startYear: item.startYear || null,
          endYear: item.endYear || null,
          details: item.details || '',
        })),

        experience: experience.map((item) => ({
          organization: item.organization,
          position: item.position,
          startDate: item.startDate || null,
          endDate: item.endDate || null,
          description: item.description || '',
        })),

        certifications: certifications.map((item) => ({
          name: item.name,
          issuer: item.issuer || '',
          issueDate: item.issueDate || null,
          credentialLink: item.credentialLink || '',
        })),
      }

      const response = await fetch(`${API_URL}/resume`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Unable to save resume.',
        )
      }

      setPersonal({
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        location: data.location || '',
        headline: data.headline || '',
        summary: data.summary || '',
        linkedIn: data.linkedIn || '',
        github: data.github || '',
        portfolio: data.portfolio || '',
      })

      setEducation(
        (data.education || []).map((item) => ({
          ...item,
          startYear: item.startYear ?? '',
          endYear: item.endYear ?? '',
        })),
      )

      setExperience(
        (data.experience || []).map((item) => ({
          ...item,
          startDate: formatDate(item.startDate),
          endDate: formatDate(item.endDate),
        })),
      )

      setCertifications(
        (data.certifications || []).map((item) => ({
          ...item,
          issueDate: formatDate(item.issueDate),
        })),
      )

      setSavedFileName(data.resumeFileName || savedFileName)

      setMessage('Resume information saved successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
        Loading your resume...
      </div>
    )
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      <div>
        <p className="text-sm font-semibold text-blue-600">
          PROFESSIONAL PROFILE
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Resume & Portfolio
        </h1>

        <p className="mt-2 text-slate-500">
          Build your professional identity by organizing your education,
          experience, certifications, and portfolio links.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* PERSONAL DETAILS */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <User size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Personal & Professional Details
              </h2>

              <p className="text-sm text-slate-500">
                Information displayed on your professional profile
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <label className={labelClass}>
              Full Name *
              <input
                className={inputClass}
                name="fullName"
                value={personal.fullName}
                onChange={updatePersonal}
                placeholder="Your full name"
                required
              />
            </label>

            <label className={labelClass}>
              Email Address *
              <input
                className={inputClass}
                type="email"
                name="email"
                value={personal.email}
                onChange={updatePersonal}
                placeholder="Your professional email"
                required
              />
            </label>

            <label className={labelClass}>
              Phone Number
              <input
                className={inputClass}
                name="phone"
                value={personal.phone}
                onChange={updatePersonal}
                placeholder="Your contact number"
              />
            </label>

            <label className={labelClass}>
              Location
              <input
                className={inputClass}
                name="location"
                value={personal.location}
                onChange={updatePersonal}
                placeholder="City, Country"
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Professional Headline
              <input
                className={inputClass}
                name="headline"
                value={personal.headline}
                onChange={updatePersonal}
                placeholder="e.g. Computer Science Student | Aspiring Software Developer"
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Professional Summary
              <textarea
                className={inputClass}
                rows="4"
                name="summary"
                value={personal.summary}
                onChange={updatePersonal}
                placeholder="Introduce yourself, your interests, abilities, and career goals"
              />
            </label>

          </div>
        </section>

        {/* EDUCATION */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
              <GraduationCap size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Education</h2>
              <p className="text-sm text-slate-500">
                Add your academic qualifications
              </p>
            </div>
          </div>

          <div className="space-y-3">

            {education.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-4"
              >
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {item.degree}
                  </h3>

                  <p className="text-sm text-slate-600">
                    {item.institution}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.startYear} – {item.endYear || 'Present'}
                  </p>

                  {item.details && (
                    <p className="mt-2 text-sm text-slate-500">
                      {item.details}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeEntry(setEducation, item.id)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  aria-label="Delete education entry"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-5">

            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Add Education
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <label className={labelClass}>
                Institution *
                <input
                  className={inputClass}
                  value={educationForm.institution}
                  onChange={(event) =>
                    setEducationForm({
                      ...educationForm,
                      institution: event.target.value,
                    })
                  }
                  placeholder="University or institution"
                />
              </label>

              <label className={labelClass}>
                Degree *
                <input
                  className={inputClass}
                  value={educationForm.degree}
                  onChange={(event) =>
                    setEducationForm({
                      ...educationForm,
                      degree: event.target.value,
                    })
                  }
                  placeholder="Degree or qualification"
                />
              </label>

              <label className={labelClass}>
                Start Year
                <input
                  className={inputClass}
                  type="number"
                  min="1950"
                  max="2100"
                  value={educationForm.startYear}
                  onChange={(event) =>
                    setEducationForm({
                      ...educationForm,
                      startYear: event.target.value,
                    })
                  }
                  placeholder="Start year"
                />
              </label>

              <label className={labelClass}>
                End Year
                <input
                  className={inputClass}
                  type="number"
                  min="1950"
                  max="2100"
                  value={educationForm.endYear}
                  onChange={(event) =>
                    setEducationForm({
                      ...educationForm,
                      endYear: event.target.value,
                    })
                  }
                  placeholder="End year or leave blank"
                />
              </label>

              <label className={`${labelClass} sm:col-span-2`}>
                Additional Details
                <textarea
                  className={inputClass}
                  rows="2"
                  value={educationForm.details}
                  onChange={(event) =>
                    setEducationForm({
                      ...educationForm,
                      details: event.target.value,
                    })
                  }
                  placeholder="Relevant coursework or academic achievements"
                />
              </label>

            </div>

            <button
              type="button"
              onClick={addEducation}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={16} /> Add Education
            </button>

          </div>
        </section>

        {/* EXPERIENCE */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Experience</h2>
              <p className="text-sm text-slate-500">
                Add your employment, internship, or volunteer experience
              </p>
            </div>
          </div>

          <div className="space-y-3">

            {experience.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-4"
              >
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {item.position}
                  </h3>

                  <p className="text-sm text-slate-600">
                    {item.organization}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.startDate} – {item.endDate || 'Present'}
                  </p>

                  {item.description && (
                    <p className="mt-2 text-sm text-slate-500">
                      {item.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeEntry(setExperience, item.id)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  aria-label="Delete experience entry"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-5">

            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Add Experience
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <label className={labelClass}>
                Organization *
                <input
                  className={inputClass}
                  value={experienceForm.organization}
                  onChange={(event) =>
                    setExperienceForm({
                      ...experienceForm,
                      organization: event.target.value,
                    })
                  }
                  placeholder="Company or organization"
                />
              </label>

              <label className={labelClass}>
                Position *
                <input
                  className={inputClass}
                  value={experienceForm.position}
                  onChange={(event) =>
                    setExperienceForm({
                      ...experienceForm,
                      position: event.target.value,
                    })
                  }
                  placeholder="Your role"
                />
              </label>

              <label className={labelClass}>
                Start Date
                <input
                  className={inputClass}
                  type="date"
                  value={experienceForm.startDate}
                  onChange={(event) =>
                    setExperienceForm({
                      ...experienceForm,
                      startDate: event.target.value,
                    })
                  }
                />
              </label>

              <label className={labelClass}>
                End Date
                <input
                  className={inputClass}
                  type="date"
                  value={experienceForm.endDate}
                  onChange={(event) =>
                    setExperienceForm({
                      ...experienceForm,
                      endDate: event.target.value,
                    })
                  }
                />
              </label>

              <label className={`${labelClass} sm:col-span-2`}>
                Responsibilities and Achievements
                <textarea
                  className={inputClass}
                  rows="3"
                  value={experienceForm.description}
                  onChange={(event) =>
                    setExperienceForm({
                      ...experienceForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe your responsibilities and contributions"
                />
              </label>

            </div>

            <button
              type="button"
              onClick={addExperience}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={16} /> Add Experience
            </button>

          </div>
        </section>

        {/* CERTIFICATIONS */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Award size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Certifications & Achievements
              </h2>

              <p className="text-sm text-slate-500">
                Highlight your professional learning and credentials
              </p>
            </div>
          </div>

          <div className="space-y-3">

            {certifications.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-4"
              >
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {item.name}
                  </h3>

                  <p className="text-sm text-slate-600">
                    {item.issuer}
                  </p>

                  {item.issueDate && (
                    <p className="mt-1 text-xs text-slate-400">
                      Issued: {item.issueDate}
                    </p>
                  )}

                  {item.credentialLink && (
                    <a
                      href={item.credentialLink}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-xs font-medium text-blue-600 hover:underline"
                    >
                      View credential
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeEntry(setCertifications, item.id)
                  }
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  aria-label="Delete certification"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-5">

            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Add Certification
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <label className={labelClass}>
                Certification Name *
                <input
                  className={inputClass}
                  value={certificationForm.name}
                  onChange={(event) =>
                    setCertificationForm({
                      ...certificationForm,
                      name: event.target.value,
                    })
                  }
                  placeholder="Certification title"
                />
              </label>

              <label className={labelClass}>
                Issuing Organization
                <input
                  className={inputClass}
                  value={certificationForm.issuer}
                  onChange={(event) =>
                    setCertificationForm({
                      ...certificationForm,
                      issuer: event.target.value,
                    })
                  }
                  placeholder="Organization name"
                />
              </label>

              <label className={labelClass}>
                Issue Date
                <input
                  className={inputClass}
                  type="date"
                  value={certificationForm.issueDate}
                  onChange={(event) =>
                    setCertificationForm({
                      ...certificationForm,
                      issueDate: event.target.value,
                    })
                  }
                />
              </label>

              <label className={labelClass}>
                Credential URL
                <input
                  className={inputClass}
                  type="url"
                  value={certificationForm.credentialLink}
                  onChange={(event) =>
                    setCertificationForm({
                      ...certificationForm,
                      credentialLink: event.target.value,
                    })
                  }
                  placeholder="https://..."
                />
              </label>

            </div>

            <button
              type="button"
              onClick={addCertification}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={16} /> Add Certification
            </button>

          </div>
        </section>

        {/* PROFESSIONAL LINKS */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Globe size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Professional Links
              </h2>

              <p className="text-sm text-slate-500">
                Connect your online professional presence
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <label className={labelClass}>
              LinkedIn Profile
              <input
                className={inputClass}
                type="url"
                name="linkedIn"
                value={personal.linkedIn}
                onChange={updatePersonal}
                placeholder="https://linkedin.com/in/..."
              />
            </label>

            <label className={labelClass}>
              GitHub Profile
              <input
                className={inputClass}
                type="url"
                name="github"
                value={personal.github}
                onChange={updatePersonal}
                placeholder="https://github.com/..."
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Personal Portfolio Website
              <input
                className={inputClass}
                type="url"
                name="portfolio"
                value={personal.portfolio}
                onChange={updatePersonal}
                placeholder="https://yourportfolio.com"
              />
            </label>

          </div>
        </section>

        {/* RESUME FILE UPLOAD */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Upload size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Upload Resume
              </h2>

              <p className="text-sm text-slate-500">
                Select your existing resume in PDF or Word format
                (maximum 5 MB).
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 p-8 text-center transition hover:border-blue-400 hover:bg-blue-50/30">

            <FileText size={32} className="text-slate-400" />

            <span className="mt-3 text-sm font-semibold text-slate-700">
              Choose a resume file
            </span>

            <span className="mt-1 text-xs text-slate-400">
              PDF, DOC, or DOCX
            </span>

            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleResumeFile}
            />

          </label>

          {/* SELECTED OR SAVED FILE */}

          {(resumeFile || savedFileName) && (
            <div className="mt-4 flex flex-col gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex min-w-0 items-center gap-3">
                <FileText
                  className="shrink-0 text-blue-600"
                  size={25}
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {resumeFile?.name || savedFileName}
                  </p>

                  {resumeFile && (
                    <p className="text-xs text-slate-400">
                      {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  )}

                  {!resumeFile && (
                    <p className="text-xs text-emerald-600">
                      Saved on server
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">

                {resumeFile && (
                  <>
                    <button
                      type="button"
                      onClick={uploadResume}
                      disabled={uploading}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      <Upload size={16} />
                      {uploading ? 'Uploading...' : 'Upload File'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setResumeFile(null)}
                      disabled={uploading}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      aria-label="Remove selected file"
                    >
                      <X size={18} />
                    </button>
                  </>
                )}

                {!resumeFile && savedFileName && (
                  <>
                    <button
                      type="button"
                      onClick={downloadResume}
                      disabled={downloading || deleting}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Download size={16} />
                      {downloading ? 'Downloading...' : 'Download'}
                    </button>

                    <button
                      type="button"
                      onClick={deleteResumeFile}
                      disabled={deleting || downloading}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                    >
                      <Trash2 size={16} />
                      {deleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </>
                )}

              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-400">
            Your uploaded resume is stored securely in the backend
            and associated with your student account.
          </p>

        </section>

        {/* STATUS MESSAGE */}

        {message && (
          <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            {message}
          </p>
        )}

  {/* SAVE AND GENERATE PDF BUTTONS */}

  <div className="flex flex-col justify-end gap-3 sm:flex-row">

    <button
      type="button"
      onClick={generateResumePdf}
      disabled={generating || saving || uploading}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-600 bg-white px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
    >
      <FileDown size={18} />
      {generating ? 'Generating PDF...' : 'Generate Resume PDF'}
    </button>

    <button
      type="submit"
      disabled={saving || uploading || generating}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
    >
      <Save size={18} />
      {saving ? 'Saving Resume...' : 'Save Resume'}
    </button>

          </div>

      </form>
    </div>
  )
}

export default StudentResume

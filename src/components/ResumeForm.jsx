import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const emptyFormData = {
  personal_info: {
    name: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  summary: '',
  education: {
    '10th': { percentage: '', school_name: '' },
    '12th': { percentage: '', school_name: '' },
    graduation: { percentage: '', college_name: '', degree: '', year: '' },
  },
  experience: [
    {
      company_name: '',
      role: '',
      duration: '',
      workdescription: '',
    },
  ],
  skills: [''],
  projects: [
    {
      project_name: '',
      description: '',
      technologies_used: '',
    },
  ],
  certifications: [
    {
      certification_name: '',
      issuing_organization: '',
      issue_date: '',
    },
  ],
  achievements: [
    {
      achievement_name: '',
      description: '',
      date: '',
    },
  ],
};

// Validation helper
const validateEmail = (email) => {
  if (!email) return { valid: false, error: '' };
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Please enter a valid email address' };
  }
  return { valid: true, error: '' };
};

// ── Stable sub-components defined OUTSIDE ResumeForm ──
// CRITICAL: If these were inside the component, React would treat them as new
// component types on every render, unmounting+remounting the input and losing focus.

const InputRow = ({ label, type = 'text', value, onChange, onBlur, placeholder, required, error, fieldName, touched }) => (
  <div className="flex flex-col space-y-2 w-full">
    <label className="text-sm font-bold text-slate-300 tracking-wide">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
      className={`w-full px-5 py-4 bg-black/50 border rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-white placeholder:text-slate-600 font-medium shadow-inner
        ${error ? 'border-rose-500 focus:ring-rose-500' : 'border-white/10'}`}
    />
    {error && touched?.[fieldName] && <span className="text-xs text-rose-400">{error}</span>}
  </div>
);

const TextAreaRow = ({ label, value, onChange, placeholder, rows = 4 }) => (
  <div className="flex flex-col space-y-2 w-full mt-2">
    <label className="text-sm font-bold text-slate-300 tracking-wide">{label}</label>
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className="w-full px-5 py-4 bg-black/50 border border-white/10 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all text-white placeholder:text-slate-600 font-medium resize-y shadow-inner"
    />
  </div>
);

export default function ResumeForm({ onOptimized }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('resumeFormData');
    return saved ? JSON.parse(saved) : emptyFormData;
  });
  const [jdData, setJdData] = useState({
    company_name: '',
    role: '',
    description: '',
  });
  const [activeTab, setActiveTab] = useState('personal');
  const [dashboardMode, setDashboardMode] = useState('form'); // 'form' or 'history'
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [optimizedResume, setOptimizedResume] = useState(null);
  const [history, setHistory] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const tabs = ['personal', 'education', 'experience', 'skills', 'projects', 'certifications', 'achievements', 'optimize'];

  // Load saved resume from database on mount
  useEffect(() => {
    const loadSavedResume = async () => {
      try {
        const { getSavedResume } = await import('../api/resumeApi');
        const result = await getSavedResume();
        if (result.resume && Object.keys(result.resume).length > 0) {
          // Merge saved data with empty form, preserving structure
          const merged = {
            ...emptyFormData,
            ...result.resume,
            personal_info: {
              ...emptyFormData.personal_info,
              ...(result.resume.personal_info || {}),
            },
            education: {
              '10th': { ...emptyFormData.education['10th'], ...(result.resume.education?.['10th'] || {}) },
              '12th': { ...emptyFormData.education['12th'], ...(result.resume.education?.['12th'] || {}) },
              graduation: { ...emptyFormData.education.graduation, ...(result.resume.education?.graduation || {}) },
            },
          };
          setFormData(merged);
          localStorage.setItem('resumeFormData', JSON.stringify(merged));
          console.log(formData)
        } else {
          // No saved resume found - clear any stale localStorage data
          localStorage.removeItem('resumeFormData');
          setFormData(emptyFormData);
        }
      } catch (err) {
        // Silently fail - user just starts with empty form
        localStorage.removeItem('resumeFormData');
        setFormData(emptyFormData);
        console.log('No saved resume found or error loading');
      }
    };
    loadSavedResume();
  }, []);

  useEffect(() => {
    localStorage.setItem('resumeFormData', JSON.stringify(formData));
  }, [formData]);

  // Handle field blur for validation
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateAllFields();
  };

  const validateAllFields = () => {
    const errors = {};

    // Email validation
    const emailResult = validateEmail(formData.personal_info.email);
    if (!emailResult.valid && formData.personal_info.email) {
      errors.email = emailResult.error;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Navigation Logic
  const handleNext = () => {
    validateAllFields();
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) setActiveTab(tabs[currentIndex + 1]);
  };
  const handleBack = () => {
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex > 0) setActiveTab(tabs[currentIndex - 1]);
  };

  // Update logic functions
  const updatePersonalInfo = (field, value) => {
    setFormData(prev => ({ ...prev, personal_info: { ...prev.personal_info, [field]: value } }));
    // Clear error when user types
    if (field === 'email') {
      const emailResult = validateEmail(value);
      setFieldErrors(prev => ({ ...prev, email: emailResult.error }));
    }
  };
  const updateEducation = (level, field, value) => setFormData(prev => ({ ...prev, education: { ...prev.education, [level]: { ...prev.education[level], [field]: value } } }));

  const updateExperience = (index, field, value) => {
    const newExperience = [...formData.experience];
    newExperience[index] = { ...newExperience[index], [field]: value };
    setFormData(prev => ({ ...prev, experience: newExperience }));
  };
  const addExperience = () => setFormData(prev => ({ ...prev, experience: [...prev.experience, { company_name: '', role: '', duration: '', workdescription: '' }] }));
  const removeExperience = (index) => setFormData(prev => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));

  const updateSkill = (index, value) => {
    const newSkills = [...formData.skills];
    newSkills[index] = value;
    setFormData(prev => ({ ...prev, skills: newSkills }));
  };
  const addSkill = () => setFormData(prev => ({ ...prev, skills: [...prev.skills, ''] }));
  const removeSkill = (index) => setFormData(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));

  const updateProject = (index, field, value) => {
    const newProjects = [...formData.projects];
    newProjects[index] = { ...newProjects[index], [field]: value };
    setFormData(prev => ({ ...prev, projects: newProjects }));
  };
  const addProject = () => setFormData(prev => ({ ...prev, projects: [...prev.projects, { project_name: '', description: '', technologies_used: '' }] }));
  const removeProject = (index) => setFormData(prev => ({ ...prev, projects: prev.projects.filter((_, i) => i !== index) }));

  const updateCertification = (index, field, value) => {
    const newCerts = [...formData.certifications];
    newCerts[index] = { ...newCerts[index], [field]: value };
    setFormData(prev => ({ ...prev, certifications: newCerts }));
  };
  const addCertification = () => setFormData(prev => ({ ...prev, certifications: [...prev.certifications, { certification_name: '', issuing_organization: '', issue_date: '' }] }));
  const removeCertification = (index) => setFormData(prev => ({ ...prev, certifications: prev.certifications.filter((_, i) => i !== index) }));

  const updateAchievement = (index, field, value) => {
    const newAchievements = [...formData.achievements];
    newAchievements[index] = { ...newAchievements[index], [field]: value };
    setFormData(prev => ({ ...prev, achievements: newAchievements }));
  };
  const addAchievement = () => setFormData(prev => ({ ...prev, achievements: [...prev.achievements, { achievement_name: '', description: '', date: '' }] }));
  const removeAchievement = (index) => setFormData(prev => ({ ...prev, achievements: prev.achievements.filter((_, i) => i !== index) }));

  // API Methods
  const handleSave = async () => {
    // Validate email before saving
    const emailResult = validateEmail(formData.personal_info.email);
    if (formData.personal_info.email && !emailResult.valid) {
      setFieldErrors(prev => ({ ...prev, email: emailResult.error }));
      setTouched(prev => ({ ...prev, email: true }));
      setMessage({ type: 'error', text: 'Please fix the email error before saving.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const { saveResume } = await import('../api/resumeApi');
      await saveResume(formData);
      setMessage({ type: 'success', text: 'Resume saved to database!' });
    } catch (err) {
      if (err.response && err.response.status === 401) {
        window.location.href = "/";
      }
      setMessage({ type: 'error', text: 'Failed to save resume. Is the server running?' });
    } finally {
      setLoading(false);
    }
  };

  const [showProModal, setShowProModal] = useState(false);
  const [quotaMessage, setQuotaMessage] = useState("");

  const handleOptimize = async () => {
    // Basic check: email format if provided
    const emailResult = validateEmail(formData.personal_info.email);
    if (formData.personal_info.email && !emailResult.valid) {
      setFieldErrors(prev => ({ ...prev, email: emailResult.error }));
      setTouched(prev => ({ ...prev, email: true }));
      setMessage({ type: 'error', text: 'Please fix the email error before optimizing.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const { optimizeResume } = await import('../api/resumeApi');
      const result = await optimizeResume(jdData);

      if (result.error === 'quota_exceeded') {
          setQuotaMessage(result.message);
          setShowProModal(true);
      } else if (result.error) {
          setMessage({ type: 'error', text: result.message || 'AI Optimization failed.' });
      } else {
          setOptimizedResume(result.data);
          setMessage({ type: 'success', text: 'AI Optimization Complete!' });
      }
    } catch (err) {
      if (err.response && err.response.status === 401) window.location.href = "/";
      setMessage({ type: 'error', text: 'AI Optimization failed. Check backend.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGetHistory = async () => {
    setLoading(true);
    try {
      const { getHistory } = await import('../api/resumeApi');
      const result = await getHistory();
      setHistory(result.history || []);
      setDashboardMode('history');
      setMessage({ type: '', text: '' });
    } catch (err) {
      if (err.response && err.response.status === 401) window.location.href = "/";
      setMessage({ type: 'error', text: 'Failed to fetch history.' });
    } finally {
      setLoading(false);
    }
  };

  // InputRow and TextAreaRow are defined OUTSIDE the component (see below) to prevent
  // React from recreating them on every render, which would cause focus-loss on each keystroke.

  return (
    <div className="min-h-screen w-full bg-slate-950 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-purple-900/20 to-black font-sans text-slate-100 pb-20 flex flex-col items-center overflow-x-hidden">

      {/* ── Top Floating Navigation ── */}
      <nav className="w-full bg-black/40 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="w-full max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(147,51,234,0.5)] text-white font-black italic">R</div>
            <span className="text-xl font-black text-white tracking-tight drop-shadow-md">AI Resume Studio</span>
          </div>

          <div className="flex space-x-2 bg-black/50 p-1.5 rounded-2xl border border-white/10">
            <button
              onClick={() => setDashboardMode('form')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${dashboardMode === 'form' ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              Editor
            </button>
            <button
              onClick={handleGetHistory}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${dashboardMode === 'history' ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              Vault
            </button>
            <button
              onClick={() => { localStorage.removeItem('jwt_token'); window.location.href = "/"; }}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-rose-400 hover:bg-white/5 transition-all duration-300"
            >
              Log Out
            </button>
          </div>
        </div>
      </nav>

      {/* ── Centered Main Layout ── */}
      <main className="w-4/5 max-w-5xl mx-auto px-6 mt-10 flex-1 bg-transparent">
        <div className="bg-black/40 backdrop-blur-2xl rounded-[32px] shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-white/10 p-8 md:p-12">

        {/* Horizontal Breadcrumb / Stepper */}
        {dashboardMode === 'form' && (
          <div className="mb-12 w-full overflow-x-auto no-scrollbar pb-4 md:overflow-visible">
            <div className="flex items-center justify-between min-w-[700px] w-full bg-black/40 backdrop-blur-xl p-4 rounded-[28px] shadow-2xl border border-white/10">
              {tabs.map((tab, idx) => {
                const isActive = activeTab === tab;
                const isPast = tabs.indexOf(activeTab) > idx;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className="flex flex-col items-center gap-2 group flex-1 transition-all duration-300 relative focus:outline-none"
                  >
                    {/* Connecting Line (drawn from center of step to next step) */}
                    {idx < tabs.length - 1 && (
                      <div className="absolute top-6 left-[50%] w-full h-[2px] -z-0">
                        <div className={`h-full w-full transition-colors duration-500 ${isPast ? 'bg-purple-600/50' : 'bg-white/10'}`}></div>
                      </div>
                    )}

                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black transition-all duration-300 z-10 relative
                        ${isActive ? 'bg-green-500 text-black shadow-[0_0_20px_rgba(34,197,94,0.6)] scale-110 -translate-y-1'
                        : isPast ? 'bg-purple-600/30 text-purple-400 hover:bg-purple-600/50 border border-purple-500/30'
                        : 'bg-white/5 text-slate-500 group-hover:bg-white/10 group-hover:text-slate-300 border border-white/5'}`}>
                      {isPast ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                      ) : idx + 1}
                    </div>

                    <span className={`text-[11px] uppercase font-bold tracking-widest transition-all duration-300 mt-1
                        ${isActive ? 'text-green-400 font-black drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]' : isPast ? 'text-purple-400' : 'text-slate-500 group-hover:text-slate-400'}`}>
                      {tab}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {message.text && (
          <div className={`mb-8 p-4 rounded-2xl shadow-xl flex items-center justify-between animate-in slide-in-from-top-4 backdrop-blur-md
              ${message.type === 'error' ? 'bg-rose-500/20 border border-rose-500/50 text-rose-200' : 'bg-green-500/20 border border-green-500/50 text-green-300'}`}>
            <span className="font-bold ml-2">{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })} className="hover:bg-black/20 w-8 h-8 rounded-full transition flex items-center justify-center">✕</button>
          </div>
        )}

        {/* ── Form Card ── */}
        {dashboardMode === 'form' && (
          <div>
            <div className="min-h-[200px] m-1">

                {activeTab === 'personal' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <header>
                    <h2 className="text-4xl font-black text-white tracking-tight">Profile Basics</h2>
                    <p className="text-slate-400 mt-2 font-medium">Let's start with who you are.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <InputRow
                      label="Full Name"
                      value={formData.personal_info.name}
                      onChange={(e) => updatePersonalInfo('name', e.target.value)}
                      placeholder="Enter your full name"
                    />
                    <InputRow
                      label="Email"
                      type="email"
                      value={formData.personal_info.email}
                      onChange={(e) => updatePersonalInfo('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      placeholder="you@example.com"
                      required={true}
                      error={fieldErrors.email}
                      fieldName="email"
                      touched={touched}
                    />
                    <InputRow
                      label="Phone"
                      value={formData.personal_info.phone}
                      onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                      placeholder="+91-9876543210"
                    />
                    <InputRow
                      label="Location"
                      value={formData.personal_info.location}
                      onChange={(e) => updatePersonalInfo('location', e.target.value)}
                      placeholder="City, Country"
                    />
                    <InputRow
                      label="LinkedIn"
                      value={formData.personal_info.linkedin}
                      onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                      placeholder="linkedin.com/in/yourname"
                    />
                    <InputRow
                      label="GitHub"
                      value={formData.personal_info.github}
                      onChange={(e) => updatePersonalInfo('github', e.target.value)}
                      placeholder="github.com/yourname"
                    />
                  </div>
                  <TextAreaRow
                    label="Expertise Summary"
                    value={formData.summary}
                    onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                    placeholder="Brief overview of your skills and experience..."
                  />
                </div>
              )}

              {activeTab === 'education' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                  <header>
                    <h2 className="text-4xl font-black text-white tracking-tight">Education</h2>
                    <p className="text-slate-400 mt-2 font-medium">Where did you learn your craft?</p>
                  </header>
                  <div className="space-y-6 pt-4">
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/10 backdrop-blur-md">
                      <h3 className="text-lg font-black text-purple-300 mb-6">Graduation</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputRow label="University / College" value={formData.education.graduation.college_name} onChange={(e) => updateEducation('graduation', 'college_name', e.target.value)} placeholder="University name" />
                        <InputRow label="Degree Name" value={formData.education.graduation.degree} onChange={(e) => updateEducation('graduation', 'degree', e.target.value)} placeholder="e.g. B.Tech in Computer Science" />
                        <InputRow label="Score / CGPA" value={formData.education.graduation.percentage} onChange={(e) => updateEducation('graduation', 'percentage', e.target.value)} placeholder="e.g. 8.5" />
                        <InputRow label="Year" value={formData.education.graduation.year} onChange={(e) => updateEducation('graduation', 'year', e.target.value)} placeholder="e.g. 2024" />
                      </div>
                    </div>
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/10 backdrop-blur-md">
                      <h3 className="text-lg font-black text-purple-300 mb-6">12th Grade</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputRow label="School Name" value={formData.education['12th'].school_name} onChange={(e) => updateEducation('12th', 'school_name', e.target.value)} placeholder="School name" />
                        <InputRow label="Percentage / CGPA" value={formData.education['12th'].percentage} onChange={(e) => updateEducation('12th', 'percentage', e.target.value)} placeholder="e.g. 89.6%" />
                      </div>
                    </div>
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/10 backdrop-blur-md">
                      <h3 className="text-lg font-black text-purple-300 mb-6">10th Grade</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputRow label="School Name" value={formData.education['10th'].school_name} onChange={(e) => updateEducation('10th', 'school_name', e.target.value)} placeholder="School name" />
                        <InputRow label="Percentage / CGPA" value={formData.education['10th'].percentage} onChange={(e) => updateEducation('10th', 'percentage', e.target.value)} placeholder="e.g. 92.4%" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                 <div className="flex justify-between items-end">
                    <header>
                      <h2 className="text-4xl font-black text-white tracking-tight">Experience</h2>
                      <p className="text-slate-400 mt-1 font-medium">Your career timeline.</p>
                    </header>
                    <button onClick={addExperience} className="px-6 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition shadow-[0_4px_20px_rgba(147,51,234,0.4)]">+ Add</button>
                  </div>
                  <div className="space-y-6 pt-4">
                    {formData.experience.map((exp, index) => (
                      <div key={index} className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-[32px] relative transition-all hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(147,51,234,0.2)]">
                        <button onClick={() => removeExperience(index)} className="absolute top-6 right-6 text-slate-500 hover:text-rose-500 text-xl font-bold">✕</button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <InputRow label="Company" value={exp.company_name} onChange={(e) => updateExperience(index, 'company_name', e.target.value)} placeholder="Company name" />
                          <InputRow label="Role" value={exp.role} onChange={(e) => updateExperience(index, 'role', e.target.value)} placeholder="Your role" />
                          <div className="md:col-span-2">
                            <InputRow label="Duration" value={exp.duration} onChange={(e) => updateExperience(index, 'duration', e.target.value)} placeholder="e.g. Jan 2024 - Present" />
                          </div>
                        </div>
                        <TextAreaRow label="Achievements / Responsibilities" value={exp.workdescription} onChange={(e) => updateExperience(index, 'workdescription', e.target.value)} placeholder="Describe your key achievements and responsibilities..." />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'optimize' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                 <header>
                    <h2 className="text-4xl font-black text-purple-400 tracking-tight drop-shadow-[0_0_15px_rgba(147,51,234,0.3)]">AI Tailoring</h2>
                    <p className="text-slate-400 mt-2 font-medium">We'll use AI to make your resume a perfect match.</p>
                  </header>
                  <div className="bg-purple-900/30 border border-purple-500/30 p-10 rounded-[40px] shadow-[0_0_50px_rgba(147,51,234,0.15)] text-white space-y-8 backdrop-blur-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col space-y-2">
                        <label className="text-xs font-black uppercase text-purple-300 tracking-widest">Company</label>
                        <input className="bg-black/50 border border-purple-500/30 rounded-2xl px-5 py-4 outline-none focus:bg-black/80 focus:border-purple-400 shadow-inner placeholder:text-slate-500 transition-all font-medium" value={jdData.company_name} onChange={e => setJdData({...jdData, company_name: e.target.value})} placeholder="e.g. OpenAI" />
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-xs font-black uppercase text-purple-300 tracking-widest">Role</label>
                        <input className="bg-black/50 border border-purple-500/30 rounded-2xl px-5 py-4 outline-none focus:bg-black/80 focus:border-purple-400 shadow-inner placeholder:text-slate-500 transition-all font-medium" value={jdData.role} onChange={e => setJdData({...jdData, role: e.target.value})} placeholder="e.g. Software Engineer" />
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2">
                        <label className="text-xs font-black uppercase text-purple-300 tracking-widest">Job Description</label>
                        <textarea className="bg-black/50 border border-purple-500/30 rounded-2xl px-5 py-4 outline-none focus:bg-black/80 focus:border-purple-400 shadow-inner placeholder:text-slate-500 transition-all min-h-[140px] font-medium resize-y" value={jdData.description} onChange={e => setJdData({...jdData, description: e.target.value})} placeholder="Paste the full job description here..." />
                    </div>
                    <button onClick={handleOptimize} disabled={loading} className="w-full bg-green-500 text-black py-5 rounded-2xl font-black text-lg hover:bg-green-400 active:scale-[0.98] transition shadow-[0_0_30px_rgba(34,197,94,0.4)]">
                      {loading ? 'Analyzing with AI...' : 'GENERATE AI RESUME'}
                    </button>
                    <div className="text-center pt-2">
                      <button onClick={handleSave} className="text-slate-400 hover:text-white text-xs font-bold underline">Or just Save to Database</button>
                    </div>
                  </div>

                  {optimizedResume && (
                    <div className="bg-green-500/10 rounded-[32px] p-8 border border-green-500/30 flex flex-col items-center justify-center space-y-6 animate-in zoom-in-95 backdrop-blur-md">
                      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(34,197,94,0.5)]"></div>
                      <div className="text-center">
                        <h3 className="text-2xl font-black text-green-400 border-none m-0">Perfect Match Generated!</h3>
                        <p className="text-green-500/80 font-medium mt-1">Ready to export your masterpiece.</p>
                      </div>
                      <button onClick={() => navigate('/editor', { state: { resume: optimizedResume.resume || optimizedResume } })} className="bg-green-500 text-black px-10 py-4 rounded-2xl font-black shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:bg-green-400 hover:scale-105 transition-all flex items-center gap-3 group">
                        Proceed to Editor
                        <span className="transition-transform group-hover:translate-x-1"></span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex justify-between items-end">
                    <header>
                      <h2 className="text-4xl font-black text-white tracking-tight">Core Skills</h2>
                      <p className="text-slate-400 mt-1 font-medium">Highlight your technical expertise.</p>
                    </header>
                    <button onClick={addSkill} className="px-6 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition shadow-[0_4px_20px_rgba(147,51,234,0.4)]">+ Add Skill</button>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-4">
                    {formData.skills.map((skill, index) => (
                      <div key={index} className="flex items-center bg-black/50 border border-white/10 shadow-inner rounded-2xl p-2 group focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500 transition-all">
                        <input type="text" value={skill} onChange={(e) => updateSkill(index, e.target.value)} placeholder="e.g. React" className="outline-none bg-transparent flex-1 px-3 py-2 font-medium text-white placeholder:text-slate-600 min-w-[150px]" />
                        {formData.skills.length > 1 && (
                          <button onClick={() => removeSkill(index)} className="text-slate-500 hover:text-rose-500 hover:bg-white/5 w-10 h-10 rounded-xl flex items-center justify-center transition font-bold">✕</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex justify-between items-end">
                    <header>
                      <h2 className="text-4xl font-black text-white tracking-tight">Projects</h2>
                      <p className="text-slate-400 mt-1 font-medium">Showcase your best work.</p>
                    </header>
                    <button onClick={addProject} className="px-6 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition shadow-[0_4px_20px_rgba(147,51,234,0.4)]">+ Add Project</button>
                  </div>
                  <div className="space-y-6 pt-4">
                    {formData.projects.map((project, index) => (
                      <div key={index} className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-[32px] relative transition-all hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(147,51,234,0.2)]">
                        {formData.projects.length > 1 && (
                          <button onClick={() => removeProject(index)} className="absolute top-6 right-6 text-slate-500 hover:text-rose-500 font-bold text-xl">✕</button>
                        )}
                        <h3 className="text-xl font-bold text-white mb-6 pr-10">Project {index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <InputRow label="Project Name" value={project.project_name} onChange={(e) => updateProject(index, 'project_name', e.target.value)} placeholder="e.g. AI Resume Builder" />
                          <InputRow label="Technologies Used" value={project.technologies_used} onChange={(e) => updateProject(index, 'technologies_used', e.target.value)} placeholder="React, Node.js, etc." />
                        </div>
                        <TextAreaRow label="Project Description" value={project.description} onChange={(e) => updateProject(index, 'description', e.target.value)} placeholder="Describe the project and your contributions..." />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'certifications' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex justify-between items-end">
                    <header>
                      <h2 className="text-4xl font-black text-white tracking-tight">Certifications</h2>
                      <p className="text-slate-400 mt-1 font-medium">Official recognition of your skills.</p>
                    </header>
                    <button onClick={addCertification} className="px-6 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition shadow-[0_4px_20px_rgba(147,51,234,0.4)]">+ Add</button>
                  </div>
                  <div className="space-y-6 pt-4">
                    {formData.certifications.map((cert, index) => (
                      <div key={index} className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-[32px] relative transition-all hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(147,51,234,0.2)]">
                        {formData.certifications.length > 1 && (
                          <button onClick={() => removeCertification(index)} className="absolute top-6 right-6 text-slate-500 hover:text-rose-500 font-bold text-xl">✕</button>
                        )}
                        <h3 className="text-xl font-bold text-white mb-6 pr-10">Certification {index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <InputRow label="Certification Name" value={cert.certification_name} onChange={(e) => updateCertification(index, 'certification_name', e.target.value)} placeholder="e.g. AWS Certified" />
                          <InputRow label="Issuing Organization" value={cert.issuing_organization} onChange={(e) => updateCertification(index, 'issuing_organization', e.target.value)} placeholder="e.g. Amazon" />
                          <InputRow label="Issue Date" value={cert.issue_date} onChange={(e) => updateCertification(index, 'issue_date', e.target.value)} placeholder="e.g. 2023-08" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'achievements' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex justify-between items-end">
                    <header>
                      <h2 className="text-4xl font-black text-white tracking-tight">Achievements</h2>
                      <p className="text-slate-400 mt-1 font-medium">Awards, competitions, and milestones.</p>
                    </header>
                    <button onClick={addAchievement} className="px-6 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition shadow-[0_4px_20px_rgba(147,51,234,0.4)]">+ Add</button>
                  </div>
                  <div className="space-y-6 pt-4">
                    {formData.achievements.map((ach, index) => (
                      <div key={index} className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-[32px] relative transition-all hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(147,51,234,0.2)]">
                        {formData.achievements.length > 1 && (
                          <button onClick={() => removeAchievement(index)} className="absolute top-6 right-6 text-slate-500 hover:text-rose-500 font-bold text-xl">✕</button>
                        )}
                        <h3 className="text-xl font-bold text-white mb-6 pr-10">Achievement {index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <InputRow label="Achievement Title" value={ach.achievement_name} onChange={(e) => updateAchievement(index, 'achievement_name', e.target.value)} placeholder="e.g. Hackathon Winner" />
                          <InputRow label="Date" value={ach.date} onChange={(e) => updateAchievement(index, 'date', e.target.value)} placeholder="e.g. 2024-02" />
                        </div>
                        <TextAreaRow label="Description" value={ach.description} onChange={(e) => updateAchievement(index, 'description', e.target.value)} rows={3} placeholder="Briefly describe what you achieved..." />
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Controls */}
            <div className="mt-12 pt-8 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={handleBack}
                disabled={activeTab === tabs[0]}
                className="px-8 py-3 rounded-xl font-black text-slate-500 hover:text-white hover:bg-white/5 transition disabled:opacity-0"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                className={`px-10 py-4 rounded-2xl font-black transition-all shadow-lg
                    ${activeTab === 'optimize' ? 'bg-purple-600 text-white shadow-[0_0_25px_rgba(147,51,234,0.5)]' : 'bg-white text-black shadow-white/10 hover:bg-slate-200'}`}
              >
                {activeTab === 'optimize' ? 'Finish' : 'Save & Continue'}
              </button>
            </div>
          </div>
        )}

        {/* ── Dashboard Mode: Vault ── */}
        {dashboardMode === 'history' && (
          <div className="animate-in fade-in duration-500 pt-6">
            <header className="mb-10 text-center">
              <h1 className="text-5xl font-black text-white tracking-tight drop-shadow-lg">Your Resume Vault</h1>
              <p className="text-slate-400 mt-3 font-medium text-lg">Every optimization you've ever done, safely stored.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {history.map((item, idx) => (
                <div key={idx} className="bg-black/40 backdrop-blur-xl p-8 rounded-[32px] border border-white/10 shadow-2xl hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(147,51,234,0.3)] hover:-translate-y-1 transition-all group">
                  <div className="flex items-start justify-between mb-6">
                    <div className="bg-purple-600/30 text-purple-300 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-purple-500/30">Saved Optimization</div>
                    <span className="text-xs text-slate-500 font-bold">{new Date(item.created_at || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2 truncate">{item.jd_used?.role || 'Untitled Role'}</h3>
                  <p className="text-slate-400 font-bold mb-8 flex items-center gap-2">{item.jd_used?.company_name || 'N/A'}</p>
                  <button onClick={() => navigate('/editor', { state: { resume: item.optimized_resume } })} className="w-full py-4 bg-white/5 rounded-2xl border border-white/10 text-white font-black hover:bg-purple-600 hover:border-purple-500 shadow-inner group-hover:shadow-[0_0_15px_rgba(147,51,234,0.4)] transition-all duration-300">
                    Open in Editor
                  </button>
                </div>
              ))}
              {history.length === 0 && (
                <div className="md:col-span-2 py-32 text-center bg-black/40 backdrop-blur-xl rounded-[40px] border border-dashed border-white/20">
                   <div className="text-6xl mb-6 opacity-30"></div>
                   <h3 className="text-2xl font-black text-slate-400 mb-2">The vault is empty</h3>
                   <button onClick={() => setDashboardMode('form')} className="text-purple-400 font-bold underline hover:text-purple-300">Start your first build</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pro Modal */}
        {showProModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center animate-in fade-in">
            <div className="bg-zinc-900 border border-purple-500/50 p-10 rounded-3xl shadow-[0_0_50px_rgba(147,51,234,0.3)] max-w-md w-full text-center space-y-6">
               <div className="text-6xl"></div>
               <h2 className="text-3xl font-black text-white">Upgrade to Pro</h2>
               <p className="text-slate-300 text-lg">{quotaMessage}</p>
               <button className="w-full bg-gradient-to-r from-purple-600 to-green-500 text-white py-4 rounded-full font-black text-lg hover:scale-105 transition-transform">
                 Get Unlimited Access
               </button>
               <button onClick={() => setShowProModal(false)} className="text-slate-500 hover:text-white font-bold underline">
                 Maybe Later
               </button>
            </div>
          </div>
        )}

        </div>
      </main>
    </div>
  );
}

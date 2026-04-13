import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TextStyle } from '@tiptap/extension-text-style'
import FontFamily from '@tiptap/extension-font-family'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Color from '@tiptap/extension-color'
import mammoth from 'mammoth'
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx'
import './TipTap.css'

// ─── Sample Resume JSON ────────────────────────────────────────
const opjson = {
    "achievements": [
        { "achievement_name": "LeetCode 500+ Problems Solved", "date": "2024-02", "description": "Solved over 500 DSA problems with strong focus on optimization and patterns." },
        { "achievement_name": "Hackathon Finalist", "date": "2023-11", "description": "Reached finals in inter-college hackathon among 200+ teams." }
    ],
    "certifications": [
        { "certification_name": "Machine Learning Specialization", "issue_date": "2023-08", "issuing_organization": "Coursera" },
        { "certification_name": "Full Stack Web Development", "issue_date": "2023-05", "issuing_organization": "Udemy" }
    ],
    "education": {
        "graduation": { "college_name": "Netaji Subhas University of Technology", "degree": "B.Tech in Computer Science", "percentage": "8.7", "year": "2024" },
        "12th": { "percentage": "89.6", "school_name": "Delhi Public School", "year": "2021" },
        "10th": { "percentage": "92.4", "school_name": "Delhi Public School", "year": "2019" }
    },
    "experience": [
        { "company_name": "TechNova Solutions", "duration": "Jan 2024 - Jun 2024", "role": "Frontend Developer Intern", "workdescription": "Developed responsive UI components with React and Tailwind CSS, improving page load speed by 30%. Collaborated with the backend team to integrate APIs built with Node.js and MongoDB." },
        { "company_name": "CodeCraft Pvt Ltd", "duration": "Jul 2023 - Dec 2023", "role": "Full Stack Developer Intern", "workdescription": "Built REST APIs using Node.js and Express and integrated MongoDB for persistent data storage. Implemented JWT-based authentication to enable secure, scalable full-stack features." }
    ],
    "personal_info": {
        "email": "aarav.sharma@example.com", "github": "github.com/aaravsharma", "linkedin": "linkedin.com/in/aaravsharma", "location": "New Delhi, India", "name": "Aarav Sharma", "phone": "+91-9876543210"
    },
    "projects": [
        { "description": "Built an AI-powered resume builder that tailors outputs based on job descriptions using LLMs and LangChain. Implemented a Node.js backend with MongoDB.", "project_name": "AI Resume Builder", "technologies_used": "React, Node.js, LangChain, Groq API, MongoDB" },
        { "description": "Developed a web application to filter companies by tags such as remote, salary, and tech stack using React and Tailwind CSS.", "project_name": "Job Filtering Platform", "technologies_used": "React, Firebase, Tailwind CSS" }
    ],
    "skills": [
        "React, Node.js, MongoDB, TypeScript, JavaScript, AWS, LangChain, REST APIs, JWT Authentication, Git & GitHub, Tailwind CSS, DSA"
    ],
    "summary": "Junior-to-mid MERN stack developer with experience building scalable web applications using React, Node.js, MongoDB, and TypeScript. Developed AI-integrated solutions using LangChain and embeddings, with a focus on building data-driven dashboards."
}

// ─── Convert Resume JSON → HTML (Word-like alignment) ──────────
const resumeToHtml = (resume) => {
  if (!resume) return '<p>No resume data.</p>'
  let html = ''

  // Helper: create a two-column row using a table (title left, date right)
  const entryRow = (left, right) => {
    return `<table style="width:100%;border-collapse:collapse;margin:6px 0 0 0;"><tr><td style="padding:0;border:none;"><strong style="font-size:11pt;">${left}</strong></td><td style="padding:0;border:none;text-align:right;white-space:nowrap;color:#444;font-size:10pt;">${right}</td></tr></table>`
  }

  // Helper: section heading
  const sectionHeading = (title) => {
    return `<h2 style="font-size:12pt;font-weight:bold;color:#000;text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #000;padding-bottom:2px;margin:14px 0 6px 0;">${title}</h2>`
  }

  // Helper: sub-text (italic, smaller)
  const subText = (text) => {
    return `<p style="font-size:10pt;color:#555;font-style:italic;margin:0 0 2px 0;">${text}</p>`
  }

  // Helper: body paragraph
  const bodyPara = (text) => {
    return `<p style="font-size:11pt;color:#000;margin:2px 0;text-align:justify;line-height:1.4;">${text}</p>`
  }

  // ── Header ──
  if (resume.personal_info) {
    const { name, email, phone, location, linkedin, github } = resume.personal_info
    html += `<h1 style="font-size:20pt;font-weight:bold;color:#000;text-align:center;margin:0 0 2px 0;">${name}</h1>`
    html += `<p style="text-align:center;font-size:10pt;color:#444;margin:0 0 1px 0;">${email} | ${phone} | ${location}</p>`
    html += `<p style="text-align:center;font-size:10pt;color:#0563c1;margin:0 0 4px 0;">${linkedin} | ${github}</p>`
  }

  // ── Summary ──
  if (resume.summary) {
    html += sectionHeading('Summary')
    html += bodyPara(resume.summary)
  }

  // ── Education ──
  if (resume.education) {
    html += sectionHeading('Education')
    const edu = resume.education
    if (edu.graduation) {
      html += entryRow(edu.graduation.college_name, edu.graduation.year)
      html += subText(`${edu.graduation.degree} | GPA: ${edu.graduation.percentage}`)
    }
    if (edu['12th']) {
      html += entryRow(edu['12th'].school_name, edu['12th'].year)
      html += subText(`12th Standard | ${edu['12th'].percentage}%`)
    }
    if (edu['10th']) {
      html += entryRow(edu['10th'].school_name, edu['10th'].year)
      html += subText(`10th Standard | ${edu['10th'].percentage}%`)
    }
  }

  // ── Experience ──
  if (resume.experience) {
    html += sectionHeading('Experience')
    resume.experience.forEach((exp) => {
      html += entryRow(exp.company_name, exp.duration)
      html += `<p style="font-size:10pt;font-style:italic;color:#333;margin:0 0 2px 0;">${exp.role}</p>`
      html += bodyPara(exp.workdescription)
    })
  }

  // ── Projects ──
  if (resume.projects) {
    html += sectionHeading('Projects')
    resume.projects.forEach((proj) => {
      html += `<p style="font-size:11pt;font-weight:bold;color:#000;margin:6px 0 0 0;">${proj.project_name}</p>`
      if (proj.technologies_used) {
        html += subText(`Technologies: ${proj.technologies_used}`)
      }
      if (proj.description) {
        html += bodyPara(proj.description)
      }
    })
  }

  // ── Skills ──
  if (resume.skills) {
    html += sectionHeading('Skills')
    const skillsText = Array.isArray(resume.skills) ? resume.skills.join(', ') : resume.skills
    html += `<p style="font-size:11pt;color:#000;margin:2px 0;">${skillsText}</p>`
  }

  // ── Certifications ──
  if (resume.certifications) {
    html += sectionHeading('Certifications')
    resume.certifications.forEach(c => {
      html += `<p style="font-size:11pt;color:#000;margin:2px 0;">• ${c.certification_name} — ${c.issuing_organization} (${c.issue_date})</p>`
    })
  }

  // ── Achievements ──
  if (resume.achievements) {
    html += sectionHeading('Achievements')
    resume.achievements.forEach(a => {
      html += `<p style="font-size:11pt;color:#000;margin:2px 0;">• ${a.achievement_name} — ${a.description} (${a.date})</p>`
    })
  }

  return html
}

// ─── Convert resume JSON to Word document (UNCHANGED LOGIC) ────
const jsonToDocx = (resume) => {
  const children = []

  const createPara = (text, options = {}) => {
    return new Paragraph({
      children: [new TextRun({ text, ...options })],
      spacing: { after: 120 },
    })
  }

  const createHeading = (text) => {
    return new Paragraph({
      children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 24 })],
      border: { bottom: { color: '000000', size: 6, style: BorderStyle.SINGLE, space: 4 } },
      spacing: { before: 240, after: 120 },
    })
  }

  const createEntryRow = (title, date) => {
    return new Paragraph({
      children: [
        new TextRun({ text: title, bold: true }),
        new TextRun({ text: `        ${date}`, color: '666666' }),
      ],
      spacing: { before: 160, after: 0 },
    })
  }

  const createSubText = (text) => {
    return new Paragraph({
      children: [new TextRun({ text, italics: true, size: 20, color: '555555' })],
      spacing: { after: 80 },
    })
  }

  const createBullet = (text) => {
    return new Paragraph({
      children: [new TextRun({ text: `• ${text}` })],
      indent: { left: 360 },
      spacing: { after: 60 },
    })
  }

  // Personal Info Header
  if (resume.personal_info) {
    const { name, email, phone, location, linkedin, github } = resume.personal_info
    children.push(new Paragraph({
      children: [new TextRun({ text: name, bold: true, size: 36 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }))
    children.push(new Paragraph({
      children: [new TextRun({ text: `${email} | ${phone} | ${location}`, size: 20 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
    }))
    children.push(new Paragraph({
      children: [new TextRun({ text: `${linkedin} | ${github}`, size: 20, color: '0563c1', underline: {} })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }))
  }

  if (resume.summary) {
    children.push(createHeading('Summary'))
    children.push(createPara(resume.summary))
  }

  if (resume.education) {
    children.push(createHeading('Education'))
    const edu = resume.education
    if (edu.graduation) {
      children.push(createEntryRow(edu.graduation.college_name, edu.graduation.year))
      children.push(createSubText(`${edu.graduation.degree} | GPA: ${edu.graduation.percentage}`))
    }
    if (edu['12th']) {
      children.push(createEntryRow(edu['12th'].school_name, edu['12th'].year))
      children.push(createSubText(`12th Standard | ${edu['12th'].percentage}%`))
    }
    if (edu['10th']) {
      children.push(createEntryRow(edu['10th'].school_name, edu['10th'].year))
      children.push(createSubText(`10th Standard | ${edu['10th'].percentage}%`))
    }
  }

  if (resume.experience) {
    children.push(createHeading('Experience'))
    resume.experience.forEach(exp => {
      children.push(createEntryRow(exp.company_name, exp.duration))
      children.push(createSubText(exp.role))
      children.push(createPara(exp.workdescription))
    })
  }

  if (resume.projects) {
    children.push(createHeading('Projects'))
    resume.projects.forEach(proj => {
      children.push(new Paragraph({
        children: [new TextRun({ text: proj.project_name, bold: true })],
        spacing: { before: 160, after: 0 },
      }))
      if (proj.technologies_used) {
        children.push(createSubText(`Technologies: ${proj.technologies_used}`))
      }
      if (proj.description) {
        children.push(createPara(proj.description))
      }
    })
  }

  if (resume.skills) {
    children.push(createHeading('Skills'))
    const skillsText = Array.isArray(resume.skills) ? resume.skills.join(', ') : resume.skills
    children.push(createPara(skillsText))
  }

  if (resume.certifications) {
    children.push(createHeading('Certifications'))
    resume.certifications.forEach(c => {
      children.push(createBullet(`${c.certification_name} — ${c.issuing_organization} (${c.issue_date})`))
    })
  }

  if (resume.achievements) {
    children.push(createHeading('Achievements'))
    resume.achievements.forEach(a => {
      children.push(createBullet(`${a.achievement_name} — ${a.description} (${a.date})`))
    })
  }

  return new Document({
    sections: [{ children }],
  })
}

// ─── Export to Word handler (UNCHANGED) ────────────────────────
const exportToWord = (resume) => {
  const doc = jsonToDocx(resume)
  Packer.toBlob(doc).then((blob) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${resume.personal_info?.name || 'Resume'}.docx`
    a.click()
    URL.revokeObjectURL(url)
  })
}

// ─── Font options ─────────────────────────────────────────────
const FONT_FAMILIES = [
  { label: 'Times New Roman', value: 'Times New Roman' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Calibri', value: 'Calibri' },
  { label: 'Verdana', value: 'Verdana' },
  { label: 'Courier New', value: 'Courier New' },
  { label: 'Segoe UI', value: 'Segoe UI' },
]

const FONT_SIZES = ['8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '32', '36']

// ─── Toolbar Component ────────────────────────────────────────
const Toolbar = ({ editor, resumeData, onImportWord, onExportWord }) => {
  if (!editor) return null

  const setFontSize = (size) => {
    if (size) {
      editor.chain().focus().setMark('textStyle', { fontSize: size + 'pt' }).run()
    }
  }

  return (
    <div className="editor-toolbar">
      {/* ── Undo / Redo ── */}
      <div className="toolbar-group">
        <button onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo">↩</button>
        <button onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo">↪</button>
      </div>
      <div className="toolbar-divider" />

      {/* ── Font Family ── */}
      <div className="toolbar-group">
        <select
          onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
          value={editor.getAttributes('textStyle').fontFamily || 'Times New Roman'}
          title="Font Family"
        >
          {FONT_FAMILIES.map(f => (
            <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.label}</option>
          ))}
        </select>
      </div>

      {/* ── Font Size ── */}
      <div className="toolbar-group">
        <select
          onChange={(e) => setFontSize(e.target.value)}
          title="Font Size"
          defaultValue="11"
        >
          {FONT_SIZES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="toolbar-divider" />

      {/* ── Bold / Italic / Underline / Strike ── */}
      <div className="toolbar-group">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'is-active' : ''} title="Bold" style={{ fontWeight: 'bold' }}>B</button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'is-active' : ''} title="Italic" style={{ fontStyle: 'italic' }}>I</button>
        <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={editor.isActive('underline') ? 'is-active' : ''} title="Underline" style={{ textDecoration: 'underline' }}>U</button>
        <button onClick={() => editor.chain().focus().toggleStrike().run()} className={editor.isActive('strike') ? 'is-active' : ''} title="Strikethrough" style={{ textDecoration: 'line-through' }}>S</button>
      </div>
      <div className="toolbar-divider" />

      {/* ── Text Color ── */}
      <div className="toolbar-group">
        <label title="Text Color" className="color-input-wrapper">
          <span style={{ fontSize: '11px', marginRight: '2px' }}>A</span>
          <input
            type="color"
            onInput={(e) => editor.chain().focus().setColor(e.target.value).run()}
            defaultValue="#000000"
          />
        </label>
      </div>
      <div className="toolbar-divider" />

      {/* ── Text Alignment ── */}
      <div className="toolbar-group">
        <button onClick={() => editor.chain().focus().setTextAlign('left').run()} className={editor.isActive({ textAlign: 'left' }) ? 'is-active' : ''} title="Align Left">⫷</button>
        <button onClick={() => editor.chain().focus().setTextAlign('center').run()} className={editor.isActive({ textAlign: 'center' }) ? 'is-active' : ''} title="Align Center">⫿</button>
        <button onClick={() => editor.chain().focus().setTextAlign('right').run()} className={editor.isActive({ textAlign: 'right' }) ? 'is-active' : ''} title="Align Right">⫸</button>
        <button onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={editor.isActive({ textAlign: 'justify' }) ? 'is-active' : ''} title="Justify">☰</button>
      </div>
      <div className="toolbar-divider" />

      {/* ── Heading / Paragraph ── */}
      <div className="toolbar-group">
        <button onClick={() => editor.chain().focus().setParagraph().run()} className={editor.isActive('paragraph') ? 'is-active' : ''} title="Paragraph">¶</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''} title="Heading 1">H1</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''} title="Heading 2">H2</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={editor.isActive('heading', { level: 3 }) ? 'is-active' : ''} title="Heading 3">H3</button>
      </div>
      <div className="toolbar-divider" />

      {/* ── Lists ── */}
      <div className="toolbar-group">
        <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive('bulletList') ? 'is-active' : ''} title="Bullet List">•</button>
        <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={editor.isActive('orderedList') ? 'is-active' : ''} title="Numbered List">1.</button>
      </div>
      <div className="toolbar-divider" />

      {/* ── Insert ── */}
      <div className="toolbar-group">
        <button onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">—</button>
        <button onClick={() => editor.chain().focus().setHardBreak().run()} title="Line Break">↵</button>
        <button onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} title="Clear Formatting">⌫</button>
      </div>
      <div className="toolbar-divider" />

      {/* ── Import / Export ── */}
      <div className="toolbar-group">
        <label className="action-btn-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px', borderRadius: '4px', cursor: 'pointer' }}>
          <input type="file" accept=".docx" onChange={onImportWord} className="hidden-file-input" />
          📥 Import
        </label>
        <button onClick={() => onExportWord(resumeData)} className="action-btn" title="Export to Word">📤 Export</button>
      </div>
    </div>
  )
}

// ─── Main Editor Component ────────────────────────────────────
const Tiptap = () => {
  const location = useLocation()
  // Use resume passed from the builder (AI-generated or vault), fall back to sample
  const [resumeData, setResumeData] = useState(() => {
    if (location.state?.resume && Object.keys(location.state.resume).length > 0) {
      return location.state.resume
    }
    return opjson
  })
  const [isOverflowing, setIsOverflowing] = useState(false)
  const [showJsonPanel, setShowJsonPanel] = useState(false)
  const [jsonInput, setJsonInput] = useState('')
  const [jsonError, setJsonError] = useState('')
  const fileInputRef = useRef(null)

  // Configure TipTap with all extensions
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      FontFamily,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Color,
    ],
    content: resumeToHtml(resumeData),
    editorProps: {
      attributes: {
        class: 'prose-editor',
      },
    },
  })

  // Update editor when resume data changes
  useEffect(() => {
    if (editor && resumeData) {
      editor.commands.setContent(resumeToHtml(resumeData))
    }
  }, [resumeData, editor])

  // Handle JSON paste and load
  const handleLoadJson = () => {
    setJsonError('')
    try {
      const parsed = JSON.parse(jsonInput.trim())
      if (typeof parsed !== 'object' || Array.isArray(parsed)) {
        setJsonError('JSON must be an object (resume data). Make sure it has fields like personal_info, skills, etc.')
        return
      }
      setResumeData(parsed)
      setShowJsonPanel(false)
      setJsonInput('')
    } catch (e) {
      setJsonError('Invalid JSON: ' + e.message)
    }
  }

  // Handle Word file import (UNCHANGED LOGIC)
  const handleImportWord = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target.result
        const result = await mammoth.convertToHtml({ arrayBuffer })
        if (editor) {
          editor.commands.setContent(result.value)
        }
      } catch (err) {
        console.error('Failed to parse Word file:', err)
        alert('Failed to parse Word file. Please upload a valid .docx file.')
      }
    }
    reader.readAsArrayBuffer(file)
    event.target.value = ''
  }

  return (
    <div className="editor-root">
      {/* Toolbar */}
      <Toolbar
        editor={editor}
        resumeData={resumeData}
        onImportWord={handleImportWord}
        onExportWord={exportToWord}
      />

      {/* ── JSON Import Panel ── */}
      <div style={{ background: '#1a1a2e', borderBottom: '1px solid #333', padding: '0' }}>
        <button
          onClick={() => { setShowJsonPanel(v => !v); setJsonError('') }}
          style={{
            width: '100%', padding: '8px 16px', background: 'transparent',
            color: showJsonPanel ? '#a78bfa' : '#888', border: 'none', cursor: 'pointer',
            textAlign: 'left', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.5px',
            display: 'flex', alignItems: 'center', gap: '6px'
          }}
        >
          <span style={{ fontSize: '10px' }}>{showJsonPanel ? '▼' : '▶'}</span>
          📋 Paste AI-Generated JSON to Load Resume
        </button>

        {showJsonPanel && (
          <div style={{ padding: '12px 16px 16px', borderTop: '1px solid #2a2a3e' }}>
            <p style={{ color: '#888', fontSize: '11px', marginBottom: '8px' }}>
              Paste your AI-generated resume JSON below and click "Load Resume" to populate the editor.
            </p>
            <textarea
              value={jsonInput}
              onChange={e => { setJsonInput(e.target.value); setJsonError('') }}
              placeholder={'{\n  "personal_info": { "name": "...", ... },\n  "skills": [...],\n  ...\n}'}
              rows={8}
              style={{
                width: '100%', background: '#0d0d1a', color: '#c9d1d9', border: '1px solid #333',
                borderRadius: '6px', padding: '10px', fontFamily: 'monospace', fontSize: '12px',
                resize: 'vertical', outline: 'none', boxSizing: 'border-box'
              }}
            />
            {jsonError && (
              <div style={{ color: '#f87171', fontSize: '11px', marginTop: '6px', padding: '6px 10px', background: '#2d1212', borderRadius: '4px' }}>
                ⚠️ {jsonError}
              </div>
            )}
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <button
                onClick={handleLoadJson}
                disabled={!jsonInput.trim()}
                style={{
                  padding: '7px 20px', background: '#7c3aed', color: '#fff',
                  border: 'none', borderRadius: '6px', cursor: jsonInput.trim() ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold', fontSize: '12px', opacity: jsonInput.trim() ? 1 : 0.5
                }}
              >
                ✓ Load Resume
              </button>
              <button
                onClick={() => { setShowJsonPanel(false); setJsonInput(''); setJsonError('') }}
                style={{
                  padding: '7px 16px', background: 'transparent', color: '#888',
                  border: '1px solid #333', borderRadius: '6px', cursor: 'pointer', fontSize: '12px'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Page canvas — dark grey background with white A4 pages */}
      <div className="page-canvas">
        <div className="resume-page">
          <EditorContent editor={editor} />
        </div>
        {isOverflowing && (
          <div className="page-warning">
            ⚠️ Content exceeds one page — edit to fit or use Ctrl+P to print multiple pages
          </div>
        )}
      </div>
      <div className="text-center text-xs text-gray-400 mt-4 pb-8">
        Tip: Content exceeding one page will show a warning above. Use editor tools to condense text.
      </div>
    </div>
  )
}

export default Tiptap

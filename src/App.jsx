import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import ResumeForm from './components/ResumeForm'
import Tiptap from './components/TipTap'
import LandingPage from './components/LandingPage'
import LoginSuccess from './components/LoginSuccess'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/builder" element={<ResumeForm />} />
        <Route path="/editor" element={<Tiptap />} />
        <Route path="/login/success" element={<LoginSuccess />} />
      </Routes>
    </Router>
  )
}

export default App

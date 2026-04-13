import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  CheckCircle, 
  Sparkles, 
  User, 
//   Github, 
//   Twitter, 
//   Linkedin, 
  Menu, 
  X,
  ShieldCheck,
  Zap,
  FileText,
  Cpu
} from 'lucide-react';


// --- Data for Dynamic Demo ---
const ROLES = [
  {
    role: "Web Developer",
    generic: "Experienced in building websites using HTML, CSS, and JS. Worked on several projects for clients.",
    tailored: "Architected scalable frontend systems using React & Next.js, improving PageSpeed scores by 40% and enhancing user retention through responsive UI/UX design."
  },
  {
    role: "AI Engineer",
    generic: "Knowledge of Python and machine learning. Familiar with data sets and AI models.",
    tailored: "Deployed LLM-based solutions using PyTorch and LangChain, optimizing inference latency by 200ms and implementing RAG pipelines for enterprise data."
  },
  {
    role: "Blockchain Dev",
    generic: "Interested in crypto and smart contracts. Understands how blockchain works and can code in Solidity.",
    tailored: "Developed secure, audited Smart Contracts on Ethereum and Polygon, reducing gas fees by 15% through optimized storage patterns and Assembly logic."
  }
];

// --- Sub-Components ---

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-black/70 border-b border-purple-500/20 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">
            Resu<span className="text-purple-500">meAI</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-gray-300 font-medium">
          <a href="#features" className="hover:text-purple-400 transition-colors">Features</a>
          <a href="#demo" className="hover:text-purple-400 transition-colors">How it Works</a>
          <a href="#reviews" className="hover:text-purple-400 transition-colors">Reviews</a>
          <button onClick={() => window.location.href = `${import.meta.env.VITE_API_URL}/login/google`} className="px-5 py-2 rounded-full bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-all shadow-[0_0_15px_rgba(147,51,234,0.4)]">
            Sign In
          </button>
        </div>

        <div className="md:hidden text-white cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-black border-b border-purple-500/20 p-6 flex flex-col gap-4 md:hidden">
          <a href="#features" className="text-gray-300 text-lg" onClick={() => setIsOpen(false)}>Features</a>
          <a href="#demo" className="text-gray-300 text-lg" onClick={() => setIsOpen(false)}>How it Works</a>
          <a href="#reviews" className="text-gray-300 text-lg" onClick={() => setIsOpen(false)}>Reviews</a>
          <button className="w-full py-3 rounded-xl bg-purple-600 text-white font-semibold">Sign In</button>
        </div>
      )}
    </nav>
  );
};

const Hero = () => {
  return (
    <section className="relative pt-32 pb-20 px-6 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/30 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto text-center relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-sm font-medium">
            ✨ Powered by Advanced LLM v5.3
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mt-6 leading-tight">
            Stop applying. <br /> 
            <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
              Start getting hired.
            </span>
          </h1>
          <p className="text-gray-400 mt-6 text-lg md:text-xl max-w-2xl mx-auto">
            Tailor your resume to any Job Description in seconds. We optimize your impact without inventing lies.
          </p>
          <div className="mt-10 flex flex-col md:flex-row gap-4 justify-center">
            <button onClick={() => window.location.href = `${import.meta.env.VITE_API_URL}/login/google`} className="px-8 py-4 rounded-full bg-purple-600 text-white font-bold text-lg hover:bg-purple-700 transition-all flex items-center justify-center gap-2 group">
              Build My Resume <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 rounded-full bg-white/5 text-white font-bold text-lg border border-white/10 hover:bg-white/10 transition-all">
              View Examples
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const TransformationDemo = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % ROLES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="demo" className="py-20 px-6 bg-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white">Real-Time <span className="text-purple-500">AI Optimization</span></h2>
          <p className="text-gray-400 mt-4">Watch the AI transform the same experience for different roles.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 items-center gap-12">
          {/* Generic Resume */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl min-h-[500px] flex flex-col"
          >
            <div className="flex justify-between items-center mb-8">
              <span className="text-zinc-500 font-bold text-xs tracking-widest">GENERIC RESUME</span>
              <div className="w-2 h-2 rounded-full bg-zinc-600" />
            </div>
            <div className="space-y-6">
              <div className="h-6 w-1/3 bg-zinc-800 rounded" />
              <div className="h-4 w-full bg-zinc-800 rounded" />
              <div className="h-4 w-5/6 bg-zinc-800 rounded" />
              <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700 text-zinc-400 text-sm italic leading-relaxed">
                "{ROLES[index].generic}"
              </div>
              <div className="space-y-2">
                <div className="h-3 w-full bg-zinc-800 rounded" />
                <div className="h-3 w-full bg-zinc-800 rounded" />
                <div className="h-3 w-2/3 bg-zinc-800 rounded" />
              </div>
            </div>
          </motion.div>

          {/* Central AI Spark */}
          <div className="flex flex-col items-center justify-center gap-6 relative">
            <div className="text-center">
                <p className="text-gray-500 text-sm mb-2 uppercase tracking-widest">Targeting Role:</p>
                <div className="h-8 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        <motion.span 
                            key={ROLES[index].role}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-purple-400 font-bold text-xl"
                        >
                            {ROLES[index].role}
                        </motion.span>
                    </AnimatePresence>
                </div>
            </div>
            <motion.div 
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }} 
              transition={{ repeat: Infinity, duration: 3 }}
              className="p-8 rounded-full bg-purple-600 shadow-[0_0_60px_rgba(147,51,234,0.6)] z-10"
            >
              <Sparkles className="text-white w-12 h-12" />
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-purple-500/20 rounded-full blur-3xl" />
            </div>
          </div>

          {/* Tailored Resume */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-3xl bg-zinc-900 border-2 border-purple-500/50 shadow-[0_0_40px_rgba(147,51,234,0.2)] min-h-[500px] flex flex-col"
          >
            <div className="flex justify-between items-center mb-8">
              <span className="text-purple-400 font-bold text-xs tracking-widest">AI-TAILORED RESUME</span>
              <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            </div>
            <div className="space-y-6">
              <div className="h-6 w-1/3 bg-purple-500/30 rounded" />
              <div className="h-4 w-full bg-zinc-800 rounded" />
              <div className="h-4 w-5/6 bg-zinc-800 rounded" />
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-purple-500/10 rounded-xl border-l-4 border-purple-500 text-purple-100 text-sm font-medium leading-relaxed shadow-inner"
              >
                "{ROLES[index].tailored}"
              </motion.div>
              <div className="space-y-2">
                <div className="h-3 w-full bg-purple-500/10 rounded" />
                <div className="h-3 w-full bg-purple-500/10 rounded" />
                <div className="h-3 w-2/3 bg-zinc-800 rounded" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    {
      title: "Advanced LLM v5.3",
      desc: "Harnessing the latest in large language models, specifically trained on millions of successful hire resumes.",
      icon: <Cpu className="text-purple-500" />
    },
    {
      title: "Zero Fabrication Policy",
      desc: "Our AI doesn't lie. It re-phrases your actual experience to match JD keywords without adding fake skills.",
      icon: <ShieldCheck className="text-purple-500" />
    },
    {
      title: "ATS-Optimized",
      desc: "Designed to pass the strictest Applicant Tracking Systems by using standard formatting and keyword density.",
      icon: <FileText className="text-purple-500" />
    },
    {
      title: "Instant Transformation",
      desc: "Go from a generic draft to a tailored masterpiece in under 3 seconds. No more manual editing for hours.",
      icon: <Zap className="text-purple-500" />
    }
  ];

  return (
    <section id="features" className="py-20 px-6 bg-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white">Engineered for <span className="text-purple-500">Success</span></h2>
          <p className="text-gray-400 mt-4">Why our AI is the secret weapon for top 1% candidates.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -10 }}
              className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10 backdrop-blur-sm hover:border-purple-500/50 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6">
                {f.icon}
              </div>
              <h3 className="text-white font-bold text-xl mb-3">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Reviews = () => {
  const testimonials = [
    { name: "Alex Rivera", role: "Software Engineer", text: "The AI tailoring feature is insane. I got 3 interviews in one week after using this." },
    { name: "Sarah Chen", role: "Product Designer", text: "Finally, a tool that actually understands Job Descriptions and highlights the right skills." },
    { name: "James Wilson", role: "Marketing Lead", text: "Clean, fast, and effective. My resume looks professional and passes every ATS scan." },
  ];

  return (
    <section id="reviews" className="py-20 px-6 bg-black">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-bold text-white text-center mb-16">Loved by <span className="text-purple-500">Job Seekers</span></h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -10 }}
              className="p-8 rounded-3xl bg-zinc-900/50 border border-white/10 backdrop-blur-sm hover:border-purple-500/50 transition-all"
            >
              <div className="flex gap-1 text-purple-500 mb-4">
                {[...Array(5)].map((_, j) => <CheckCircle key={j} size={16} fill="currentColor" />)}
              </div>
              <p className="text-gray-300 text-lg mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center"><User size={20} className="text-white" /></div>
                <div>
                  <p className="text-white font-bold">{t.name}</p>
                  <p className="text-gray-500 text-sm">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-12 px-6 border-t border-white/10 bg-black text-gray-400">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-white font-bold text-xl">
            <Sparkles className="text-purple-500" /> ResumeAI
          </div>
          <p>Helping the world's talent find their dream jobs through AI-driven optimization.</p>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-white font-semibold">Quick Links</span>
          <a href="#features" className="hover:text-purple-400 transition-colors">Features</a>
          <a href="#" className="hover:text-purple-400 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-purple-400 transition-colors">Terms of Service</a>
        </div>
        <div className="space-y-4">
          <span className="text-white font-semibold">Developed by</span>
          <div className="flex items-center gap-2 text-white">
            <span className="relative">
               Aaryan Bhardwaj 😎
               <span className="absolute -top-1 -right-2 w-2 h-2 bg-purple-500 rounded-full animate-ping" />
            </span>
          </div>
          <div className="flex gap-4">
            {/* <Github className="cursor-pointer hover:text-purple-400" />
            <Twitter className="cursor-pointer hover:text-purple-400" />
            <Linkedin className="cursor-pointer hover:text-purple-400" /> */}
          </div>
        </div>
      </div>
      <div className="text-center mt-12 pt-8 border-t border-white/5 text-sm">
       Made with ❤️    © {new Date().getFullYear()} ResumeAI. All rights reserved.
      </div>
    </footer>
  );
};

export default function LandingPage() {
  return (
    <div className="bg-black min-h-screen font-sans selection:bg-purple-500 selection:text-white scroll-smooth">
      <Navbar />
      <Hero />
      <TransformationDemo />
      <Features />
      <Reviews />
      <Footer />
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Code2, Trophy, Users, Zap, Shield, BarChart3, CheckCircle, ChevronRight, Star, ArrowRight, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { contestService } from '../../services/contest.service';
import ContestCard from '../../components/contest/ContestCard';
import { Contest } from '../../types';

const features = [
  { icon: Trophy, title: 'Contest Management', desc: 'Full lifecycle — create, manage, and run competitive programming contests with one click.', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  { icon: Code2, title: 'Problem Bank', desc: 'Build a rich library of problems with examples, test cases, difficulty ratings, and tags.', color: '#6366F1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.2)' },
  { icon: BarChart3, title: 'Live Leaderboards', desc: 'Real-time rankings with score, penalty, and time tracking throughout the contest.', color: '#22C55E', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  { icon: Users, title: 'Participant Hub', desc: 'Manage registrations, track attendance, and export detailed CSV reports.', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Students, organizers, and admins — each with precisely the right tools.', color: '#06B6D4', bg: 'rgba(6,182,212,0.1)', border: 'rgba(6,182,212,0.2)' },
  { icon: Zap, title: 'Instant Certificates', desc: 'Auto-generate and download professional participation certificates as PDFs.', color: '#EC4899', bg: 'rgba(236,72,153,0.1)', border: 'rgba(236,72,153,0.2)' },
];

const steps = [
  { n: '01', title: 'Create Contest', desc: 'Set up your contest with problems, rules, schedule, and prizes in minutes.' },
  { n: '02', title: 'Invite Students', desc: 'Share the link or password. Students register in seconds.' },
  { n: '03', title: 'Students Solve', desc: 'Participants enter the workspace and submit solutions directly.' },
  { n: '04', title: 'Auto Evaluation', desc: 'Scores calculated, leaderboard updated live.' },
  { n: '05', title: 'Declare Results', desc: 'Mark winners and generate certificates with one click.' },
  { n: '06', title: 'Certificates', desc: 'Download professional PDF certificates for all participants.' },
];

const faqs = [
  { q: 'Is CodeArena free to use?', a: 'Yes! Students participate for free. Organizers can request access to run their own contests.' },
  { q: 'What languages are supported?', a: 'Code submission via textarea or file upload. Support for C++, Python, Java, JavaScript, Go, Rust and more.' },
  { q: 'How are certificates generated?', a: 'After a contest ends, organizers generate certificates with one click. Participants download professional PDFs instantly.' },
  { q: 'Can I run a private contest?', a: 'Absolutely. Set visibility to Private and protect with a password — only invited participants can join.' },
];

export default function Landing() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    contestService.list({ limit: '3', status: 'APPROVED' })
      .then(d => setContests(d.contests || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ background: '#0B1120' }}>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        {/* Background grid */}
        <div className="absolute inset-0 hero-grid opacity-30" />
        {/* Animated blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full animate-blob pointer-events-none"
          style={{ background: 'rgba(99,102,241,0.15)', filter: 'blur(80px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full animate-blob delay-400 pointer-events-none"
          style={{ background: 'rgba(6,182,212,0.12)', filter: 'blur(80px)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)' }} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 relative w-full">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-8 animate-fade-in"
              style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc' }}>
              <Star size={13} className="text-[#F59E0B]" fill="currentColor" />
              The modern contest platform for colleges
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white mb-6 leading-[1.08] tracking-tight animate-fade-in delay-100">
              Code. Compete.<br />
              <span className="gradient-text animate-gradient"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6, #06B6D4, #6366F1)', backgroundSize: '200% auto' }}>
                Conquer.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-[#94A3B8] mb-10 max-w-xl mx-auto leading-relaxed animate-fade-in delay-200">
              CodeArena replaces Google Forms, WhatsApp groups, and spreadsheets with one powerful platform for coding contests and assessments.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-in delay-300">
              <Link to="/register" className="btn-primary text-base px-8 py-3.5 gap-2.5 shadow-[0_4px_24px_rgba(99,102,241,0.4)]">
                Get Started Free <ArrowRight size={18} />
              </Link>
              <Link to="/contests"
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-base text-white transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
                <Play size={16} className="text-[#06B6D4]" /> Explore Contests
              </Link>
            </div>

            {/* Stats row */}
            <div className="flex items-center justify-center gap-8 sm:gap-12 mt-14 animate-fade-in delay-400">
              {[
                { n: '10K+', l: 'Students', c: '#6366F1' },
                { n: '500+', l: 'Contests', c: '#8B5CF6' },
                { n: '50K+', l: 'Submissions', c: '#06B6D4' },
                { n: '100+', l: 'Colleges', c: '#22C55E' },
              ].map(({ n, l, c }) => (
                <div key={l} className="text-center">
                  <p className="text-2xl sm:text-3xl font-black leading-none" style={{ color: c }}>{n}</p>
                  <p className="text-[#475569] text-xs mt-1 font-medium">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6" style={{ background: 'rgba(17,24,39,0.5)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
              FEATURES
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Everything you need</h2>
            <p className="text-[#64748B] max-w-md mx-auto">A complete platform from registration to certificates</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div key={f.title} className="card group animate-fade-in" style={{ animationDelay: `${i * 0.07}s` }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                  style={{ background: f.bg, border: `1px solid ${f.border}`, boxShadow: `0 4px 12px ${f.bg}` }}>
                  <f.icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="text-white font-semibold mb-2 group-hover:text-[#a5b4fc] transition-colors">{f.title}</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Upcoming Contests ────────────────────────────────────────── */}
      {contests.length > 0 && (
        <section className="py-24 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3"
                  style={{ background: 'rgba(34,197,94,0.1)', color: '#86efac', border: '1px solid rgba(34,197,94,0.2)' }}>
                  LIVE SOON
                </span>
                <h2 className="text-3xl font-bold text-white">Upcoming Contests</h2>
              </div>
              <Link to="/contests" className="btn-secondary text-sm flex items-center gap-1.5">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {contests.map(c => <ContestCard key={c.id} contest={c} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── How It Works ─────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6" style={{ background: 'rgba(17,24,39,0.5)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
              HOW IT WORKS
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">From idea to certificates</h2>
            <p className="text-[#64748B]">The entire contest lifecycle in 6 steps</p>
          </div>

          <div className="relative">
            {/* Connecting line */}
            <div className="hidden lg:block absolute top-8 left-12 right-12 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), rgba(6,182,212,0.4), transparent)' }} />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {steps.map((s, i) => (
                <div key={s.n} className="relative card text-center group animate-fade-in" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg mx-auto mb-4 transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: `linear-gradient(135deg, ${i % 2 === 0 ? '#6366F1, #8B5CF6' : '#8B5CF6, #06B6D4'})`,
                      boxShadow: `0 4px 16px rgba(99,102,241,${0.2 + i * 0.03})`,
                    }}>
                    {s.n}
                  </div>
                  <h3 className="text-white font-semibold mb-2">{s.title}</h3>
                  <p className="text-[#64748B] text-sm leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">What students say</h2>
            <p className="text-[#64748B]">Trusted by students and organizers across top colleges</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { name: 'Arjun S.', college: 'IIT Bombay', text: 'Finally a platform that handles everything — no more Google Forms for contest registration!', stars: 5 },
              { name: 'Priya M.', college: 'NIT Trichy', text: 'The leaderboard updates are instant and the certificate feature saved us hours of manual work.', stars: 5 },
              { name: 'Rohit K.', college: 'BITS Pilani', text: 'Organized 3 contests on CodeArena. The organizer dashboard is incredibly intuitive.', stars: 5 },
            ].map((t, i) => (
              <div key={t.name} className="card animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} size={13} className="text-[#F59E0B]" fill="#F59E0B" />
                  ))}
                </div>
                <p className="text-[#94A3B8] text-sm italic leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white text-sm font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{t.name}</p>
                    <p className="text-[#475569] text-xs">{t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6" style={{ background: 'rgba(17,24,39,0.5)' }}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Frequently asked</h2>
            <p className="text-[#64748B]">Everything you need to know about CodeArena</p>
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i}
                className="cursor-pointer transition-all duration-200"
                style={{
                  background: openFaq === i ? 'rgba(99,102,241,0.08)' : 'rgba(17,24,39,0.6)',
                  border: `1px solid ${openFaq === i ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.1)'}`,
                  borderRadius: '16px',
                  padding: '18px 20px',
                }}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <div className="flex items-center justify-between gap-4">
                  <h3 className={`font-medium text-sm transition-colors ${openFaq === i ? 'text-[#a5b4fc]' : 'text-white'}`}>{f.q}</h3>
                  <div className={`w-6 h-6 flex items-center justify-center rounded-lg flex-shrink-0 transition-all duration-200 ${openFaq === i ? 'bg-[rgba(99,102,241,0.2)] text-[#a5b4fc] rotate-45' : 'text-[#475569]'}`}>
                    <ChevronRight size={14} />
                  </div>
                </div>
                {openFaq === i && (
                  <p className="text-[#64748B] text-sm mt-3 leading-relaxed animate-fade-in">{f.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="relative overflow-hidden text-center rounded-3xl p-12"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1), rgba(6,182,212,0.08))',
              border: '1px solid rgba(99,102,241,0.3)',
              boxShadow: '0 0 80px rgba(99,102,241,0.1)',
            }}>
            {/* BG glow */}
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.2) 0%, transparent 70%)' }} />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Ready to compete?</h2>
              <p className="text-[#64748B] mb-8 max-w-sm mx-auto">Join thousands of students already competing on CodeArena</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/register" className="btn-primary px-8 py-3 text-base shadow-[0_4px_24px_rgba(99,102,241,0.4)]">
                  Create Free Account <ArrowRight size={16} />
                </Link>
                <Link to="/contests" className="btn-secondary px-8 py-3 text-base">Explore Contests</Link>
              </div>
              <div className="flex flex-wrap justify-center gap-5 mt-8 text-xs text-[#475569]">
                {['No credit card required', 'Free forever for students', '100+ colleges already using it'].map(t => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle size={12} className="text-[#22C55E]" /> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Trophy, Users, Zap, Shield, BarChart3, CheckCircle, ChevronRight, Star, ArrowRight, Play, Award, ChevronDown, Code2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { contestService } from '../../services/contest.service';
import ContestCard from '../../components/contest/ContestCard';
import AnimatedCounter from '../../components/ui/AnimatedCounter';
import { Contest } from '../../types';

const features = [
  { icon: Trophy,    title: 'Contest Management', desc: 'Full lifecycle — create, manage and run competitive programming contests.', color: '#f59e0b' },
  { icon: Code2,     title: 'Problem Bank',        desc: 'Rich library of problems with examples, test cases, difficulty tags.',       color: '#6366f1' },
  { icon: BarChart3, title: 'Live Leaderboards',   desc: 'Real-time rankings with score, penalty and time tracking.',                  color: '#22c55e' },
  { icon: Users,     title: 'Participant Hub',      desc: 'Manage registrations, track attendance and export CSV reports.',             color: '#8b5cf6' },
  { icon: Shield,    title: 'Role-Based Access',    desc: 'Students, organizers and admins — each with exactly the right tools.',       color: '#06b6d4' },
  { icon: Award,     title: 'Instant Certificates', desc: 'Auto-generate and download professional PDF certificates.',                 color: '#ec4899' },
];

const steps = [
  { n: '01', title: 'Create Contest',  desc: 'Set up with problems, rules, schedule, and prizes.' },
  { n: '02', title: 'Invite Students', desc: 'Share link or password. Students register in seconds.' },
  { n: '03', title: 'Students Solve',  desc: 'Participants enter workspace and submit solutions.' },
  { n: '04', title: 'Auto Evaluation', desc: 'Scores calculated, leaderboard updated live.' },
  { n: '05', title: 'Declare Results', desc: 'Mark winners and generate certificates in one click.' },
  { n: '06', title: 'Certificates',    desc: 'Download professional PDF certificates for all.' },
];

const faqs = [
  { q: 'Is CodeArena free?',            a: 'Yes! Students participate for free. Organizers can request access to run contests.' },
  { q: 'What languages are supported?', a: 'C++, Python, Java, JavaScript, Go, Rust and more via file upload or text.' },
  { q: 'How are certificates made?',    a: 'After a contest, organizers generate PDFs with one click. Instant download.' },
  { q: 'Can I run a private contest?',  a: 'Yes — set visibility to Private with a password. Only invited students can join.' },
];

const testimonials = [
  { name: 'Arjun S.',  college: 'IIT Bombay',  text: 'Finally a platform that handles everything — no more Google Forms!',        stars: 5 },
  { name: 'Priya M.',  college: 'NIT Trichy',  text: 'Instant leaderboard updates and the certificate feature saves hours.',       stars: 5 },
  { name: 'Rohit K.',  college: 'BITS Pilani', text: 'Organized 3 contests on CodeArena. The organizer dashboard is incredible.', stars: 5 },
];

export default function Landing() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  useEffect(() => {
    contestService.list({ limit: '3', status: 'APPROVED' })
      .then(d => setContests(d.contests || []))
      .catch(() => {});
  }, []);

  const heroStyle: React.CSSProperties = {
    /* Fill the full viewport minus navbar (80px) */
    minHeight: 'calc(100vh - 80px)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    padding: '3rem 0',
  };

  const sectionStyle = (alt?: boolean): React.CSSProperties => ({
    padding: '5rem 0',
    background: alt ? 'var(--bg2)' : 'var(--bg)',
  });

  const inner: React.CSSProperties = {
    maxWidth: 1280,
    margin: '0 auto',
    padding: '0 1.5rem',
    width: '100%',
  };

  return (
    <div style={{ background: 'var(--bg)', overflowX: 'hidden' }}>

      {/* ═══ HERO ══════════════════════════════════════════════ */}
      <section style={heroStyle}>
        {/* BG decoration */}
        <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: .2 }} />
        <div style={{ position: 'absolute', top: '20%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(99,102,241,.14)', filter: 'blur(90px)', animation: 'blob 8s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '5%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(6,182,212,.1)', filter: 'blur(80px)', animation: 'blob 8s ease-in-out infinite', animationDelay: '4s', pointerEvents: 'none' }} />

        <div style={{ ...inner, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center', position: 'relative' }}>

          {/* Left copy */}
          <div className="animate-fade-in">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'rgba(99,102,241,.12)', border: '1px solid rgba(99,102,241,.25)', color: '#a5b4fc', fontSize: '.72rem', fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase' as const, marginBottom: 20 }}>
              <Star size={10} fill="currentColor" style={{ color: '#f59e0b' }} />
              Modern Contest Platform for Colleges
            </div>

            <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.6rem)', fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.1, marginBottom: 20, color: 'var(--text)' }}>
              Code. Compete.{' '}
              <span className="gradient-text">Conquer.</span>
            </h1>

            <p style={{ fontSize: 'clamp(.9rem, 1.5vw, 1.05rem)', color: 'var(--text3)', lineHeight: 1.75, marginBottom: 28, maxWidth: 460 }}>
              CodeArena replaces Google Forms, WhatsApp and spreadsheets with one powerful platform for running coding contests at your college.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' as const, marginBottom: 36 }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started Free <ArrowRight size={17} />
              </Link>
              <Link to="/contests" className="btn btn-secondary btn-lg">
                <Play size={15} style={{ color: '#06b6d4' }} /> Browse Contests
              </Link>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' as const }}>
              {[
                { n: 10000, suffix: '+', l: 'Students'    },
                { n: 500,   suffix: '+', l: 'Contests'    },
                { n: 50000, suffix: '+', l: 'Submissions' },
                { n: 100,   suffix: '+', l: 'Colleges'    },
              ].map(({ n, suffix, l }) => (
                <div key={l}>
                  <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 'clamp(1.3rem,2.5vw,1.6rem)', fontWeight: 800, color: '#6366f1', lineHeight: 1 }}>
                    <AnimatedCounter value={n} suffix={suffix} />
                  </p>
                  <p style={{ color: 'var(--text4)', fontSize: '.75rem', marginTop: 3, fontWeight: 500 }}>{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: live contest preview */}
          <div className="animate-fade-in delay-200 landing-hero-right">
            <div style={{ background: 'rgba(13,21,38,.88)', border: '1px solid rgba(99,102,241,.22)', borderRadius: 20, padding: 20, backdropFilter: 'blur(16px)', boxShadow: '0 24px 64px rgba(0,0,0,.5)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <p style={{ color: 'var(--text4)', fontSize: '.65rem', fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: '.07em' }}>Live Contest</p>
                  <p style={{ color: 'var(--text)', fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '.95rem' }}>Winter Coding Championship</p>
                </div>
                <span className="badge badge-live" style={{ fontSize: '.6rem' }}>● LIVE</span>
              </div>
              {[
                { id: 'A', title: 'Two Sum',         diff: 'Easy',   pts: 100, color: '#22c55e' },
                { id: 'B', title: 'Binary Search',   diff: 'Medium', pts: 200, color: '#f59e0b' },
                { id: 'C', title: 'Graph Traversal', diff: 'Hard',   pts: 300, color: '#ef4444' },
              ].map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 10, background: 'rgba(99,102,241,.06)', marginBottom: 7, border: '1px solid rgba(99,102,241,.1)' }}>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: '#6366f1', width: 18, fontSize: '.85rem' }}>{p.id}</span>
                  <span style={{ flex: 1, color: '#cbd5e1', fontSize: '.82rem' }}>{p.title}</span>
                  <span style={{ fontSize: '.62rem', fontWeight: 700, color: p.color, background: `${p.color}18`, padding: '2px 7px', borderRadius: 999, border: `1px solid ${p.color}30` }}>{p.diff}</span>
                  <span style={{ color: '#64748b', fontSize: '.72rem', fontFamily: "'JetBrains Mono',monospace" }}>{p.pts}pts</span>
                </div>
              ))}
              <div style={{ marginTop: 14, padding: '11px', background: 'rgba(0,0,0,.3)', borderRadius: 11, border: '1px solid rgba(99,102,241,.1)' }}>
                <p style={{ color: '#64748b', fontSize: '.62rem', fontWeight: 700, textTransform: 'uppercase' as const, marginBottom: 9, letterSpacing: '.07em' }}>Leaderboard</p>
                {[
                  { rank: '🥇', name: 'Alice K.', score: 600, college: 'IIT Bombay'  },
                  { rank: '🥈', name: 'Bob R.',   score: 500, college: 'NIT Trichy'  },
                  { rank: '🥉', name: 'Carol M.', score: 400, college: 'BITS Pilani' },
                ].map(e => (
                  <div key={e.name} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
                    <span style={{ fontSize: '.85rem' }}>{e.rank}</span>
                    <span style={{ flex: 1, color: '#cbd5e1', fontSize: '.78rem' }}>{e.name}</span>
                    <span style={{ color: '#64748b', fontSize: '.68rem' }}>{e.college}</span>
                    <span style={{ color: '#a5b4fc', fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", fontSize: '.78rem' }}>{e.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: single column */}
        <style>{`
          @media(max-width:900px){
            .landing-grid { grid-template-columns: 1fr !important; }
            .landing-hero-right { display: none !important; }
          }
        `}</style>
      </section>

      {/* ═══ FEATURES ══════════════════════════════════════════ */}
      <section style={sectionStyle(true)}>
        <div style={inner}>
          <div style={{ textAlign: 'center', marginBottom: 44 }}>
            <div style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 999, background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.2)', color: '#a5b4fc', fontSize: '.68rem', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' as const, marginBottom: 14 }}>Features</div>
            <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2.2rem)', fontFamily: "'Poppins',sans-serif", fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>Everything you need</h2>
            <p style={{ color: 'var(--text3)', maxWidth: 480, margin: '0 auto', lineHeight: 1.65, fontSize: '.9rem' }}>A complete platform — from registration to certificates.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
            {features.map((f, i) => (
              <div key={f.title} className="card animate-fade-in" style={{ animationDelay: `${i * .06}s` }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${f.color}15`, border: `1px solid ${f.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  <f.icon size={19} style={{ color: f.color }} />
                </div>
                <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', marginBottom: 7, color: 'var(--text)' }}>{f.title}</h3>
                <p style={{ color: 'var(--text3)', fontSize: '.84rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ UPCOMING CONTESTS ═════════════════════════════════ */}
      {contests.length > 0 && (
        <section style={sectionStyle()}>
          <div style={inner}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, gap: 16, flexWrap: 'wrap' as const }}>
              <div>
                <div style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 999, background: 'rgba(34,197,94,.1)', border: '1px solid rgba(34,197,94,.2)', color: '#86efac', fontSize: '.68rem', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' as const, marginBottom: 10 }}>Live Soon</div>
                <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 'clamp(1.4rem,2.5vw,1.8rem)', color: 'var(--text)' }}>Upcoming Contests</h2>
              </div>
              <Link to="/contests" className="btn btn-secondary" style={{ gap: 6, fontSize: '.8rem' }}>
                View all <ChevronRight size={13} />
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
              {contests.map(c => <ContestCard key={c.id} contest={c} />)}
            </div>
          </div>
        </section>
      )}

      {/* ═══ HOW IT WORKS ══════════════════════════════════════ */}
      <section style={sectionStyle(true)}>
        <div style={inner}>
          <div style={{ textAlign: 'center', marginBottom: 44 }}>
            <div style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 999, background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.2)', color: '#a5b4fc', fontSize: '.68rem', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' as const, marginBottom: 14 }}>Process</div>
            <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2.2rem)', fontFamily: "'Poppins',sans-serif", fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>From idea to certificates</h2>
            <p style={{ color: 'var(--text3)', maxWidth: 440, margin: '0 auto', lineHeight: 1.65, fontSize: '.9rem' }}>The entire contest lifecycle in 6 simple steps.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
            {steps.map((s, i) => (
              <div key={s.n} className="card animate-fade-in" style={{ animationDelay: `${i * .06}s`, textAlign: 'center', padding: 20 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '.9rem', color: '#fff', boxShadow: '0 4px 14px rgba(99,102,241,.4)' }}>
                  {s.n}
                </div>
                <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, marginBottom: 7, fontSize: '.9rem', color: 'var(--text)' }}>{s.title}</h3>
                <p style={{ color: 'var(--text3)', fontSize: '.82rem', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ══════════════════════════════════════ */}
      <section style={sectionStyle()}>
        <div style={inner}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 'clamp(1.5rem,3vw,2.2rem)', marginBottom: 10, color: 'var(--text)' }}>Loved by students</h2>
            <p style={{ color: 'var(--text3)', fontSize: '.9rem' }}>Trusted by competitive programmers at India's top colleges</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
            {testimonials.map((t, i) => (
              <div key={t.name} className="card animate-fade-in" style={{ animationDelay: `${i * .08}s` }}>
                <div style={{ display: 'flex', gap: 3, marginBottom: 12 }}>
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} size={12} fill="#f59e0b" style={{ color: '#f59e0b' }} />
                  ))}
                </div>
                <p style={{ color: 'var(--text2)', fontSize: '.875rem', lineHeight: 1.7, fontStyle: 'italic', marginBottom: 16 }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '.875rem', flexShrink: 0 }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '.85rem', color: 'var(--text)' }}>{t.name}</p>
                    <p style={{ color: 'var(--text4)', fontSize: '.72rem' }}>{t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══════════════════════════════════════════════ */}
      <section style={sectionStyle(true)}>
        <div style={{ ...inner, maxWidth: 680 }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: 'clamp(1.5rem,3vw,2.2rem)', marginBottom: 10, color: 'var(--text)' }}>Frequently asked</h2>
            <p style={{ color: 'var(--text3)', fontSize: '.9rem' }}>Everything you need to know about CodeArena</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {faqs.map((f, i) => (
              <div key={i} onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ background: openFaq === i ? 'rgba(99,102,241,.08)' : 'var(--card)', border: `1px solid ${openFaq === i ? 'rgba(99,102,241,.3)' : 'var(--border)'}`, borderRadius: 14, padding: '14px 18px', cursor: 'pointer', transition: 'all .2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <p style={{ fontWeight: 600, fontSize: '.875rem', color: openFaq === i ? '#a5b4fc' : 'var(--text)' }}>{f.q}</p>
                  <ChevronDown size={15} style={{ color: openFaq === i ? '#a5b4fc' : 'var(--text4)', transform: openFaq === i ? 'rotate(180deg)' : '', transition: 'transform .2s', flexShrink: 0 }} />
                </div>
                {openFaq === i && <p style={{ color: 'var(--text3)', fontSize: '.85rem', marginTop: 10, lineHeight: 1.65 }}>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══════════════════════════════════════════════ */}
      <section style={sectionStyle()}>
        <div style={{ ...inner, maxWidth: 660, textAlign: 'center' }}>
          <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,.12),rgba(139,92,246,.08),rgba(6,182,212,.06))', border: '1px solid rgba(99,102,241,.25)', borderRadius: 22, padding: 'clamp(32px,5vw,56px) clamp(20px,5vw,40px)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,rgba(99,102,241,.5),transparent)' }} />
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2.2rem)', marginBottom: 12, color: 'var(--text)' }}>Ready to compete?</h2>
            <p style={{ color: 'var(--text3)', marginBottom: 28, lineHeight: 1.65, fontSize: '.9rem' }}>Join thousands of students already competing on CodeArena.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' as const }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Free Account <ArrowRight size={16} />
              </Link>
              <Link to="/contests" className="btn btn-secondary btn-lg">Explore Contests</Link>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 24, flexWrap: 'wrap' as const }}>
              {['No credit card', 'Free for students', '100+ colleges'].map(t => (
                <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text4)', fontSize: '.78rem' }}>
                  <CheckCircle size={12} style={{ color: '#22c55e' }} /> {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

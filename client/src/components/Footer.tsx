import { Link } from 'react-router-dom';
import { Code2, Mail, ExternalLink, Zap, BookOpen, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: 'linear-gradient(180deg, #0B1120 0%, #070d1a 100%)', borderTop: '1px solid rgba(99,102,241,0.12)' }} className="mt-20 relative overflow-hidden">
      {/* top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-[#6366F1] to-transparent opacity-50" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 font-bold text-xl mb-4 w-fit group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-lg group-hover:shadow-[0_0_16px_rgba(99,102,241,0.5)] transition-shadow">
                <Code2 size={18} className="text-white" />
              </div>
              <span className="gradient-text">CodeArena</span>
            </Link>
            <p className="text-[#64748B] text-sm leading-relaxed max-w-xs">
              The modern platform for coding contests and assessments. Built for students, organizers, and institutions.
            </p>
            <div className="flex gap-2 mt-5">
              {[
                { icon: ExternalLink, href: '#', label: 'GitHub' },
                { icon: Mail, href: 'mailto:hello@codearena.dev', label: 'Email' },
                { icon: Zap, href: '#', label: 'Discord' },
              ].map(({ icon: Icon, href, label }) => (
                <a key={label} href={href}
                  className="w-9 h-9 flex items-center justify-center rounded-xl border border-[rgba(99,102,241,0.2)] text-[#64748B] hover:text-white hover:border-[rgba(99,102,241,0.5)] hover:bg-[rgba(99,102,241,0.12)] transition-all duration-200"
                  title={label}>
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm flex items-center gap-2">
              <BookOpen size={14} className="text-[#6366F1]" /> Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/contests', label: 'Browse Contests' },
                { to: '/register', label: 'Get Started' },
                { to: '/login', label: 'Login' },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-[#64748B] hover:text-white transition-colors hover:translate-x-1 inline-flex items-center gap-1 duration-150">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm flex items-center gap-2">
              <Shield size={14} className="text-[#8B5CF6]" /> Legal
            </h4>
            <ul className="space-y-2.5 text-sm">
              {['Privacy Policy', 'Terms of Service', 'Contact Us'].map(label => (
                <li key={label}>
                  <a href="#" className="text-[#64748B] hover:text-white transition-colors duration-150">{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="divider-gradient mt-10" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
          <p className="text-[#475569]">© {new Date().getFullYear()} CodeArena. All rights reserved.</p>
          <p className="text-[#334155] text-xs">Built with React, Node.js & PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}

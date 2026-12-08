import { Link } from 'react-router-dom';
import { Code2, Mail, Zap, BookOpen, Shield, ExternalLink } from 'lucide-react';

export default function Footer() {
  const socialLinks = [
    { icon: ExternalLink, href: '#', label: 'GitHub' },
    { icon: Mail, href: 'mailto:hello@codearena.dev', label: 'Email' },
    { icon: Zap, href: '#', label: 'Discord' },
  ];

  const platformLinks = [
    { to: '/contests', label: 'Browse Contests' },
    { to: '/register', label: 'Get Started' },
    { to: '/login', label: 'Login' },
  ];

  const legalLinks = ['Privacy Policy', 'Terms of Service', 'Contact Us'];

  return (
    <footer className="mt-20 relative overflow-hidden"
      style={{ background: 'var(--c-sidebar)', borderTop: '1px solid var(--c-border-dim)' }}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px opacity-40 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent, #6366F1, transparent)' }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4 w-fit">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                <Code2 size={18} />
              </div>
              <span className="gradient-text font-bold text-xl">CodeArena</span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: 'var(--c-text-dim)' }}>
              The modern platform for coding contests and assessments. Built for students, organizers, and institutions.
            </p>
            <div className="flex gap-2 mt-5">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} aria-label={label}
                  className="w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200"
                  style={{ border: '1px solid var(--c-border)', color: 'var(--c-text-dim)' }}>
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="font-semibold mb-4 text-sm flex items-center gap-2" style={{ color: 'var(--c-text)' }}>
              <BookOpen size={14} style={{ color: '#6366F1' }} /> Platform
            </h4>
            <ul className="space-y-2.5">
              {platformLinks.map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-sm transition-colors duration-150" style={{ color: 'var(--c-text-dim)' }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4 text-sm flex items-center gap-2" style={{ color: 'var(--c-text)' }}>
              <Shield size={14} style={{ color: '#8B5CF6' }} /> Legal
            </h4>
            <ul className="space-y-2.5">
              {legalLinks.map(label => (
                <li key={label}>
                  <a href="#" className="text-sm transition-colors duration-150" style={{ color: 'var(--c-text-dim)' }}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 h-px" style={{ background: 'linear-gradient(90deg, transparent, var(--c-border), transparent)' }} />

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-6">
          <p className="text-sm" style={{ color: 'var(--c-text-dim)' }}>
            © {new Date().getFullYear()} CodeArena. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: 'var(--c-text-dim)' }}>
            Built with React, Node.js &amp; PostgreSQL
          </p>
        </div>
      </div>
    </footer>
  );
}

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Bell, Shield, Palette, Eye, EyeOff, Check, Camera, Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { profileService } from '../../services/profile.service';
import { authService } from '../../services/auth.service';
import TopBar from '../../components/ui/TopBar';
import Alert from '../../components/ui/Alert';
import Avatar from '../../components/ui/Avatar';
import toast from 'react-hot-toast';

// ─── Schemas ──────────────────────────────────────────────────────────────────
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  college: z.string().optional(),
  bio: z.string().max(200, 'Bio max 200 chars').optional(),
  github: z.string().optional(),
  linkedin: z.string().optional(),
  website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

const securitySchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword: z.string().min(8, 'Minimum 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

type ProfileForm = z.infer<typeof profileSchema>;
type SecurityForm = z.infer<typeof securitySchema>;

// ─── Shared form field ────────────────────────────────────────────────────────
function Field({ label, error, hint, children, required }: { label: string; error?: string; hint?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>
        {label}{required && <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {error && (
        <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span>⚠</span> {error}
        </p>
      )}
      {hint && !error && (
        <p style={{ color: 'var(--text4)', fontSize: '0.75rem', marginTop: 5 }}>{hint}</p>
      )}
    </div>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  { key: 'profile',       label: 'Profile',       icon: User    },
  { key: 'theme',         label: 'Appearance',    icon: Palette },
  { key: 'notifications', label: 'Notifications', icon: Bell    },
  { key: 'security',      label: 'Security',      icon: Shield  },
] as const;
type TabKey = typeof TABS[number]['key'];

// ─── Notification prefs ───────────────────────────────────────────────────────
const NOTIF_OPTIONS = [
  { key: 'contestStarted',   label: 'Contest started',         hint: 'When a contest you registered for begins' },
  { key: 'contestEndingSoon',label: 'Contest ending soon',     hint: '30 minutes before your contest ends' },
  { key: 'submissionResult', label: 'Submission results',      hint: 'When your code is evaluated' },
  { key: 'announcements',    label: 'Contest announcements',   hint: 'Updates from organizers during a contest' },
  { key: 'certificates',     label: 'Certificates ready',      hint: 'When your certificate is generated' },
  { key: 'roleChanges',      label: 'Role & account changes',  hint: 'Admin actions on your account' },
];

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<TabKey>('profile');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [secSuccess, setSecSuccess] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean>>({
    contestStarted: true, contestEndingSoon: true, submissionResult: true,
    announcements: true, certificates: true, roleChanges: false,
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Profile form
  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      college: user?.college || '',
      bio: user?.profile?.bio || '',
      github: user?.profile?.github || '',
      linkedin: user?.profile?.linkedin || '',
      website: user?.profile?.website || '',
    },
  });

  // Security form
  const secForm = useForm<SecurityForm>({ resolver: zodResolver(securitySchema) });

  const onProfileSave = async (data: ProfileForm) => {
    try {
      await profileService.update(data);
      await refreshUser();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 4000);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
  };

  const onSecuritySave = async (data: SecurityForm) => {
    try {
      await authService.changePassword(data.currentPassword, data.newPassword);
      secForm.reset();
      setSecSuccess(true);
      setTimeout(() => setSecSuccess(false), 4000);
      toast.success('Password changed!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to change password';
      secForm.setError('currentPassword', { message: msg });
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    setAvatarUploading(true);
    try {
      await profileService.uploadAvatar(file);
      await refreshUser();
      toast.success('Avatar updated!');
    } catch { toast.error('Upload failed'); }
    finally { setAvatarUploading(false); }
  };

  const inputStyle = { width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.65rem 0.9rem', color: 'var(--text)', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit', transition: 'all 0.18s' };

  return (
    <div className="animate-fade-in" style={{ maxWidth: 900 }}>
      <TopBar title="Settings" subtitle="Manage your account preferences" breadcrumbs={[{ label: 'Settings' }]} />

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24 }}>
        {/* Sidebar nav */}
        <nav aria-label="Settings navigation">
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                aria-current={tab === t.key ? 'page' : undefined}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10,
                  background: tab === t.key ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.12))' : 'transparent',
                  border: tab === t.key ? '1px solid rgba(99,102,241,0.28)' : '1px solid transparent',
                  color: tab === t.key ? '#a5b4fc' : '#64748B', fontWeight: tab === t.key ? 600 : 500,
                  fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                }}
                onMouseEnter={e => { if (tab !== t.key) { (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.08)'; (e.currentTarget as HTMLElement).style.color = '#fff'; } }}
                onMouseLeave={e => { if (tab !== t.key) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#64748B'; } }}>
                <t.icon size={15} />
                {t.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Content */}
        <div>
          {/* ── Profile ── */}
          {tab === 'profile' && (
            <form onSubmit={profileForm.handleSubmit(onProfileSave)}>
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 28 }}>
                <h2 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 24 }}>Profile Information</h2>

                {profileSuccess && <Alert type="success" message="Profile updated successfully!" className="mb-5" />}

                {/* Avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                  <div style={{ position: 'relative' }}>
                    <Avatar src={user?.profile?.avatarUrl} name={user?.name || 'U'} size="lg" />
                    <button type="button" onClick={() => fileRef.current?.click()}
                      disabled={avatarUploading}
                      style={{ position: 'absolute', bottom: -2, right: -2, width: 26, height: 26, borderRadius: 8, background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', border: '2px solid #0B1120', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Camera size={12} style={{ color: '#fff' }} />
                    </button>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Upload avatar" onChange={handleAvatarChange} />
                  </div>
                  <div>
                    <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 4 }}>{user?.name}</p>
                    <p style={{ color: '#64748B', fontSize: '0.8rem' }}>PNG, JPG or WebP — max 2MB</p>
                    {avatarUploading && <p style={{ color: '#a5b4fc', fontSize: '0.75rem', marginTop: 4 }}>Uploading…</p>}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Full Name" error={profileForm.formState.errors.name?.message} required>
                      <input {...profileForm.register('name')} style={inputStyle} placeholder="John Doe" aria-label="Full name"
                        onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                        onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#334155'} />
                    </Field>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="College / Institution" hint="Where you study or work">
                      <input {...profileForm.register('college')} style={inputStyle} placeholder="MIT, IIT Bombay…"
                        onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                        onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#334155'} />
                    </Field>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Bio" error={profileForm.formState.errors.bio?.message} hint="A short description about yourself (max 200 chars)">
                      <textarea {...profileForm.register('bio')} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Competitive programmer from…"
                        onFocus={e => (e.target as HTMLTextAreaElement).style.borderColor = '#6366F1'}
                        onBlur={e => (e.target as HTMLTextAreaElement).style.borderColor = '#334155'} />
                    </Field>
                  </div>
                  <Field label="GitHub Username" hint="e.g. johndoe (no @)">
                    <input {...profileForm.register('github')} style={inputStyle} placeholder="johndoe"
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#334155'} />
                  </Field>
                  <Field label="LinkedIn Username" hint="e.g. john-doe-123">
                    <input {...profileForm.register('linkedin')} style={inputStyle} placeholder="john-doe-123"
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#334155'} />
                  </Field>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Website" error={profileForm.formState.errors.website?.message} hint="Your personal website or portfolio">
                      <input {...profileForm.register('website')} style={inputStyle} placeholder="https://johndoe.dev"
                        onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                        onBlur={e => (e.target as HTMLInputElement).style.borderColor = '#334155'} />
                    </Field>
                  </div>
                </div>

                <button type="submit" disabled={profileForm.formState.isSubmitting} className="btn-primary" style={{ gap: 8, padding: '0.6rem 1.5rem' }}>
                  {profileForm.formState.isSubmitting ? (
                    <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  ) : <Check size={15} />}
                  Save Profile
                </button>
              </div>
            </form>
          )}

          {/* ── Appearance ── */}
          {tab === 'theme' && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 28 }}>
              <h2 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Appearance</h2>
              <p style={{ color: 'var(--text4)', fontSize: '0.875rem', marginBottom: 24 }}>Choose how CodeArena looks for you</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
                {([
                  { key: 'dark', label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
                  { key: 'light', label: 'Light', icon: Sun, desc: 'For bright environments' },
                  { key: 'system', label: 'System', icon: Monitor, desc: 'Follows OS setting' },
                ] as const).map(opt => {
                  const isActive = opt.key === theme || (opt.key === 'system' && false);
                  return (
                    <button key={opt.key} type="button" onClick={() => { if (opt.key !== 'system') toggleTheme(); }}
                      style={{
                        padding: '18px 16px', borderRadius: 16, cursor: 'pointer', textAlign: 'center',
                        background: isActive ? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.1))' : 'rgba(11,17,32,0.5)',
                        border: isActive ? '2px solid rgba(99,102,241,0.45)' : '1px solid #334155',
                        boxShadow: isActive ? '0 0 16px rgba(99,102,241,0.15)' : undefined,
                        transition: 'all 0.2s',
                      }}>
                      <opt.icon size={28} style={{ color: isActive ? '#a5b4fc' : '#475569', margin: '0 auto 10px' }} />
                      <p style={{ color: isActive ? 'var(--text)' : 'var(--text3)', fontWeight: 600, fontSize: '0.875rem', marginBottom: 4 }}>{opt.label}</p>
                      <p style={{ color: 'var(--text4)', fontSize: '0.75rem' }}>{opt.desc}</p>
                      {isActive && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366F1', margin: '10px auto 0', boxShadow: '0 0 8px rgba(99,102,241,0.6)' }} />}
                    </button>
                  );
                })}
              </div>

              <div style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 12, padding: '14px 16px' }}>
                <p style={{ color: '#a5b4fc', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Color Palette</p>
                <p style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: 12 }}>Current theme uses Indigo + Purple + Cyan accent</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['#6366F1', '#8B5CF6', '#06B6D4', '#22C55E', '#F59E0B', '#EF4444'].map(c => (
                    <div key={c} style={{ width: 28, height: 28, borderRadius: 8, background: c, boxShadow: `0 0 8px ${c}60` }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Notifications ── */}
          {tab === 'notifications' && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 28 }}>
              <h2 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Notification Preferences</h2>
              <p style={{ color: 'var(--text4)', fontSize: '0.875rem', marginBottom: 24 }}>Control which notifications you receive</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {NOTIF_OPTIONS.map(opt => (
                  <label key={opt.key}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: 12, cursor: 'pointer', transition: 'background 0.15s', background: 'rgba(11,17,32,0.4)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.06)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(11,17,32,0.4)'}>
                    <div>
                      <p style={{ color: 'var(--text)', fontSize: '0.875rem', fontWeight: 500, marginBottom: 2 }}>{opt.label}</p>
                      <p style={{ color: '#475569', fontSize: '0.75rem' }}>{opt.hint}</p>
                    </div>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <input type="checkbox" className="sr-only" checked={notifPrefs[opt.key]} onChange={e => setNotifPrefs(p => ({ ...p, [opt.key]: e.target.checked }))} aria-label={opt.label} />
                      <div
                        onClick={() => setNotifPrefs(p => ({ ...p, [opt.key]: !p[opt.key] }))}
                        style={{
                          width: 44, height: 24, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
                          background: notifPrefs[opt.key] ? 'linear-gradient(135deg,#6366F1,#8B5CF6)' : '#334155',
                          boxShadow: notifPrefs[opt.key] ? '0 0 10px rgba(99,102,241,0.4)' : undefined,
                          position: 'relative',
                        }}>
                        <div style={{
                          position: 'absolute', top: 3, left: notifPrefs[opt.key] ? 23 : 3,
                          width: 18, height: 18, borderRadius: '50%', background: '#fff',
                          transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                        }} />
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              <button type="button" className="btn-primary" style={{ marginTop: 20, gap: 8 }}
                onClick={() => { toast.success('Notification preferences saved'); }}>
                <Check size={15} /> Save Preferences
              </button>
            </div>
          )}

          {/* ── Security ── */}
          {tab === 'security' && (
            <form onSubmit={secForm.handleSubmit(onSecuritySave)}>
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 28 }}>
                <h2 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Change Password</h2>
                <p style={{ color: 'var(--text4)', fontSize: '0.875rem', marginBottom: 24 }}>Keep your account secure with a strong password</p>

                {secSuccess && <Alert type="success" message="Password changed successfully! Please use your new password next time you sign in." className="mb-5" />}

                <Field label="Current Password" error={secForm.formState.errors.currentPassword?.message} required>
                  <div style={{ position: 'relative' }}>
                    <input {...secForm.register('currentPassword')} type={showCurrent ? 'text' : 'password'}
                      style={{ ...inputStyle, paddingRight: '2.5rem' }} placeholder="Your current password" autoComplete="current-password"
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = secForm.formState.errors.currentPassword ? '#EF4444' : '#334155'} />
                    <button type="button" onClick={() => setShowCurrent(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                      {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </Field>

                <Field label="New Password" error={secForm.formState.errors.newPassword?.message} hint="At least 8 characters with letters and numbers" required>
                  <div style={{ position: 'relative' }}>
                    <input {...secForm.register('newPassword')} type={showNew ? 'text' : 'password'}
                      style={{ ...inputStyle, paddingRight: '2.5rem' }} placeholder="New password" autoComplete="new-password"
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = secForm.formState.errors.newPassword ? '#EF4444' : '#334155'} />
                    <button type="button" onClick={() => setShowNew(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                      {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </Field>

                <Field label="Confirm New Password" error={secForm.formState.errors.confirmPassword?.message} required>
                  <input {...secForm.register('confirmPassword')} type="password"
                    style={{ ...inputStyle, borderColor: secForm.formState.errors.confirmPassword ? '#EF4444' : '#334155' }}
                    placeholder="Repeat new password" autoComplete="new-password"
                    onFocus={e => (e.target as HTMLInputElement).style.borderColor = '#6366F1'}
                    onBlur={e => (e.target as HTMLInputElement).style.borderColor = secForm.formState.errors.confirmPassword ? '#EF4444' : '#334155'} />
                </Field>

                <button type="submit" disabled={secForm.formState.isSubmitting} className="btn-primary" style={{ gap: 8, padding: '0.6rem 1.5rem' }}>
                  {secForm.formState.isSubmitting ? (
                    <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                  ) : <Shield size={15} />}
                  Update Password
                </button>
              </div>

              {/* Danger zone */}
              <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 20, padding: 24, marginTop: 20 }}>
                <h3 style={{ color: '#f87171', fontWeight: 700, marginBottom: 6 }}>Danger Zone</h3>
                <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: 16 }}>Once you delete your account, there is no going back. All your data will be permanently removed.</p>
                <button type="button" className="btn-danger" style={{ gap: 8 }}
                  onClick={() => toast.error('Please contact support to delete your account')}>
                  Delete Account
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

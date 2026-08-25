import { Link } from 'react-router-dom';
import { Trophy, Code2, Award, Users, FileText, Bell, BarChart3, BookOpen, Inbox } from 'lucide-react';

// ─── Base empty state shell ────────────────────────────────────────────────
interface BaseProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

function Base({ title, description, action, className = '', children }: BaseProps & { children: React.ReactNode }) {
  return (
    <div className={`animate-fade-in ${className}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
      {children}
      <h3 style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>{title}</h3>
      <p style={{ color: '#64748B', fontSize: '0.875rem', lineHeight: 1.6, maxWidth: 320, marginBottom: action ? 24 : 0 }}>{description}</p>
      {action}
    </div>
  );
}

// SVG illustration for each entity
function Illustration({ icon: Icon, color, glow }: { icon: typeof Trophy; color: string; glow: string }) {
  return (
    <div style={{ position: 'relative', marginBottom: 24 }}>
      {/* Outer glow ring */}
      <div style={{ position: 'absolute', inset: -16, borderRadius: '50%', background: `radial-gradient(circle, ${glow} 0%, transparent 70%)`, opacity: 0.4 }} />
      {/* Ring 1 */}
      <div style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: `1px dashed ${color}30`, animation: 'spin 20s linear infinite' }} />
      {/* Icon box */}
      <div style={{
        position: 'relative', width: 80, height: 80, borderRadius: 24,
        background: `linear-gradient(135deg, ${color}18, ${color}08)`,
        border: `1px solid ${color}25`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 8px 24px ${color}20`,
        animation: 'float 3s ease-in-out infinite',
      }}>
        <Icon size={36} style={{ color, opacity: 0.85 }} />
      </div>
    </div>
  );
}

// ─── Entity-specific empty states ──────────────────────────────────────────

export function EmptyContests({ isOrganizer }: { isOrganizer?: boolean }) {
  return (
    <Base title="No contests yet" description={isOrganizer ? "You haven't created any contests. Create your first one and start running competitions." : "No contests match your filters. Try adjusting them or check back later."}>
      <Illustration icon={Trophy} color="#6366F1" glow="rgba(99,102,241,0.3)" />
      {isOrganizer
        ? <Link to="/organizer/contests/create" className="btn-primary" style={{ gap: 8 }}>Create First Contest</Link>
        : <Link to="/contests" className="btn-secondary" style={{ gap: 8 }}>Browse All Contests</Link>}
    </Base>
  );
}

export function EmptyProblems({ isOrganizer }: { isOrganizer?: boolean }) {
  return (
    <Base title="No problems found" description={isOrganizer ? "Your problem bank is empty. Start building your library with coding challenges." : "No problems match your search. Try different keywords or filters."}>
      <Illustration icon={Code2} color="#8B5CF6" glow="rgba(139,92,246,0.3)" />
      {isOrganizer && <Link to="/organizer/problems/create" className="btn-primary" style={{ gap: 8 }}>Create First Problem</Link>}
    </Base>
  );
}

export function EmptySubmissions() {
  return (
    <Base title="No submissions yet" description="You haven't submitted any solutions. Jump into a contest or browse problems to start solving.">
      <Illustration icon={Code2} color="#06B6D4" glow="rgba(6,182,212,0.3)" />
      <Link to="/contests" className="btn-primary" style={{ gap: 8 }}>Find a Contest</Link>
    </Base>
  );
}

export function EmptyCertificates() {
  return (
    <Base title="No certificates earned" description="Complete a contest to earn your first certificate. Certificates are downloadable as professional PDFs.">
      <Illustration icon={Award} color="#F59E0B" glow="rgba(245,158,11,0.3)" />
      <Link to="/contests" className="btn-primary" style={{ gap: 8 }}>Browse Contests</Link>
    </Base>
  );
}

export function EmptyUsers() {
  return (
    <Base title="No users found" description="No users match your current search or filter criteria. Try adjusting them.">
      <Illustration icon={Users} color="#22C55E" glow="rgba(34,197,94,0.3)" />
      <button className="btn-secondary" onClick={() => window.location.reload()}>Clear Filters</button>
    </Base>
  );
}

export function EmptyReports() {
  return (
    <Base title="No reports here" description="There are no reports matching the selected status. The platform is running smoothly.">
      <Illustration icon={FileText} color="#22C55E" glow="rgba(34,197,94,0.3)" />
      <p style={{ color: '#22C55E', fontSize: '0.8rem', fontWeight: 600 }}>✓ All clear</p>
    </Base>
  );
}

export function EmptyNotifications() {
  return (
    <Base title="All caught up!" description="You have no notifications right now. We'll let you know when something important happens.">
      <Illustration icon={Bell} color="#6366F1" glow="rgba(99,102,241,0.3)" />
      <Link to="/contests" className="btn-secondary" style={{ gap: 8 }}>Explore Contests</Link>
    </Base>
  );
}

export function EmptyLeaderboard() {
  return (
    <Base title="No entries yet" description="Be the first to submit a solution and claim the top spot on the leaderboard!">
      <Illustration icon={BarChart3} color="#F59E0B" glow="rgba(245,158,11,0.3)" />
      <p style={{ color: '#F59E0B', fontSize: '0.85rem', fontWeight: 600, marginTop: -8 }}>🏆 First place is waiting</p>
    </Base>
  );
}

export function EmptyAnnouncements() {
  return (
    <Base title="No announcements" description="Organizers haven't posted any updates yet. Check back during the contest.">
      <Illustration icon={Inbox} color="#06B6D4" glow="rgba(6,182,212,0.3)" />
    </Base>
  );
}

export function EmptyActivity() {
  return (
    <Base title="No recent activity" description="Start competing in contests and solving problems — your activity will show up here.">
      <Illustration icon={BookOpen} color="#8B5CF6" glow="rgba(139,92,246,0.3)" />
      <Link to="/contests" className="btn-primary" style={{ gap: 8 }}>Start Competing</Link>
    </Base>
  );
}

export function EmptyContestProblems() {
  return (
    <Base title="No problems added" description="This contest doesn't have any problems yet. Add problems from your problem bank.">
      <Illustration icon={Code2} color="#6366F1" glow="rgba(99,102,241,0.3)" />
    </Base>
  );
}

// Skeleton screens for every major page
// Each is a pixel-accurate placeholder for the real page layout

const S = ({ w = '100%', h = 12, r = 6, style = {} }: { w?: string | number; h?: number; r?: number; style?: React.CSSProperties }) => (
  <div className="skeleton" style={{ width: w, height: h, borderRadius: r, flexShrink: 0, ...style }} />
);

const Card = ({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 20, padding: 24, ...style }}>
    {children}
  </div>
);

// ─── Contest List Page ────────────────────────────────────────────────────────
export function ContestListSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><S w={160} h={28} r={8} /><S w={100} h={12} style={{ marginTop: 8 }} /></div>
        <S w={120} h={36} r={10} />
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <S w={220} h={38} r={10} />
        <div style={{ display: 'flex', gap: 8 }}>
          {[80, 90, 80, 100].map((w, i) => <S key={i} w={w} h={36} r={10} />)}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}>
            <S w="100%" h={140} r={12} style={{ marginBottom: 16 }} />
            <S w="80%" h={16} r={6} style={{ marginBottom: 8 }} />
            <S w="50%" h={11} r={5} style={{ marginBottom: 16 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {Array.from({ length: 4 }).map((_, j) => <S key={j} h={10} r={5} />)}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Contest Detail Page ──────────────────────────────────────────────────────
export function ContestDetailSkeleton() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <S w="100%" h={240} r={20} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 2, 3].map(i => <S key={i} w={100} h={36} r={10} />)}
          </div>
          <Card><S w="60%" h={18} r={6} style={{ marginBottom: 16 }} />{[100, 90, 80, 95, 70].map((w, i) => <S key={i} w={`${w}%`} h={11} r={5} style={{ marginBottom: 8 }} />)}</Card>
          <Card><S w="40%" h={18} r={6} style={{ marginBottom: 16 }} />{[100, 85, 90].map((w, i) => <S key={i} w={`${w}%`} h={11} r={5} style={{ marginBottom: 8 }} />)}</Card>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card><S w="100%" h={44} r={10} style={{ marginBottom: 16 }} />{[1, 2, 3, 4, 5].map(i => (<div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12 }}><S w={20} h={20} r={5} /><div style={{ flex: 1 }}><S w="40%" h={9} style={{ marginBottom: 4 }} /><S w="70%" h={12} /></div></div>))}</Card>
          <Card><S w="60%" h={16} r={6} style={{ marginBottom: 12 }} /><div style={{ display: 'flex', gap: 10 }}><S w={36} h={36} r={50} /><div style={{ flex: 1 }}><S w="50%" h={12} style={{ marginBottom: 6 }} /><S w="70%" h={10} /></div></div></Card>
        </div>
      </div>
    </div>
  );
}

// ─── Problem Page ─────────────────────────────────────────────────────────────
export function ProblemSkeleton() {
  return (
    <div style={{ display: 'flex', gap: 20, minHeight: '80vh' }}>
      <div style={{ flex: 1 }}>
        <Card style={{ height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <S w="45%" h={22} r={6} />
            <S w={60} h={22} r={20} />
            <S w={50} h={22} r={20} />
          </div>
          {[100, 90, 80, 95, 70, 85].map((w, i) => <S key={i} w={`${w}%`} h={11} r={5} style={{ marginBottom: 10 }} />)}
          <S w="30%" h={16} r={6} style={{ margin: '20px 0 12px' }} />
          {[100, 85, 90].map((w, i) => <S key={i} w={`${w}%`} h={11} r={5} style={{ marginBottom: 8 }} />)}
          <S w="30%" h={16} r={6} style={{ margin: '20px 0 12px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <S h={80} r={10} /><S h={80} r={10} />
          </div>
        </Card>
      </div>
      <div style={{ width: 380, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card style={{ flex: 1 }}>
          <S w="50%" h={16} r={6} style={{ marginBottom: 16 }} />
          <S w="100%" h={34} r={8} style={{ marginBottom: 16 }} />
          <S w="30%" h={11} r={5} style={{ marginBottom: 6 }} />
          <S w="100%" h={180} r={10} style={{ marginBottom: 16 }} />
          <S w="100%" h={80} r={10} style={{ marginBottom: 16 }} />
          <S w="100%" h={42} r={10} />
        </Card>
        <Card>
          {[['Time Limit', '70%'], ['Memory', '60%'], ['Max Score', '55%']].map(([_, w], i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <S w="40%" h={10} r={5} /><S w={w} h={10} r={5} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ─── Profile Page ─────────────────────────────────────────────────────────────
export function ProfileSkeleton() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ position: 'relative', marginBottom: 32 }}>
        <S w="100%" h={160} r={20} />
        <div style={{ position: 'absolute', bottom: -32, left: 24, display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <S w={96} h={96} r={20} />
          <div><S w={160} h={20} r={6} style={{ marginBottom: 8 }} /><S w={120} h={12} r={5} /></div>
        </div>
      </div>
      <div style={{ paddingTop: 48, display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            {[100, 70, 50].map((w, i) => <S key={i} w={`${w}%`} h={i === 0 ? 14 : 11} r={5} style={{ marginBottom: 10 }} />)}
            <S w={80} h={22} r={20} style={{ marginBottom: 12 }} />
            {[100, 90].map((w, i) => <S key={i} w={`${w}%`} h={11} r={5} style={{ marginBottom: 8 }} />)}
          </Card>
          {[1, 2, 3].map(i => <Card key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}><S w={44} h={44} r={14} /><div style={{ flex: 1 }}><S w="50%" h={10} r={5} style={{ marginBottom: 6 }} /><S w="70%" h={20} r={6} /></div></Card>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card><S w={180} h={120} r={8} /></Card>
          <Card>
            <S w="30%" h={16} r={6} style={{ marginBottom: 16 }} />
            {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: i > 0 ? '1px solid #334155' : undefined }}><S w={36} h={36} r={10} /><div style={{ flex: 1 }}><S w="60%" h={12} r={5} style={{ marginBottom: 5 }} /><S w="40%" h={10} r={5} /></div><S w={60} h={20} r={20} /></div>)}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Leaderboard Page ─────────────────────────────────────────────────────────
export function LeaderboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><S w={200} h={24} r={8} style={{ marginBottom: 8 }} /><S w={120} h={11} r={5} /></div>
        <S w={90} h={36} r={10} />
      </div>
      <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><S w={56} h={56} r={16} /><div><S w={100} h={14} r={5} style={{ marginBottom: 6 }} /><S w={150} h={11} r={5} /></div></div>
        <div style={{ textAlign: 'right' }}><S w={60} h={30} r={8} style={{ marginBottom: 6 }} /><S w={40} h={11} r={5} /></div>
      </Card>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        {[1, 2, 3].map(i => <Card key={i} style={{ textAlign: 'center' }}><S w={40} h={40} r={50} style={{ margin: '0 auto 12px' }} /><S w="70%" h={12} r={5} style={{ margin: '0 auto 6px' }} /><S w="50%" h={10} r={5} style={{ margin: '0 auto' }} /></Card>)}
      </div>
      <div style={{ overflow: 'hidden', borderRadius: 16, border: '1px solid #334155' }}>
        <div style={{ display: 'flex', gap: 16, padding: '12px 16px', background: 'rgba(99,102,241,0.06)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
          {[40, 200, 80, 80, 80].map((w, i) => <S key={i} w={w} h={10} r={5} />)}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', background: i % 2 === 0 ? '#0B1120' : 'rgba(30,41,59,0.3)', borderTop: '1px solid rgba(51,65,85,0.3)' }}>
            <S w={40} h={11} r={5} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: 200 }}><S w={32} h={32} r={10} /><S w={100} h={11} r={5} /></div>
            {[80, 80, 80].map((w, j) => <S key={j} w={w} h={11} r={5} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Submissions Page ─────────────────────────────────────────────────────────
export function SubmissionsSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><S w={180} h={24} r={8} style={{ marginBottom: 8 }} /><S w={130} h={11} r={5} /></div>
        <S w={200} h={38} r={10} />
      </div>
      <div style={{ overflow: 'hidden', borderRadius: 16, border: '1px solid #334155' }}>
        <div style={{ display: 'flex', gap: 16, padding: '12px 16px', background: 'rgba(99,102,241,0.06)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
          {[180, 120, 100, 90, 70, 100, 120].map((w, i) => <S key={i} w={w} h={10} r={5} />)}
        </div>
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', background: i % 2 === 0 ? '#0B1120' : 'rgba(30,41,59,0.3)', borderTop: '1px solid rgba(51,65,85,0.3)' }}>
            {[180, 120, 100, 90, 70, 100, 120].map((w, j) => (
              j === 2 ? <S key={j} w={70} h={22} r={20} /> : <S key={j} w={w} h={11} r={5} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Certificates Page ────────────────────────────────────────────────────────
export function CertificatesSkeleton() {
  return (
    <div>
      <div style={{ marginBottom: 24 }}><S w={200} h={24} r={8} style={{ marginBottom: 8 }} /><S w={150} h={11} r={5} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <S w={48} h={48} r={14} style={{ marginBottom: 16 }} />
            <S w="80%" h={14} r={6} style={{ marginBottom: 8 }} />
            <S w="50%" h={11} r={5} style={{ marginBottom: 4 }} />
            <S w="40%" h={11} r={5} style={{ marginBottom: 16 }} />
            <S w="100%" h={38} r={10} />
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Notifications Page ───────────────────────────────────────────────────────
export function NotificationsSkeleton() {
  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <S w={180} h={24} r={8} /><S w={120} h={36} r={10} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: 16 }}>
            <S w={36} h={36} r={10} />
            <div style={{ flex: 1 }}>
              <S w="65%" h={12} r={5} style={{ marginBottom: 6 }} />
              <S w="90%" h={10} r={5} style={{ marginBottom: 4 }} />
              <S w="75%" h={10} r={5} style={{ marginBottom: 6 }} />
              <S w="25%" h={9} r={4} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Settings Page ────────────────────────────────────────────────────────────
export function SettingsSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24, maxWidth: 900 }}>
      <Card>
        {Array.from({ length: 6 }).map((_, i) => <S key={i} w="100%" h={36} r={10} style={{ marginBottom: 6 }} />)}
      </Card>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Card>
          <S w="30%" h={18} r={6} style={{ marginBottom: 20 }} />
          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}><S w={80} h={80} r={20} /><div style={{ flex: 1 }}><S w="50%" h={12} r={5} style={{ marginBottom: 8 }} /><S w="70%" h={10} r={5} /></div></div>
          {[1, 2, 3, 4].map(i => <div key={i} style={{ marginBottom: 16 }}><S w="30%" h={11} r={5} style={{ marginBottom: 6 }} /><S w="100%" h={38} r={10} /></div>)}
          <S w={100} h={40} r={10} />
        </Card>
      </div>
    </div>
  );
}

// ─── My Contests Page ─────────────────────────────────────────────────────────
export function MyContestsSkeleton() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}><S w={160} h={24} r={8} style={{ marginBottom: 8 }} /><S w={200} h={11} r={5} /></div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[60, 80, 80, 90].map((w, i) => <S key={i} w={w} h={36} r={10} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><S w={70} h={22} r={20} /><S w={40} h={11} r={5} /></div>
            <S w="80%" h={16} r={6} style={{ marginBottom: 8 }} />
            <S w="50%" h={11} r={5} style={{ marginBottom: 16 }} />
            <div style={{ display: 'flex', gap: 8 }}><S w="60%" h={34} r={10} /><S w="35%" h={34} r={10} /></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Award, Download } from 'lucide-react';
import { certificateService } from '../../services/certificate.service';
import { Certificate } from '../../types';
import { formatDate } from '../../utils/helpers';
import { downloadCertificatePDF } from '../../utils/pdfExport';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { EmptyCertificates } from '../../components/ui/EmptyStates';
import toast from 'react-hot-toast';

export default function CertificatesPage() {
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    certificateService.getMyCertificates()
      .then(setCerts).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleDownload = async (cert: Certificate) => {
    setDownloading(cert.id);
    try {
      const full = await certificateService.get(cert.id);
      downloadCertificatePDF(full);
      toast.success('Certificate downloaded!');
    } catch { toast.error('Download failed'); }
    finally { setDownloading(null); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-.03em', marginBottom: 4 }}>
          My Certificates
        </h1>
        <p style={{ color: 'var(--text4)', fontSize: '.9rem' }}>
          {certs.length} certificate{certs.length !== 1 ? 's' : ''} earned
        </p>
      </div>

      {certs.length === 0 ? <EmptyCertificates /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {certs.map(cert => (
            <div key={cert.id} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              {/* Top glow */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #f59e0b)' }} />

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, rgba(245,158,11,.2), rgba(234,179,8,.1))', border: '1px solid rgba(245,158,11,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Award size={24} style={{ color: '#f59e0b' }} />
                </div>
                <div>
                  <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '.95rem', color: 'var(--text)', marginBottom: 4, lineHeight: 1.3 }}>
                    {cert.contest?.title || 'Contest Certificate'}
                  </h3>
                  {cert.rank != null && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: '1.1rem' }}>
                        {cert.rank === 1 ? '🥇' : cert.rank === 2 ? '🥈' : cert.rank === 3 ? '🥉' : `#${cert.rank}`}
                      </span>
                      {cert.score != null && (
                        <span style={{ color: 'var(--text3)', fontSize: '.8rem' }}>
                          Score: <span style={{ color: '#6366f1', fontWeight: 700 }}>{cert.score}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <p style={{ color: 'var(--text4)', fontSize: '.78rem', marginBottom: 16 }}>
                Issued {formatDate(cert.issuedAt)}
                {cert.contest?.endTime && ` · ${formatDate(cert.contest.endTime)}`}
              </p>

              <button onClick={() => handleDownload(cert)} disabled={downloading === cert.id}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.6rem 1rem', fontSize: '.85rem', gap: 7 }}>
                {downloading === cert.id ? (
                  <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' }} />
                ) : <Download size={14} />}
                {downloading === cert.id ? 'Generating PDF…' : 'Download PDF'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

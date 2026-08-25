import { useEffect, useState } from 'react';
import { Award, Download } from 'lucide-react';
import { certificateService } from '../../services/certificate.service';
import { Certificate } from '../../types';
import { formatDate } from '../../utils/helpers';
import { downloadCertificatePDF } from '../../utils/pdfExport';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function CertificatesPage() {
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    certificateService.getMyCertificates()
      .then(setCerts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (cert: Certificate) => {
    setDownloading(cert.id);
    try {
      // Fetch full certificate data with user/contest info
      const full = await certificateService.get(cert.id);
      downloadCertificatePDF(full);
      toast.success('Certificate downloaded!');
    } catch { toast.error('Download failed'); }
    finally { setDownloading(null); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">My Certificates</h1>
        <p className="text-slate-400 mt-1">{certs.length} certificate{certs.length !== 1 ? 's' : ''} earned</p>
      </div>

      {certs.length === 0 ? (
        <EmptyState icon={Award} title="No certificates yet" description="Complete a contest to earn your certificate." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certs.map(cert => (
            <div key={cert.id} className="card group relative overflow-hidden">
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 flex items-center justify-center mb-4">
                  <Award size={24} className="text-yellow-400" />
                </div>

                <h3 className="text-white font-semibold mb-1 leading-tight">{cert.contest?.title || 'Contest Certificate'}</h3>

                {cert.rank && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{cert.rank === 1 ? '🥇' : cert.rank === 2 ? '🥈' : cert.rank === 3 ? '🥉' : `#${cert.rank}`}</span>
                    {cert.score !== undefined && cert.score !== null && (
                      <span className="text-slate-400 text-sm">Score: <span className="text-blue-400 font-semibold">{cert.score}</span></span>
                    )}
                  </div>
                )}

                <p className="text-slate-500 text-xs mb-4">
                  Issued on {formatDate(cert.issuedAt)}
                  {cert.contest?.endTime && ` · ${formatDate(cert.contest.endTime)}`}
                </p>

                <button
                  onClick={() => handleDownload(cert)}
                  disabled={downloading === cert.id}
                  className="btn-primary w-full justify-center text-sm py-2"
                >
                  <Download size={14} />
                  {downloading === cert.id ? 'Generating PDF…' : 'Download PDF'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

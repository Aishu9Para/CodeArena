import jsPDF from 'jspdf';
import { Certificate } from '../types';
import { formatDate } from './helpers';

export function downloadCertificatePDF(cert: Certificate) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  // Background
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, W, H, 'F');

  // Border
  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(2);
  doc.rect(8, 8, W - 16, H - 16);

  // Title
  doc.setTextColor(96, 165, 250);
  doc.setFontSize(36);
  doc.setFont('helvetica', 'bold');
  doc.text('CodeArena', W / 2, 32, { align: 'center' });

  doc.setTextColor(241, 245, 249);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('Certificate of Participation', W / 2, 42, { align: 'center' });

  // Divider
  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(0.5);
  doc.line(40, 48, W - 40, 48);

  // This certifies
  doc.setFontSize(13);
  doc.setTextColor(148, 163, 184);
  doc.text('This is to certify that', W / 2, 62, { align: 'center' });

  // Name
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(cert.user?.name || 'Participant', W / 2, 78, { align: 'center' });

  // College
  if (cert.user?.college) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(cert.user.college, W / 2, 87, { align: 'center' });
  }

  // Participated in
  doc.setFontSize(13);
  doc.setTextColor(148, 163, 184);
  doc.text('successfully participated in', W / 2, 100, { align: 'center' });

  // Contest name
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(167, 139, 250);
  doc.text(cert.contest?.title || 'Coding Contest', W / 2, 113, { align: 'center' });

  // Rank & Score
  if (cert.rank) {
    doc.setFontSize(13);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(134, 239, 172);
    const rankText = cert.rank <= 3 ? `Ranked #${cert.rank} • Score: ${cert.score}` : `Score: ${cert.score}`;
    doc.text(rankText, W / 2, 126, { align: 'center' });
  }

  // Date
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  const dateStr = cert.contest?.endTime ? formatDate(cert.contest.endTime) : formatDate(cert.issuedAt);
  doc.text(`Issued on ${dateStr}`, W / 2, 140, { align: 'center' });

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('codearena.dev', W / 2, H - 14, { align: 'center' });
  doc.text(`Certificate ID: ${cert.id}`, W / 2, H - 9, { align: 'center' });

  doc.save(`CodeArena_Certificate_${cert.id}.pdf`);
}

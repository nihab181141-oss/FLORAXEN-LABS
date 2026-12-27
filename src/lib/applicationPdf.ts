import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { JobApplicationRecord } from '@/types/application';
import { DOC_LABELS } from '@/types/application';
import { CONTACT_INFO } from '@/config/contact';
import { formatMoney } from './portalFinance';

const PRIMARY_BLUE: [number, number, number] = [2, 132, 199];
const DARK_NAVY: [number, number, number] = [7, 89, 133];
const TEXT_DARK: [number, number, number] = [15, 23, 42];
const TEXT_MUTED: [number, number, number] = [71, 85, 105];

function drawBrandHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(...DARK_NAVY);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setFillColor(206, 251, 61); // #CEFB3D
  doc.rect(0, 34, 210, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('FLORAXEN LABS', 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(224, 242, 254);
  doc.text(subtitle, 14, 22);

  doc.setTextColor(206, 251, 61);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(title, 14, 29);

  doc.setTextColor(224, 242, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Date: ${new Date().toLocaleDateString('en-US')}`, 196, 29, { align: 'right' });
}

function drawBrandFooter(doc: jsPDF, note: string) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 282, 196, 282);
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(note, 14, 288);
    doc.text(`Page ${i} of ${pageCount}`, 196, 288, { align: 'right' });
  }
}

/**
 * Downloadable Application Receipt PDF shown immediately after submitting /apply.
 */
export function generateApplicationReceiptPdf(
  application: Pick<
    JobApplicationRecord,
    | 'trackingCode'
    | 'fullName'
    | 'personalEmail'
    | 'phone'
    | 'positionApplied'
    | 'department'
    | 'employmentType'
    | 'expectedSalary'
    | 'salaryCurrency'
    | 'workSetup'
    | 'idType'
    | 'idTypes'
    | 'docKeys'
    | 'signedName'
    | 'signedDate'
  >,
  siteOrigin: string = CONTACT_INFO.websiteUrl
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const baseUrl = (siteOrigin || CONTACT_INFO.websiteUrl).replace(/\/+$/, '');
  const trackUrl = `${baseUrl}/apply/form?track=${encodeURIComponent(application.trackingCode)}`;

  drawBrandHeader(doc, 'APPLICATION SUBMISSION RECEIPT', 'Talent & Hiring Operations');

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`Thank you, ${application.fullName}`, 14, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    'Your employment application has been received by Floraxen Labs management. Keep your tracking code below to check your decision status at any time.',
    14,
    57,
    { maxWidth: 182 }
  );

  // Tracking Code Highlight Box
  doc.setFillColor(244, 249, 253);
  doc.setDrawColor(2, 132, 199);
  doc.roundedRect(14, 67, 182, 22, 3, 3, 'FD');
  doc.setFontSize(9);
  doc.setTextColor(...TEXT_MUTED);
  doc.setFont('helvetica', 'bold');
  doc.text('APPLICATION TRACKING CODE', 20, 74.5);
  doc.setFont('courier', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...DARK_NAVY);
  doc.text(application.trackingCode, 20, 83);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...PRIMARY_BLUE);
  doc.text(trackUrl, 190, 82, { align: 'right', maxWidth: 96 });

  autoTable(doc, {
    startY: 96,
    theme: 'grid',
    headStyles: { fillColor: PRIMARY_BLUE, textColor: [255, 255, 255], fontSize: 10 },
    bodyStyles: { textColor: TEXT_DARK, fontSize: 9.5, cellPadding: 3.5 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 58, fillColor: [244, 249, 253] } },
    head: [['Application Summary', 'Submitted Details']],
    body: [
      ['Full Name', application.fullName],
      ['Position Applied', application.positionApplied],
      ['Department', application.department || '—'],
      ['Employment Type', application.employmentType],
      ['Work Setup', application.workSetup],
      ['Expected Salary', formatMoney(application.expectedSalary, application.salaryCurrency)],
      ['Contact Email', application.personalEmail],
      ['Phone', application.phone],
      ['ID Verification Type(s)', (application.idTypes && application.idTypes.length > 0 ? application.idTypes.join(', ') : application.idType || 'Not provided (Optional)')],
      ['Uploaded Documents', application.docKeys.length > 0 ? application.docKeys.map((k) => DOC_LABELS[k] || k).join(', ') : 'None attached (Optional)'],
      ['Signed By', application.signedName ? `${application.signedName} (${application.signedDate})` : `Not signed (${application.signedDate})`],
    ],
  });

  drawBrandFooter(
    doc,
    'Floraxen Labs · Official Application Receipt · Documents are encrypted and reviewed solely by management.'
  );
  doc.save(`Floraxen-Application-${application.trackingCode}.pdf`);
}

/**
 * Official Branded Rejection Letter PDF — usable by both Admin and Applicant status checker.
 */
export function generateRejectionLetterPdf(params: {
  recipientName: string;
  trackingCode: string;
  positionApplied: string;
  decisionMessage: string;
  reviewedDate?: string;
  reasonLabel?: string;
}): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const dateLabel = params.reviewedDate || new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  drawBrandHeader(doc, 'APPLICATION DECISION LETTER', 'Floraxen Labs · Human Resources');

  doc.setTextColor(...TEXT_MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Reference: ${params.trackingCode}`, 14, 48);
  doc.text(`Date: ${dateLabel}`, 14, 54);
  doc.text(`Position: ${params.positionApplied}`, 14, 60);

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Dear ${params.recipientName},`, 14, 74);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...TEXT_DARK);

  const paragraphs = params.decisionMessage
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let cursorY = 84;
  for (const para of paragraphs) {
    const lines = doc.splitTextToSize(para, 182) as string[];
    doc.text(lines, 14, cursorY);
    cursorY += lines.length * 6 + 4;
  }

  if (params.reasonLabel) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, cursorY + 4, 182, 16, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...TEXT_MUTED);
    doc.text('DECISION NOTE', 20, cursorY + 10.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...TEXT_DARK);
    doc.text(params.reasonLabel, 20, cursorY + 16.5, { maxWidth: 170 });
    cursorY += 28;
  }

  const signY = Math.min(242, Math.max(cursorY + 12, 158));
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...TEXT_DARK);
  doc.text('Sincerely,', 14, signY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...DARK_NAVY);
  doc.text('Floraxen Labs Hiring Team', 14, signY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(`${CONTACT_INFO.websiteUrl} · ${CONTACT_INFO.email}`, 14, signY + 14);

  drawBrandFooter(
    doc,
    'Floraxen Labs · Official Hiring Decision Notice · Thank you for your interest in joining our team.'
  );
  doc.save(`Floraxen-Decision-${params.trackingCode}.pdf`);
}

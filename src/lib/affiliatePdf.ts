import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CONTACT_INFO } from '@/config/contact';
import type { AffiliateRecord } from '@/types/affiliate';

const PRIMARY_BLUE: [number, number, number] = [2, 132, 199];
const DARK_NAVY: [number, number, number] = [7, 89, 133];
const TEXT_DARK: [number, number, number] = [15, 23, 42];
const TEXT_MUTED: [number, number, number] = [71, 85, 105];

/**
 * Generates an official Affiliate Credentials & Welcome PDF using Floraxen Labs'
 * official production URL (https://floraxen-labs.vercel.app).
 * The 1st password is printed strictly in-memory at registration time and is never stored in Firestore.
 */
export function generateAffiliateCredentialsPdf(
  affiliate: AffiliateRecord,
  initialPassword: string
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const baseUrl = CONTACT_INFO.websiteUrl.replace(/\/+$/, '');
  const loginUrl = `${baseUrl}/employee/login`;
  const programUrl = `${baseUrl}/affiliate`;

  // Branded Header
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
  doc.text('Global Client Referral & Affiliate Program', 14, 22);

  doc.setTextColor(206, 251, 61);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PARTNER WELCOME & LOGIN CREDENTIALS', 14, 29);

  doc.setTextColor(224, 242, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Issued: ${new Date().toLocaleDateString('en-US')}`, 196, 29, { align: 'right' });

  // Greeting
  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`Welcome, ${affiliate.fullName}!`, 14, 49);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    'Your Floraxen Labs Global Affiliate account is now active. Save this PDF securely — for your protection, your 1st password is not stored in our database and cannot be retrieved later.',
    14,
    56.5,
    { maxWidth: 182 }
  );

  // Account Details Table
  autoTable(doc, {
    startY: 70,
    theme: 'grid',
    headStyles: { fillColor: PRIMARY_BLUE, textColor: [255, 255, 255], fontSize: 10 },
    bodyStyles: { textColor: TEXT_DARK, fontSize: 9.5, cellPadding: 3.5 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 58, fillColor: [244, 249, 253] } },
    head: [['Affiliate Partner Profile', 'Details']],
    body: [
      ['Affiliate ID', affiliate.affiliateCode],
      ['Full Name', affiliate.fullName],
      ['Gmail / Login Email', affiliate.email],
      ['WhatsApp Number', affiliate.whatsapp],
      ['Country', affiliate.country],
      ['bKash Payout Number', affiliate.bkashNumber],
      ['Facebook Profile', affiliate.facebookUrl],
      ['Account Status', 'ACTIVE'],
    ],
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 150;

  // Credentials Box
  doc.setFillColor(244, 249, 253);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(14, finalY + 9, 182, 50, 3, 3, 'FD');

  doc.setTextColor(...DARK_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Portal Login Credentials (Keep Confidential)', 20, finalY + 17.5);

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Login URL: ${loginUrl}`, 20, finalY + 25);
  doc.text(`Program Page: ${programUrl}`, 20, finalY + 31);
  doc.text(`Login Gmail: ${affiliate.email}`, 20, finalY + 37);

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...PRIMARY_BLUE);
  doc.roundedRect(20, finalY + 41, 170, 10, 2, 2, 'FD');

  doc.setTextColor(...DARK_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('1st Password:', 24, finalY + 47.4);

  doc.setFont('courier', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text(initialPassword, 56, finalY + 47.5);

  // Next Steps
  const stepsY = finalY + 69;
  doc.setTextColor(...DARK_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('How to Start Earning', 14, stepsY);

  const steps = [
    '1. Visit the portal login page above and sign in with your Gmail and 1st password.',
    '2. Find genuine businesses, startups, or individuals needing digital services.',
    '3. Click "Bring a New Client" in your dashboard and submit the referral details.',
    '4. Floraxen Labs handles communication, quotation, negotiation, and delivery.',
    '5. Once the client project is completed, your commission is credited and paid monthly via bKash or agreed method.',
    '6. Need password help later? Self-service reset is disabled for partner security — contact Floraxen Labs Admin.',
  ];

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.3);
  steps.forEach((line, idx) => {
    doc.text(line, 16, stepsY + 7.5 + idx * 6.2, { maxWidth: 178 });
  });

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 282, 196, 282);
  doc.setFontSize(8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    `Floraxen Labs · Official Portal: ${baseUrl} · Keep this credentials document private.`,
    14,
    288
  );
  doc.text('Page 1 of 1', 196, 288, { align: 'right' });

  doc.save(`Floraxen-Affiliate-${affiliate.affiliateCode}.pdf`);
}

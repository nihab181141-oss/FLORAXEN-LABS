import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { EmployeeRecord, PortalProjectRecord, PortalTaskRecord } from '@/types/portal';
import { CONTACT_INFO } from '@/config/contact';
import { formatMoney } from './portalFinance';

const PRIMARY_BLUE: [number, number, number] = [2, 132, 199];
const DARK_NAVY: [number, number, number] = [7, 89, 133];
const TEXT_DARK: [number, number, number] = [15, 23, 42];
const TEXT_MUTED: [number, number, number] = [71, 85, 105];

function drawHeader(doc: jsPDF, title: string, subtitle: string) {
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
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US')}`, 196, 29, { align: 'right' });
}

function drawFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 282, 196, 282);
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      'Floraxen Labs · Confidential Onboarding Document · Change your 1st temporary password immediately after first login.',
      14,
      288
    );
    doc.text(`Page ${i} of ${pageCount}`, 196, 288, { align: 'right' });
  }
}

/**
 * Generates an official Employee Welcome & Onboarding PDF.
 * Prints the 1st temporary password when provided in-memory at account creation time
 * (passwords are never stored in Firestore).
 */
export function generateEmployeeWelcomePdf(
  employee: EmployeeRecord,
  portalBaseUrl: string = CONTACT_INFO.websiteUrl,
  initialPassword?: string
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const baseUrl = (portalBaseUrl || CONTACT_INFO.websiteUrl).replace(/\/+$/, '');
  const loginUrl = `${baseUrl}/employee/login`;

  drawHeader(doc, 'EMPLOYEE WELCOME & ONBOARDING BRIEF', 'Enterprise Operations Portal');

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`Welcome aboard, ${employee.fullName}!`, 14, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(
    'We are thrilled to welcome you to Floraxen Labs. This document contains your official employee profile, portal access instructions, and onboarding checklist.',
    14,
    58,
    { maxWidth: 182 }
  );

  autoTable(doc, {
    startY: 72,
    theme: 'grid',
    headStyles: { fillColor: PRIMARY_BLUE, textColor: [255, 255, 255], fontSize: 10 },
    bodyStyles: { textColor: TEXT_DARK, fontSize: 9.5, cellPadding: 3.5 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 58, fillColor: [244, 249, 253] } },
    head: [['Employee Information', 'Details']],
    body: [
      ['Full Name', employee.fullName],
      ['Employee ID', employee.employeeCode],
      ['Designation', employee.designation],
      ['Department', employee.department],
      ['Employment Type', employee.employmentType],
      ['Joining Date', employee.joiningDate || 'To be confirmed'],
      ['Official Login Email', employee.officialEmail],
      ['Phone', employee.phone || '—'],
      ['WhatsApp', employee.whatsapp || '—'],
      ['Monthly Base Salary', formatMoney(employee.monthlySalary, employee.salaryCurrency)],
      ['Default Commission Rate', `${employee.defaultCommissionRate}%`],
    ],
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 170;

  const hasPassword = Boolean(initialPassword && initialPassword.trim());
  const boxHeight = hasPassword ? 46 : 34;

  doc.setFillColor(244, 249, 253);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(14, finalY + 8, 182, boxHeight, 3, 3, 'FD');

  doc.setTextColor(...DARK_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Portal Access & Login Information', 20, finalY + 16.5);

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Employee Login URL: ${loginUrl}`, 20, finalY + 23.5);
  doc.text(`Username / Email: ${employee.officialEmail}`, 20, finalY + 29.5);

  if (hasPassword) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...PRIMARY_BLUE);
    doc.roundedRect(20, finalY + 32.5, 170, 9.5, 2, 2, 'FD');

    doc.setTextColor(...DARK_NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('1st / Temporary Password:', 24, finalY + 38.6);

    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(initialPassword!.trim(), 76, finalY + 38.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      'Important: Keep this PDF confidential and change your 1st password immediately after your first sign-in.',
      20,
      finalY + 48.5,
      { maxWidth: 170 }
    );
  } else {
    doc.text(
      'Password Notice: Use the 1st temporary password issued during onboarding or click "Forgot Password" on the login screen.',
      20,
      finalY + 36.5,
      { maxWidth: 170 }
    );
  }

  const checklistY = hasPassword ? finalY + 62 : finalY + 52;
  doc.setTextColor(...DARK_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('First-Day Onboarding Checklist', 14, checklistY);

  const steps = [
    '1. Sign in at the Employee Portal using your official email and 1st password.',
    '2. Change your temporary password immediately when prompted on first login.',
    '3. Review and complete your personal & payment details in My Profile.',
    '4. Read company policies and guidelines inside My Documents.',
    '5. Check My Tasks and Announcements for your first assignments.',
    '6. Record daily check-in and check-out inside the Attendance tab.',
  ];

  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  steps.forEach((step, idx) => {
    doc.text(step, 16, checklistY + 7.5 + idx * 6);
  });

  drawFooter(doc);
  doc.save(`Floraxen-Welcome-${employee.employeeCode}.pdf`);
}

export function generateEmployeeProfilePdf(employee: EmployeeRecord): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawHeader(doc, 'EMPLOYEE PROFILE SUMMARY', `ID: ${employee.employeeCode}`);

  autoTable(doc, {
    startY: 46,
    theme: 'grid',
    headStyles: { fillColor: PRIMARY_BLUE, textColor: [255, 255, 255] },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 62, fillColor: [244, 249, 253] } },
    head: [['Field', 'Value']],
    body: [
      ['Full Name', employee.fullName],
      ['Employee ID', employee.employeeCode],
      ['Account Status', employee.status.toUpperCase()],
      ['Designation', employee.designation],
      ['Department', employee.department],
      ['Employment Type', employee.employmentType],
      ['Joining Date', employee.joiningDate || '—'],
      ['Official Email', employee.officialEmail],
      ['Personal Email', employee.personalEmail || '—'],
      ['Phone', employee.phone || '—'],
      ['WhatsApp', employee.whatsapp || '—'],
      ['Telegram', employee.telegram || '—'],
      ['Facebook', employee.facebook || '—'],
      ['LinkedIn', employee.linkedin || '—'],
      ['Date of Birth', employee.dob || '—'],
      ['Address', employee.address || '—'],
      ['Base Salary', formatMoney(employee.monthlySalary, employee.salaryCurrency)],
      ['Commission Rate', `${employee.defaultCommissionRate}%`],
      ['Payment Method', employee.paymentMethod || '—'],
      ['Skills', (employee.skills || []).join(', ') || '—'],
      ['Management Notes', employee.notes || '—'],
    ],
  });

  drawFooter(doc);
  doc.save(`Floraxen-Profile-${employee.employeeCode}.pdf`);
}

export function generatePerformanceReportPdf(
  title: string,
  rows: Array<{
    name: string;
    code: string;
    department: string;
    submitted: number;
    approved: number;
    completed: number;
    approvedValueFormatted: string;
    commissionFormatted: string;
    tasksDone: number;
    onTimePct: string;
  }>,
  projects: PortalProjectRecord[],
  tasks: PortalTaskRecord[]
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFillColor(...DARK_NAVY);
  doc.rect(0, 0, 297, 30, 'F');
  doc.setFillColor(206, 251, 61);
  doc.rect(0, 30, 297, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('FLORAXEN LABS — PERFORMANCE REPORT', 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(224, 242, 254);
  doc.text(
    `${title} · Total Projects: ${projects.length} · Total Tasks: ${tasks.length} · Generated: ${new Date().toLocaleDateString('en-US')}`,
    14,
    23
  );

  autoTable(doc, {
    startY: 40,
    theme: 'striped',
    headStyles: { fillColor: PRIMARY_BLUE, textColor: [255, 255, 255], fontSize: 9 },
    bodyStyles: { textColor: TEXT_DARK, fontSize: 8.8 },
    head: [
      [
        'Employee',
        'ID',
        'Department',
        'Submitted',
        'Approved',
        'Completed',
        'Approved Value',
        'Commissions',
        'Tasks Done',
        'On-Time Rate',
      ],
    ],
    body: rows.map((r) => [
      r.name,
      r.code,
      r.department,
      String(r.submitted),
      String(r.approved),
      String(r.completed),
      r.approvedValueFormatted,
      r.commissionFormatted,
      String(r.tasksDone),
      r.onTimePct,
    ]),
  });

  doc.save(`Floraxen-Performance-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Globe2,
  HeartHandshake,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { CONTACT_INFO } from '@/config/contact';
import { cn } from '@/lib/utils';
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_DESIGNATIONS,
  EMPLOYMENT_TYPES,
} from '@/types/portal';

const HIRING_PHASES = [
  {
    step: '01',
    title: 'Explore Roles & Details',
    desc: 'Review our departments, work styles, and checklist on this page so you know exactly how Floraxen Labs operates.',
  },
  {
    step: '02',
    title: 'Complete the 5-Step Form',
    desc: 'Click Apply as Our Employee and enter your contact info, preferred role, availability, expected salary, and background.',
  },
  {
    step: '03',
    title: 'Optional Verification Docs',
    desc: 'You can skip NID, Passport, or Driving License and still apply — uploading them is recommended for a faster response from management.',
  },
  {
    step: '04',
    title: 'Get Tracking Code & PDF',
    desc: 'Right after submission you receive a unique tracking code and downloadable official application receipt PDF.',
  },
  {
    step: '05',
    title: 'Management Screening',
    desc: 'Our leadership team carefully reviews your profile, portfolio or CV, and verified identity documents.',
  },
  {
    step: '06',
    title: 'Quick Intro Discussion',
    desc: 'Shortlisted candidates are contacted via email or WhatsApp for a focused role and culture conversation.',
  },
  {
    step: '07',
    title: 'Onboarding & Portal Access',
    desc: 'Accepted employees receive an official decision letter and instant access to the dedicated Employee Portal via Google Sign-In.',
  },
];

const APPLICATION_CHECKLIST = [
  'Personal details, phone, WhatsApp, and current address',
  'Preferred role, department, and employment type',
  'Expected salary (BDT / USD / EUR) and earliest start date',
  'Education, experience, portfolio, or CV (optional)',
  'Optional: NID, Passport, or Driving License (recommended)',
  'Optional: Portrait photo and digital signature (recommended)',
];

const APPLY_FAQS = [
  {
    q: 'Are ID documents, portrait photo, and signature mandatory to apply?',
    a: 'No — all verification documents (NID, Passport, Driving License), portrait photo, and signature are optional so you can submit your application right away. However, adding them is recommended for a faster response from management.',
  },
  {
    q: 'Is there any fee to apply to Floraxen Labs?',
    a: 'Never. Applying to join Floraxen Labs is 100% free. We never charge candidates any registration, training, or onboarding fee.',
  },
  {
    q: 'Can students, fresh graduates, or remote applicants apply?',
    a: 'Yes! We offer Full-time, Part-time, Contract, Commission-based, Freelance, and Internship opportunities across remote-first workflows. What matters most is real skill, reliability, and clear communication.',
  },
  {
    q: 'How can I track my application status after applying?',
    a: 'Immediately after submitting the form, you receive a unique FLX tracking code and a downloadable PDF receipt. Visit the Status Tracker anytime and enter your code to see your live review stage.',
  },
  {
    q: 'Are my uploaded ID documents and personal details safe?',
    a: 'Yes. Every uploaded verification document is stored securely and restricted strictly to Floraxen Labs management. Your public status tracker never displays private or sensitive personal information.',
  },
  {
    q: 'What happens if my phone photos are very large?',
    a: 'Our application form automatically resizes and optimizes large phone photos in your browser before uploading so submissions go through smoothly without file-size errors.',
  },
  {
    q: 'How do accepted employees sign in to the portal?',
    a: 'Once accepted, your official employee account is linked directly to your email address. Simply click Continue with Google on the Employee Portal login page — zero passwords to remember.',
  },
];

const PHASE_TILE_STYLES = [
  'bg-white border-slate-200/90',
  'bg-[#F4F9FD] border-slate-200/90',
  'bg-[#E0F2FE] border-sky-200',
  'bg-white border-slate-200/90',
  'bg-[#F4F9FD] border-slate-200/90',
  'bg-white border-slate-200/90',
  'bg-[#E0F2FE] border-sky-200',
];

const REVIEW_STAGES_PREVIEW = [
  'Submitted',
  'ID Verified',
  'Screening',
  'Under Review',
  'Shortlisted',
  'Accepted / Letter',
];

export default function ApplyInfo() {
  const [searchParams] = useSearchParams();
  const trackParam = searchParams.get('track');
  const modeParam = searchParams.get('mode');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Preserve backward compatibility for existing PDF receipt & email links pointing to /apply?track=...
  if (trackParam) {
    return <Navigate to={`/apply/form?track=${encodeURIComponent(trackParam)}`} replace />;
  }
  if (modeParam === 'track') {
    return <Navigate to="/apply/form?mode=track" replace />;
  }

  const applyBreadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CONTACT_INFO.websiteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Careers', item: `${CONTACT_INFO.websiteUrl}/careers` },
      { '@type': 'ListItem', position: 3, name: 'Apply as Employee', item: `${CONTACT_INFO.websiteUrl}/apply` },
    ],
  };

  return (
    <>
      <Seo
        title="Apply as Employee | Floraxen Labs Careers"
        description="Learn how hiring works at Floraxen Labs, explore open departments, review requirements, and apply online to join our remote-first AI automation and digital engineering team."
        keywords="apply Floraxen Labs, join Floraxen Labs, employee application, remote AI automation jobs, web developer jobs Bangladesh, Floraxen Labs hiring process, careers apply"
        path="/apply"
        jsonLd={applyBreadcrumbJsonLd}
      />

      {/* HERO SECTION — exact sky-hero-compact studio signature matching AffiliateProgram */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Breadcrumbs
            items={[
              { label: 'Careers', to: '/careers' },
              { label: 'Apply' },
            ]}
            light
            className="mb-5"
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
              Build The Future With{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                floraxen labs
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
              Join our remote-first AI automation, voice systems, web engineering, design, and growth team. Explore everything about how we hire, then submit your official application online in minutes.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
              <Link to="/apply/form" className="studio-btn-lime">
                <span>Apply as Our Employee</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <Link to="/apply/form?mode=track" className="studio-btn-white">
                <Search className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>Check Application Status</span>
              </Link>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
            {[
              { value: 'Remote', label: 'Work From Anywhere', bg: 'bg-white text-heading' },
              { value: '5 Steps', label: 'Fast Online Form', bg: 'bg-[#CEFB3D] text-heading' },
              { value: 'Optional', label: 'ID for Faster Review', bg: 'bg-[#E0F2FE] text-heading' },
              { value: 'Live', label: 'Application Tracking', bg: 'bg-[#075985] text-white border border-sky-300/25' },
            ].map((item) => (
              <div key={item.label} className={cn('min-w-0 rounded-3xl p-4 sm:p-5 text-center shadow-sm', item.bg)}>
                <div className="font-sugo text-xl sm:text-2xl lg:text-3xl font-black tabular-nums leading-[1.02] break-words mb-1.5">
                  {item.value}
                </div>
                <div className="text-[11px] sm:text-xs font-bold opacity-85 leading-snug">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* THREE PILLARS OVERVIEW — mirroring AffiliateProgram */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.94]">
              Built for Focused{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                builders
              </span>
            </h2>
            <p className="text-sm sm:text-base text-body mt-3 leading-relaxed">
              We value ownership, craftsmanship, and honest communication over rigid office politics. Work on real client AI systems, modern web platforms, and global brands from wherever you do your best work.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <article className="bento-tile bg-white p-7 sm:p-8 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5 shadow-xs">
                <Globe2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">Remote-First Culture</h3>
              <p className="text-sm text-body leading-relaxed mt-2.5">
                Collaborate smoothly across time zones with clear async updates, structured project boards, and zero unnecessary commute. Full-time, part-time, freelance, and internship roles are welcome.
              </p>
            </article>

            <article className="bento-tile bg-[#CEFB3D] border-lime-400 p-7 sm:p-8 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center mb-5 shadow-xs">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">Who Can Apply?</h3>
              <p className="text-sm text-heading/85 font-medium leading-relaxed mt-2.5">
                Engineers, AI automation specialists, UI/UX &amp; brand designers, sales &amp; growth executives, operations coordinators, and driven interns who care about shipping dependable client work.
              </p>
            </article>

            <article className="bento-tile bg-[#075985] border-[#0369A1] text-white p-7 sm:p-8 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-white/15 text-[#CEFB3D] flex items-center justify-center mb-5">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl text-white tracking-wide">Modern AI &amp; Web Stack</h3>
              <p className="text-sm text-sky-50/95 leading-relaxed mt-2.5">
                Ship production AI agents, voice receptionists, WhatsApp &amp; CRM automation, React/TypeScript web apps, and refined brand identities for real growing businesses worldwide.
              </p>
            </article>
          </div>

          {/* WHAT WE LOOK FOR VS WHAT WE PROVIDE */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            <div className="bento-tile bg-[#F4F9FD] p-7 sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
                Core Expectations
              </p>
              <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
                What We{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                  look for
                </span>
              </h3>
              <ul className="mt-5 space-y-3">
                {[
                  'Clear written and spoken communication with teammates and founders.',
                  'Strong ownership — taking tasks from brief to verified completion.',
                  'Honest reporting on progress, blockers, and delivery timelines.',
                  'Curiosity to learn practical AI tools, automation workflows, and modern stacks.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-body font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  We Do NOT Require
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {['Application fees', 'Physical relocation', 'All 3 ID types at once', 'Formal degree for skilled builders'].map(
                    (no) => (
                      <span
                        key={no}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 text-slate-700 font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                        {no}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="bento-tile bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-white border-[#0284C7]/40 shadow-[0_14px_34px_rgba(30,73,99,0.18)] p-7 sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-1">
                Team Experience
              </p>
              <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-white leading-none">
                What Floraxen{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                  provides
                </span>
              </h3>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  'Dedicated Employee Portal',
                  'One-Click Google Sign-In',
                  'Clear Task & Project Boards',
                  'Transparent Salary Records',
                  'Commission Tracking System',
                  'Attendance & Leave Tools',
                  'Official PDF Documents',
                  'Direct Leadership Feedback',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-sky-50 font-medium">
                    <BadgeCheck className="w-4 h-4 text-[#CEFB3D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs sm:text-sm text-sky-100/95 border-t border-white/20 pt-4 leading-relaxed">
                Accepted team members get their own isolated workspace inside Floraxen Labs with live earnings, projects, tasks, announcements, and official documents in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7-PHASE HIRING PROCESS — symmetrical 4×2 grid with conversion 8th tile */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1.5">
              End-to-End Flow
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.94]">
              How Hiring Works in{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                7 clear steps
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {HIRING_PHASES.map((phase, idx) => (
              <div
                key={phase.step}
                className={cn(
                  'bento-tile p-6 flex flex-col justify-between',
                  PHASE_TILE_STYLES[idx % PHASE_TILE_STYLES.length]
                )}
              >
                <div>
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#075985] text-[#CEFB3D] font-sugo text-xl font-black leading-none">
                    {phase.step}
                  </span>
                  <h3 className="font-krisha text-2xl text-heading mt-4 tracking-wide leading-tight">
                    {phase.title}
                  </h3>
                  <p className="text-sm text-body mt-2 leading-relaxed">{phase.desc}</p>
                </div>
              </div>
            ))}

            {/* 8th Conversion Tile — balances 4×2 grid cleanly */}
            <div className="bento-tile bg-[#CEFB3D] border-lime-400 p-6 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#075985] text-[#CEFB3D] font-sugo text-xl font-black leading-none">
                  GO
                </span>
                <h3 className="font-krisha text-2xl sm:text-3xl text-heading mt-4 tracking-wide leading-tight">
                  Ready to Apply Now?
                </h3>
                <p className="text-sm text-heading/85 font-medium mt-2 leading-relaxed">
                  Open our guided 5-step application form, upload any one verification ID, and receive your tracking code immediately.
                </p>
              </div>
              <Link
                to="/apply/form"
                className="mt-5 inline-flex items-center justify-between gap-2 bg-[#075985] hover:bg-[#0369A1] text-white pl-5 pr-2 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors min-h-[44px]"
              >
                <span>Apply as Our Employee</span>
                <span className="w-7 h-7 rounded-full bg-[#CEFB3D] text-[#075985] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          {/* Live Review Tracker Preview */}
          <div className="mt-10 bento-tile bg-white p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                  Transparent Review &amp; Decision Tracking
                </h3>
                <p className="text-xs sm:text-sm text-body">
                  Every applicant gets a private FLX tracking code to check live progress online — zero guessing.
                </p>
              </div>
              <Link
                to="/apply/form?mode=track"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#075985] bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-sky-200 px-4 py-2 rounded-full self-start transition-colors"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                Track Existing Application
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {REVIEW_STAGES_PREVIEW.map((stage, idx) => (
                <div
                  key={stage}
                  className={cn(
                    'rounded-2xl border p-3 text-center transition-colors',
                    idx === REVIEW_STAGES_PREVIEW.length - 1
                      ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                      : 'bg-[#F4F9FD] border-slate-200/90 text-slate-700'
                  )}
                >
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-70">
                    Stage {idx + 1}
                  </p>
                  <p className="text-xs font-bold leading-tight mt-1">{stage}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DEPARTMENTS, ROLES & REQUIREMENTS CHECKLIST */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <div className="bento-tile bg-[#F4F9FD] p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#075985] flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                  Roles &amp; Departments
                </h2>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DEFAULT_DESIGNATIONS.map((role) => (
                  <li
                    key={role}
                    className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200/80 text-xs sm:text-sm font-semibold text-body"
                  >
                    {role}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200/80">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] mb-2.5">
                Departments &amp; Engagement Types
              </p>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_DEPARTMENTS.map((dept) => (
                  <span
                    key={dept}
                    className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-heading"
                  >
                    {dept}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-2.5">
                {EMPLOYMENT_TYPES.map((type) => (
                  <span
                    key={type}
                    className="px-3 py-1 rounded-full bg-[#E0F2FE] text-[#075985] text-[11px] font-bold"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bento-tile bg-white p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                  Before You Apply Checklist
                </h2>
              </div>
              <ul className="space-y-3">
                {APPLICATION_CHECKLIST.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-[#F4F9FD] border border-slate-200/80 text-xs sm:text-sm font-semibold text-body"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3.5 text-xs sm:text-sm text-[#075985] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
              <span>
                <strong>Optional Verification:</strong> You can submit your application without ID documents, portrait photo, or signature — adding them is <strong>recommended for a faster response from management</strong>. Large phone photos are automatically resized before upload.
              </span>
            </div>
          </div>
        </div>

        {/* Confidentiality & Support Banner */}
        <div className="max-w-7xl mx-auto mt-8 rounded-[32px] bg-[#075985] text-white p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-[0_18px_42px_rgba(30,73,99,0.16)]">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[#CEFB3D] text-xs font-extrabold uppercase tracking-[0.14em]">
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              <span>Privacy &amp; Fair Review</span>
            </div>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-white leading-[0.94]">
              100% Confidential{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                review
              </span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100 leading-relaxed max-w-2xl">
              Your verification ID, CV, and personal records are encrypted and accessible exclusively to Floraxen Labs management. Every candidate receives a fair review and an official digital decision letter.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                Official Receipt
              </p>
              <p className="font-bold text-white text-sm sm:text-base mt-0.5">Instant PDF &amp; FLX Tracking Code</p>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                Accepted Onboarding
              </p>
              <p className="font-bold text-white text-sm sm:text-base mt-0.5">Decision Letter &amp; Portal Access</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + FINAL CONVERSION CTA */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-t border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.95]">
              Frequently Asked{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                questions
              </span>
            </h2>
          </div>

          <div className="space-y-3.5">
            {APPLY_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className={cn(
                    'rounded-3xl border overflow-hidden transition-colors duration-200',
                    isOpen
                      ? 'bg-[#E0F2FE] border-sky-400'
                      : 'bg-white border-slate-200/90 hover:border-sky-400'
                  )}
                >
                  <button
                    type="button"
                    className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] cursor-pointer min-h-[54px]"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    aria-controls={`apply-faq-answer-${idx}`}
                  >
                    <span className="text-base sm:text-lg font-extrabold text-heading leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-heading transition-transform duration-200 shrink-0 ml-4',
                        isOpen && 'rotate-180 text-[#0284C7]'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`apply-faq-answer-${idx}`}
                        role="region"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-body leading-relaxed">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM CONVERSION CTA — matches AffiliateProgram identically */}
        <div className="max-w-5xl mx-auto mt-14 sm:mt-16">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-white leading-[0.94]">
              Ready to Join{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                our team?
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-sky-50/95 max-w-xl mx-auto leading-relaxed">
              Submit your official application online in just a few minutes, upload any one verification ID, and track your status live anytime.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <Link to="/apply/form" className="studio-btn-lime">
                <span>Apply as Our Employee</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <Link to="/apply/form?mode=track" className="studio-btn-white">
                <span>Check Application Status</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

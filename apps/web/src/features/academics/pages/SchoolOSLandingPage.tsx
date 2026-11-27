// import { useEffect, useState } from 'react';
// import type { CSSProperties, ReactNode } from 'react';

// type IconName =
//   | 'school'
//   | 'students'
//   | 'academic'
//   | 'attendance'
//   | 'results'
//   | 'fees'
//   | 'reports'
//   | 'roles'
//   | 'shield'
//   | 'check'
//   | 'arrow'
//   | 'menu'
//   | 'close'
//   | 'layers'
//   | 'calendar'
//   | 'users'
//   | 'message'
//   | 'building'
//   | 'book'
//   | 'clipboard'
//   | 'chevronLeft'
//   | 'chevronRight'
//   | 'sparkles'
//   | 'settings';

// function Icon({ name, className = '' }: { name: IconName; className?: string }) {
//   const common = {
//     viewBox: '0 0 24 24',
//     fill: 'none',
//     stroke: 'currentColor',
//     strokeWidth: 1.7,
//     strokeLinecap: 'round' as const,
//     strokeLinejoin: 'round' as const,
//     className,
//     'aria-hidden': true as const,
//   };

//   const paths: Record<IconName, ReactNode> = {
//     school: <><path d="m3 9 9-5 9 5-9 5-9-5Z" /><path d="M7 11.2V16c3.2 2.2 6.8 2.2 10 0v-4.8M21 9v6" /><path d="M5 14v4" /></>,
//     students: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" /><circle cx="9.5" cy="7" r="3.5" /><path d="M17 11a3.5 3.5 0 1 0-1-6.9M21 20v-1.5a4 4 0 0 0-3-3.9" /></>,
//     academic: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8M8 10h6" /></>,
//     attendance: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4m8-4v4M3 9h18m-13 6 2 2 4-4" /></>,
//     results: <><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>,
//     fees: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18m-13 6h4" /><circle cx="17" cy="14" r="1" /></>,
//     reports: <><path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 12h8M8 16h8" /></>,
//     roles: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M17 8h4m-2-2v4m-2 6a4 4 0 0 1 4 4v1" /></>,
//     shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
//     check: <path d="m5 12 4 4L19 6" />,
//     arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
//     menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
//     close: <><path d="m6 6 12 12M18 6 6 18" /></>,
//     layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
//     calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 9h18" /></>,
//     users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
//     message: <><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z" /><path d="M8 12h8M8 8.5h5" /></>,
//     building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 21v-4h6v4M8 7h2m4 0h2M8 11h2m4 0h2" /></>,
//     book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M8 7h8M8 11h8" /></>,
//     clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M8 10h8M8 14h8M8 18h5" /></>,
//     chevronLeft: <path d="m15 18-6-6 6-6" />,
//     chevronRight: <path d="m9 18 6-6-6-6" />,
//     sparkles: <><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></>,
//     settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1 1.9-1.6 2.8-2.2-.3-.2.1-1.2 1.5h-3.2L11 19.6l-.2-.1-2.2.3L7 17l1.1-1.9.1-.2-.4-2.1-1.8-1.3V8.3l1.8-1.2.4-2.2-.1-.1L7 2.9l2.8-1.6 1.9 1.1.2.1 2.1-.4 1.3-1.8h3.2l1.2 1.8 2.2.4.1-.1 1.9-1.1 1.6 2.8-1.1 1.9-.1.2.4 2.1 1.8 1.3v3.2l-1.8 1.2-.4 2.2Z" transform="translate(-2 1) scale(.92)" /></>,
//   };

//   return <svg {...common}>{paths[name]}</svg>;
// }

// const features: Array<{ icon: IconName; title: string; description: string; label: string }> = [
//   {
//     icon: 'building',
//     title: 'A school workspace shaped around you',
//     description: 'Set up your school profile, education system and academic model so the platform starts with the way your institution is organised.',
//     label: 'School setup',
//   },
//   {
//     icon: 'academic',
//     title: 'Academic structure that makes sense',
//     description: 'Organise levels, classes, sections, departments and programmes in a structure your administrators and teachers can follow.',
//     label: 'Academic organisation',
//   },
//   {
//     icon: 'calendar',
//     title: 'Sessions and terms with context',
//     description: 'Define the school year and its terms, understand the current academic period and keep each period distinct.',
//     label: 'Academic calendar',
//   },
//   {
//     icon: 'students',
//     title: 'Student information in one place',
//     description: 'Build a more consistent view of learner information and class placement instead of depending on scattered records.',
//     label: 'Student records',
//   },
//   {
//     icon: 'roles',
//     title: 'The right access for every role',
//     description: 'Organise school administrators, teachers, students and parents around the work and information relevant to them.',
//     label: 'People and access',
//   },
//   {
//     icon: 'attendance',
//     title: 'Clearer day-to-day workflows',
//     description: 'Create a more consistent approach to routine academic and administrative work as your school’s modules are enabled.',
//     label: 'School operations',
//   },
//   {
//     icon: 'results',
//     title: 'A stronger view of progress',
//     description: 'Bring assessment, performance and reporting workflows into a more structured view of learner progress.',
//     label: 'Academic progress',
//   },
//   {
//     icon: 'shield',
//     title: 'A foundation for responsible management',
//     description: 'Keep school work organised around defined responsibilities, school-specific workspaces and appropriate access controls.',
//     label: 'Governance',
//   },
// ];

// const onboardingSteps = [
//   {
//     number: '01',
//     title: 'School profile',
//     short: 'Tell us about your school',
//     description: 'Start with your school name, school type and education system. This helps SchoolOS present academic options that are relevant to your institution.',
//     icon: 'building' as const,
//     detail: ['School identity', 'School type', 'Education system'],
//   },
//   {
//     number: '02',
//     title: 'Academic structure',
//     short: 'Choose the right structure',
//     description: 'Select an academic template that fits your school model. The available options are filtered by the school type and education system you selected.',
//     icon: 'layers' as const,
//     detail: ['Relevant templates', 'Levels and classes', 'Programmes where applicable'],
//   },
//   {
//     number: '03',
//     title: 'Review structure',
//     short: 'Check before you continue',
//     description: 'Review the levels, classes and sections that will form the foundation of your school workspace before confirming them.',
//     icon: 'clipboard' as const,
//     detail: ['Review levels', 'Review classes', 'Review sections'],
//   },
//   {
//     number: '04',
//     title: 'Departments',
//     short: 'Organise key departments',
//     description: 'Add the departments your school uses so responsibilities and school operations can be organised more clearly.',
//     icon: 'users' as const,
//     detail: ['Department names', 'Academic organisation', 'School-specific setup'],
//   },
//   {
//     number: '05',
//     title: 'Academic session',
//     short: 'Set up the school year',
//     description: 'Create the academic session and its terms, including the dates and current period your school will work with.',
//     icon: 'calendar' as const,
//     detail: ['Session name', 'Start and end dates', 'Terms and current term'],
//   },
//   {
//     number: '06',
//     title: 'Confirm setup',
//     short: 'Review and complete setup',
//     description: 'Check the configuration summary and complete the initial setup. Your school workspace is then ready for the next stage of use.',
//     icon: 'check' as const,
//     detail: ['Final review', 'Confirm configuration', 'Enter your workspace'],
//   },
// ];

// const faqs = [
//   {
//     question: 'Is SchoolOS suitable for my type of school?',
//     answer: 'SchoolOS is being designed for early-years, nursery, primary, secondary and combined schools. During setup, you select your school type and education system so the academic options can be matched to your institution.',
//   },
//   {
//     question: 'Can the academic structure match how our school operates?',
//     answer: 'The onboarding process lets your school choose a compatible academic template and review its levels, classes, sections and programmes before completing the initial setup.',
//   },
//   {
//     question: 'What happens when we move from First Term to Second Term?',
//     answer: 'Changing the current term should change the active academic period, not erase the previous one. SchoolOS is structured around academic sessions and terms so activity can remain associated with the period it belongs to.',
//   },
//   {
//     question: 'Will every staff member have access to every record?',
//     answer: 'The platform is designed around role-based access. School administrators should assign access according to each person’s responsibilities and the permissions enabled for their role.',
//   },
//   {
//     question: 'Do we need technical knowledge to set up our school?',
//     answer: 'No database or coding knowledge is needed for the guided onboarding process. School administrators are taken through the main setup decisions in clearly defined steps.',
//   },
//   {
//     question: 'Can we use SchoolOS on a phone or tablet?',
//     answer: 'The public website and platform experience are designed to adapt to mobile phones, tablets and desktop screens. Some detailed administrative tasks may be easier on a larger screen.',
//   },
// ];

// type PreviewKind = 'overview' | 'structure' | 'calendar' | 'community';

// const previewSlides: Array<{
//   eyebrow: string;
//   title: string;
//   description: string;
//   kind: PreviewKind;
// }> = [
//   {
//     eyebrow: '01 / SCHOOL OVERVIEW',
//     title: 'See the school as one connected institution.',
//     description: 'Bring the essential parts of your school workspace into one clear view.',
//     kind: 'overview',
//   },
//   {
//     eyebrow: '02 / ACADEMIC STRUCTURE',
//     title: 'Build a structure that reflects your school.',
//     description: 'Set up levels, classes, sections and programmes in a way your team can understand.',
//     kind: 'structure',
//   },
//   {
//     eyebrow: '03 / SESSIONS & TERMS',
//     title: 'Know where your school is in the academic year.',
//     description: 'Keep sessions and terms clearly defined, with a visible current academic period.',
//     kind: 'calendar',
//   },
//   {
//     eyebrow: '04 / PEOPLE & PORTALS',
//     title: 'Give each part of your school a clear place.',
//     description: 'Organise access around the different people who make your school work.',
//     kind: 'community',
//   },
// ];

// function SectionHeading({
//   eyebrow,
//   title,
//   description,
//   centered = false,
// }: {
//   eyebrow: string;
//   title: string;
//   description: string;
//   centered?: boolean;
// }) {
//   return (
//     <div className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}>
//       <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--so-primary)]">{eyebrow}</p>
//       <h2 className="text-3xl font-semibold leading-tight tracking-[-0.035em] text-[var(--so-text)] sm:text-4xl lg:text-[2.75rem]">{title}</h2>
//       <p className="mt-4 text-base leading-7 text-[var(--so-muted)] sm:text-lg">{description}</p>
//     </div>
//   );
// }

// function OverviewMockup() {
//   const summary = [
//     { label: 'Academic session', value: '2026 / 2027', icon: 'calendar' as const },
//     { label: 'Current term', value: 'First Term', icon: 'book' as const },
//     { label: 'School structure', value: 'Configured', icon: 'layers' as const },
//   ];

//   return (
//     <>
//       <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//         {summary.map((item) => (
//           <div key={item.label} className="rounded-xl border border-[var(--so-border)] bg-[var(--so-surface)] p-3.5 sm:p-4">
//             <div className="flex items-center gap-2 text-[var(--so-muted)]">
//               <Icon name={item.icon} className="h-4 w-4" />
//               <span className="text-[10px] font-semibold uppercase tracking-[0.08em]">{item.label}</span>
//             </div>
//             <p className="mt-3 text-sm font-bold text-[var(--so-text)] sm:text-base">{item.value}</p>
//           </div>
//         ))}
//       </div>
//       <div className="mt-3 grid gap-3 sm:grid-cols-[1.2fr_.8fr]">
//         <div className="rounded-xl border border-[var(--so-border)] bg-[var(--so-surface)] p-4">
//           <div className="mb-4 flex items-center justify-between gap-3">
//             <p className="text-xs font-bold text-[var(--so-text)]">Your school at a glance</p>
//             <span className="text-[10px] text-[var(--so-muted)]">Workspace view</span>
//           </div>
//           {[
//             ['School profile', 'Ready', 'building'],
//             ['Classes and sections', 'Organised', 'academic'],
//             ['Staff responsibilities', 'Role-based', 'roles'],
//           ].map(([label, status, icon]) => (
//             <div key={label} className="flex items-center justify-between gap-3 border-t border-[var(--so-border)] py-3 first:border-0 first:pt-0 last:pb-0">
//               <div className="flex min-w-0 items-center gap-2.5">
//                 <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--so-primary-soft)] text-[var(--so-primary)]">
//                   <Icon name={icon as IconName} className="h-4 w-4" />
//                 </span>
//                 <span className="truncate text-xs font-medium text-[var(--so-text)]">{label}</span>
//               </div>
//               <span className="shrink-0 text-[10px] font-semibold text-emerald-700">{status}</span>
//             </div>
//           ))}
//         </div>
//         <div className="rounded-xl bg-[var(--so-primary-soft)] p-4">
//           <p className="text-xs font-bold text-[var(--so-text)]">Academic year</p>
//           <p className="mt-1 text-[10px] text-[var(--so-muted)]">A simple view of the school calendar</p>
//           <div className="mt-4 space-y-3">
//             {[
//               ['First Term', 'Current', true],
//               ['Second Term', 'Upcoming', false],
//               ['Third Term', 'Upcoming', false],
//             ].map(([term, status, active]) => (
//               <div key={term as string} className="flex items-center gap-2.5">
//                 <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${active ? 'bg-[var(--so-primary)] text-[var(--so-primary-foreground)]' : 'border border-[var(--so-border)] bg-[var(--so-surface)] text-[var(--so-muted)]'}`}>
//                   {active ? <Icon name="check" className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
//                 </span>
//                 <span className="min-w-0 flex-1 text-[11px] font-semibold text-[var(--so-text)]">{term}</span>
//                 <span className="text-[9px] text-[var(--so-muted)]">{status}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// function StructureMockup() {
//   const groups = [
//     { name: 'Early years', code: 'EY', items: ['Playgroup', 'Nursery 1', 'Nursery 2'] },
//     { name: 'Primary', code: 'PR', items: ['Primary 1', 'Primary 2', 'Primary 3'] },
//     { name: 'Secondary', code: 'SC', items: ['JSS 1', 'JSS 2', 'JSS 3'] },
//   ];
//   return (
//     <div className="grid gap-3 sm:grid-cols-3">
//       {groups.map((group) => (
//         <div key={group.name} className="rounded-xl border border-[var(--so-border)] bg-[var(--so-surface)] p-4">
//           <div className="mb-4 flex items-center gap-2.5">
//             <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--so-primary-soft)] text-[10px] font-extrabold text-[var(--so-primary)]">{group.code}</span>
//             <div>
//               <p className="text-xs font-bold text-[var(--so-text)]">{group.name}</p>
//               <p className="text-[10px] text-[var(--so-muted)]">Academic level</p>
//             </div>
//           </div>
//           <div className="space-y-2">
//             {group.items.map((item) => (
//               <div key={item} className="flex items-center justify-between rounded-lg bg-[var(--so-surface-muted)] px-3 py-2.5">
//                 <span className="text-[11px] font-medium text-[var(--so-text)]">{item}</span>
//                 <Icon name="chevronRight" className="h-3.5 w-3.5 text-[var(--so-muted)]" />
//               </div>
//             ))}
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// }

// function CalendarMockup() {
//   return (
//     <div className="rounded-xl border border-[var(--so-border)] bg-[var(--so-surface)] p-4 sm:p-5">
//       <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//         <div>
//           <p className="text-xs font-bold text-[var(--so-text)]">2026 / 2027 academic session</p>
//           <p className="mt-1 text-[10px] text-[var(--so-muted)]">Illustrative school calendar</p>
//         </div>
//         <span className="rounded-full bg-[var(--so-primary-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--so-primary)]">Current session</span>
//       </div>
//       <div className="grid gap-3 sm:grid-cols-3">
//         {[
//           { term: 'First Term', date: 'September – December', state: 'Current', active: true },
//           { term: 'Second Term', date: 'January – April', state: 'Upcoming', active: false },
//           { term: 'Third Term', date: 'April – July', state: 'Upcoming', active: false },
//         ].map((item, index) => (
//           <div key={item.term} className={`rounded-xl border p-4 ${item.active ? 'border-[var(--so-primary)] bg-[var(--so-primary-soft)]' : 'border-[var(--so-border)] bg-[var(--so-surface)]'}`}>
//             <div className="flex items-center justify-between gap-2">
//               <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--so-muted)]">Period {index + 1}</span>
//               {item.active && <span className="h-2 w-2 rounded-full bg-[var(--so-primary)]" />}
//             </div>
//             <p className="mt-4 text-sm font-bold text-[var(--so-text)]">{item.term}</p>
//             <p className="mt-1 text-[10px] text-[var(--so-muted)]">{item.date}</p>
//             <p className={`mt-4 text-[10px] font-semibold ${item.active ? 'text-[var(--so-primary)]' : 'text-[var(--so-muted)]'}`}>{item.state}</p>
//           </div>
//         ))}
//       </div>
//       <p className="mt-4 rounded-lg bg-[var(--so-surface-muted)] px-4 py-3 text-[11px] leading-5 text-[var(--so-muted)]">Changing the active term should not mean rebuilding the school structure or losing the context of the previous term.</p>
//     </div>
//   );
// }

// function CommunityMockup() {
//   const roles = [
//     { label: 'School administrator', detail: 'School-wide coordination', icon: 'building' as const, initials: 'SA' },
//     { label: 'Teacher', detail: 'Classroom and academic work', icon: 'book' as const, initials: 'TR' },
//     { label: 'Student', detail: 'Learner-facing workspace', icon: 'students' as const, initials: 'ST' },
//     { label: 'Parent', detail: 'Parent-facing access', icon: 'users' as const, initials: 'PA' },
//   ];
//   return (
//     <div className="grid gap-3 sm:grid-cols-2">
//       {roles.map((role) => (
//         <div key={role.label} className="flex items-center gap-3 rounded-xl border border-[var(--so-border)] bg-[var(--so-surface)] p-4">
//           <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--so-primary-soft)] text-xs font-extrabold text-[var(--so-primary)]">{role.initials}</span>
//           <span className="min-w-0 flex-1">
//             <span className="block text-xs font-bold text-[var(--so-text)]">{role.label}</span>
//             <span className="mt-1 block text-[10px] text-[var(--so-muted)]">{role.detail}</span>
//           </span>
//           <Icon name="shield" className="h-4 w-4 shrink-0 text-[var(--so-primary)]" />
//         </div>
//       ))}
//     </div>
//   );
// }

// function PreviewContent({ kind }: { kind: PreviewKind }) {
//   switch (kind) {
//     case 'overview':
//       return <OverviewMockup />;
//     case 'structure':
//       return <StructureMockup />;
//     case 'calendar':
//       return <CalendarMockup />;
//     case 'community':
//       return <CommunityMockup />;
//     default:
//       return null;
//   }
// }

// function ProductPreviewCarousel() {
//   const [activeIndex, setActiveIndex] = useState(0);
//   const activeSlide = previewSlides[activeIndex];
//   const previous = () => setActiveIndex((current) => (current - 1 + previewSlides.length) % previewSlides.length);
//   const next = () => setActiveIndex((current) => (current + 1) % previewSlides.length);

//   return (
//     <div className="relative mx-auto w-full max-w-[650px]">
//       <div className="absolute -inset-5 rounded-[2rem] bg-[var(--so-secondary)]/15 blur-3xl" />
//       <div className="relative overflow-hidden rounded-[1.6rem] border border-white/60 bg-[var(--so-surface)] p-3 shadow-[0_28px_90px_rgba(8,24,42,0.2)] sm:rounded-[2rem] sm:p-5">
//         <div className="flex items-center justify-between gap-3 border-b border-[var(--so-border)] px-1 pb-4 sm:px-2">
//           <div className="flex min-w-0 items-center gap-3">
//             <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--so-primary)] text-[var(--so-primary-foreground)]">
//               <Icon name="school" className="h-5 w-5" />
//             </span>
//             <div className="min-w-0">
//               <p className="truncate text-xs font-bold text-[var(--so-text)]">SchoolOS workspace</p>
//               <p className="text-[10px] text-[var(--so-muted)]">A look inside the platform</p>
//             </div>
//           </div>
//           <span className="shrink-0 rounded-full border border-[var(--so-border)] bg-[var(--so-surface-muted)] px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--so-muted)]">Product preview</span>
//         </div>

//         <div className="px-1 pb-3 pt-5 sm:px-2 sm:pt-6">
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <p className="text-[9px] font-bold tracking-[0.14em] text-[var(--so-primary)] sm:text-[10px]">{activeSlide.eyebrow}</p>
//             <p className="text-[10px] text-[var(--so-muted)]">{String(activeIndex + 1).padStart(2, '0')} <span className="px-1 opacity-50">/</span> {String(previewSlides.length).padStart(2, '0')}</p>
//           </div>
//           <h2 className="mt-2 max-w-xl text-xl font-semibold leading-tight tracking-[-0.03em] text-[var(--so-text)] sm:text-2xl">{activeSlide.title}</h2>
//           <p className="mt-2 max-w-xl text-xs leading-5 text-[var(--so-muted)] sm:text-sm">{activeSlide.description}</p>
//         </div>

//         <div key={activeSlide.kind} className="animate-[so-fade-in_.28s_ease-out] rounded-2xl bg-[var(--so-surface-muted)] p-3 sm:p-4">
//           <PreviewContent kind={activeSlide.kind} />
//         </div>

//         <div className="flex flex-col gap-3 px-1 pb-1 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-2">
//           <div className="flex items-center justify-center gap-2 sm:justify-start" aria-label="Choose product preview slide">
//             {previewSlides.map((slide, index) => (
//               <button
//                 key={slide.kind}
//                 type="button"
//                 aria-label={`Show preview ${index + 1}: ${slide.eyebrow}`}
//                 aria-pressed={activeIndex === index}
//                 onClick={() => setActiveIndex(index)}
//                 className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--so-primary)] focus-visible:ring-offset-2 ${activeIndex === index ? 'w-7 bg-[var(--so-primary)]' : 'w-2 bg-[var(--so-border)] hover:bg-[var(--so-muted)]'}`}
//               />
//             ))}
//           </div>
//           <div className="flex items-center justify-between gap-2">
//             <p className="text-[9px] leading-4 text-[var(--so-muted)]">Illustrative interface · Sample information</p>
//             <div className="flex gap-2">
//               <button type="button" onClick={previous} aria-label="Previous product preview" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--so-border)] bg-[var(--so-surface)] text-[var(--so-text)] transition hover:border-[var(--so-primary)] hover:text-[var(--so-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--so-primary)]">
//                 <Icon name="chevronLeft" className="h-4 w-4" />
//               </button>
//               <button type="button" onClick={next} aria-label="Next product preview" className="flex h-9 items-center justify-center gap-2 rounded-full bg-[var(--so-primary)] px-4 text-[11px] font-semibold text-[var(--so-primary-foreground)] transition hover:bg-[var(--so-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--so-primary)] focus-visible:ring-offset-2">
//                 Next <Icon name="chevronRight" className="h-4 w-4" />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function OnboardingWalkthrough() {
//   const [activeStep, setActiveStep] = useState(0);
//   const step = onboardingSteps[activeStep];
//   const previous = () => setActiveStep((current) => Math.max(0, current - 1));
//   const next = () => setActiveStep((current) => Math.min(onboardingSteps.length - 1, current + 1));

//   return (
//     <div className="mt-14 grid gap-8 lg:grid-cols-[.88fr_1.12fr] lg:gap-12">
//       <div>
//         <div className="relative space-y-2">
//           <div className="absolute bottom-8 left-[19px] top-8 w-px bg-[var(--so-border)]" />
//           {onboardingSteps.map((item, index) => {
//             const active = activeStep === index;
//             const complete = activeStep > index;
//             return (
//               <button
//                 key={item.number}
//                 type="button"
//                 onClick={() => setActiveStep(index)}
//                 aria-current={active ? 'step' : undefined}
//                 className={`relative flex w-full items-start gap-4 rounded-2xl p-3 text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--so-primary)] ${active ? 'bg-[var(--so-primary-soft)]' : 'hover:bg-[var(--so-surface-muted)]'}`}
//               >
//                 <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${active ? 'border-[var(--so-primary)] bg-[var(--so-primary)] text-[var(--so-primary-foreground)] shadow-md' : complete ? 'border-[var(--so-primary)] bg-[var(--so-primary-soft)] text-[var(--so-primary)]' : 'border-[var(--so-border)] bg-[var(--so-surface)] text-[var(--so-muted)]'}`}>
//                   {complete ? <Icon name="check" className="h-4 w-4" /> : item.number}
//                 </span>
//                 <span className="min-w-0 flex-1 pb-1 pt-0.5">
//                   <span className={`block text-sm font-bold ${active ? 'text-[var(--so-primary)]' : 'text-[var(--so-text)]'}`}>{item.title}</span>
//                   <span className="mt-1 block text-xs leading-5 text-[var(--so-muted)]">{item.short}</span>
//                 </span>
//                 <Icon name="chevronRight" className={`mt-2 h-4 w-4 shrink-0 transition ${active ? 'text-[var(--so-primary)]' : 'text-[var(--so-muted)]'}`} />
//               </button>
//             );
//           })}
//         </div>
//       </div>

//       <div className="relative overflow-hidden rounded-[1.6rem] border border-[var(--so-border)] bg-[var(--so-surface)] p-6 shadow-[0_18px_55px_rgba(20,40,60,0.07)] sm:p-8">
//         <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-[var(--so-primary-soft)] blur-3xl" />
//         <div key={step.number} className="relative animate-[so-fade-in_.28s_ease-out]">
//           <div className="flex items-center justify-between gap-3">
//             <span className="inline-flex items-center gap-2 rounded-full bg-[var(--so-primary-soft)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--so-primary)]">
//               <Icon name={step.icon} className="h-3.5 w-3.5" />
//               Step {step.number}
//             </span>
//             <span className="text-[10px] font-medium text-[var(--so-muted)]">{activeStep + 1} of {onboardingSteps.length}</span>
//           </div>
//           <h3 className="mt-7 text-2xl font-semibold tracking-[-0.03em] text-[var(--so-text)] sm:text-3xl">{step.title}</h3>
//           <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--so-muted)]">{step.description}</p>
//           <div className="mt-7 rounded-2xl bg-[var(--so-surface-muted)] p-4 sm:p-5">
//             <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--so-muted)]">What you will work through</p>
//             <div className="mt-4 grid gap-3 sm:grid-cols-2">
//               {step.detail.map((detail) => (
//                 <div key={detail} className="flex items-center gap-2.5 text-xs font-medium text-[var(--so-text)]">
//                   <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--so-primary-soft)] text-[var(--so-primary)]"><Icon name="check" className="h-3.5 w-3.5" /></span>
//                   {detail}
//                 </div>
//               ))}
//             </div>
//           </div>
//           <div className="mt-7 flex items-center justify-between gap-3">
//             <button type="button" onClick={previous} disabled={activeStep === 0} className="inline-flex items-center gap-2 rounded-lg border border-[var(--so-border)] px-4 py-2.5 text-xs font-semibold text-[var(--so-text)] transition hover:border-[var(--so-primary)] disabled:cursor-not-allowed disabled:opacity-40">
//               <Icon name="chevronLeft" className="h-4 w-4" /> Previous
//             </button>
//             {activeStep < onboardingSteps.length - 1 ? (
//               <button type="button" onClick={next} className="inline-flex items-center gap-2 rounded-lg bg-[var(--so-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--so-primary-foreground)] transition hover:bg-[var(--so-primary-hover)]">
//                 Next step <Icon name="chevronRight" className="h-4 w-4" />
//               </button>
//             ) : (
//               <a href="/register" className="inline-flex items-center gap-2 rounded-lg bg-[var(--so-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--so-primary-foreground)] transition hover:bg-[var(--so-primary-hover)]">
//                 Set up your school <Icon name="arrow" className="h-4 w-4" />
//               </a>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function SchoolOSLandingPage() {
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

//   useEffect(() => {
//     document.title = 'SchoolOS | A clearer way to manage your school';
//     let description = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
//     if (!description) {
//       description = document.createElement('meta');
//       description.name = 'description';
//       document.head.appendChild(description);
//     }
//     description.content = 'SchoolOS helps schools organise academic structures, sessions, terms, student information and staff workflows in one connected workspace.';
//   }, []);

//   const style = {
//     '--so-primary': 'var(--color-primary, #173653)',
//     '--so-primary-hover': 'var(--color-primary-hover, #102b45)',
//     '--so-primary-foreground': 'var(--color-primary-foreground, #ffffff)',
//     '--so-primary-soft': 'var(--color-primary-soft, #edf2f7)',
//     '--so-secondary': 'var(--color-secondary, #d5ad63)',
//     '--so-surface': 'var(--color-surface, #ffffff)',
//     '--so-surface-muted': 'var(--color-surface-muted, #f5f7f9)',
//     '--so-border': 'var(--color-border, #e3e8ee)',
//     '--so-text': 'var(--color-text, #172b3d)',
//     '--so-muted': 'var(--color-text-muted, #667789)',
//   } as CSSProperties;

//   const closeMenu = () => setMobileMenuOpen(false);

//   return (
//     <main style={style} className="min-h-screen overflow-x-hidden bg-[var(--so-surface)] font-sans text-[var(--so-text)] antialiased [--so-navy:var(--so-primary)]">
//       <style>{`
//         @keyframes so-fade-in {
//           from { opacity: 0; transform: translateY(8px); }
//           to { opacity: 1; transform: translateY(0); }
//         }
//         @media (prefers-reduced-motion: reduce) {
//           *, *::before, *::after { scroll-behavior: auto !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
//         }
//       `}</style>

//       {/* Navigation */}
//       <header className="sticky top-0 z-50 border-b border-[var(--so-border)]/80 bg-[var(--so-surface)]/95 backdrop-blur-xl">
//         <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-7 lg:px-10">
//           <a href="#home" className="flex min-w-0 items-center gap-3" aria-label="SchoolOS home" onClick={closeMenu}>
//             <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--so-primary)] text-[var(--so-primary-foreground)] shadow-sm">
//               <Icon name="school" className="h-5 w-5" />
//             </span>
//             <span className="min-w-0">
//               <span className="block text-lg font-extrabold tracking-[-0.04em] text-[var(--so-text)]">SchoolOS</span>
//               <span className="hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--so-muted)] min-[380px]:block">School operations, organised</span>
//             </span>
//           </a>

//           <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
//             <a className="text-xs font-semibold text-[var(--so-muted)] transition hover:text-[var(--so-primary)]" href="#platform">The platform</a>
//             <a className="text-xs font-semibold text-[var(--so-muted)] transition hover:text-[var(--so-primary)]" href="#features">What you get</a>
//             <a className="text-xs font-semibold text-[var(--so-muted)] transition hover:text-[var(--so-primary)]" href="#how-it-works">How setup works</a>
//             <a className="text-xs font-semibold text-[var(--so-muted)] transition hover:text-[var(--so-primary)]" href="#faq">FAQs</a>
//           </nav>

//           <div className="hidden items-center gap-3 lg:flex">
//             <a href="/login" className="px-3 py-2 text-xs font-bold text-[var(--so-text)] transition hover:text-[var(--so-primary)]">Sign in</a>
//             <a href="/register" className="inline-flex items-center gap-2 rounded-lg bg-[var(--so-primary)] px-4 py-3 text-xs font-bold text-[var(--so-primary-foreground)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--so-primary-hover)]">
//               Get started <Icon name="arrow" className="h-3.5 w-3.5" />
//             </a>
//           </div>

//           <button
//             type="button"
//             className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--so-border)] text-[var(--so-text)] transition hover:bg-[var(--so-surface-muted)] lg:hidden"
//             aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
//             aria-expanded={mobileMenuOpen}
//             onClick={() => setMobileMenuOpen((open) => !open)}
//           >
//             <Icon name={mobileMenuOpen ? 'close' : 'menu'} className="h-5 w-5" />
//           </button>
//         </div>
//         {mobileMenuOpen && (
//           <nav className="border-t border-[var(--so-border)] bg-[var(--so-surface)] px-4 py-4 shadow-lg lg:hidden" aria-label="Mobile navigation">
//             <div className="flex flex-col gap-1">
//               {[
//                 ['The platform', '#platform'],
//                 ['What you get', '#features'],
//                 ['How setup works', '#how-it-works'],
//                 ['FAQs', '#faq'],
//                 ['Sign in', '/login'],
//                 ['Get started', '/register'],
//               ].map(([label, href]) => (
//                 <a key={label} href={href} onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-[var(--so-text)] transition hover:bg-[var(--so-surface-muted)]">{label}</a>
//               ))}
//             </div>
//           </nav>
//         )}
//       </header>

//       {/* Hero */}
//       <section id="home" className="relative isolate overflow-hidden bg-[var(--so-primary)] text-[var(--so-primary-foreground)]">
//         <div className="pointer-events-none absolute -right-36 -top-44 h-[34rem] w-[34rem] rounded-full border border-white/10" />
//         <div className="pointer-events-none absolute -right-16 -top-24 h-[24rem] w-[24rem] rounded-full border border-white/10" />
//         <div className="pointer-events-none absolute -bottom-52 -left-32 h-[34rem] w-[34rem] rounded-full bg-white/[0.045] blur-3xl" />
//         <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-7 sm:py-20 lg:grid-cols-[.88fr_1.12fr] lg:gap-10 lg:px-10 lg:py-24">
//           <div className="max-w-2xl">
//             <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[10px] font-semibold tracking-wide text-white/85 sm:text-xs">
//               <span className="h-2 w-2 rounded-full bg-[var(--so-secondary)]" />
//               A clearer way to manage your school
//             </div>
//             <h1 className="text-[2.55rem] font-semibold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-[3.65rem]">
//               Your school deserves more than <span className="text-[var(--so-secondary)]">spreadsheets and scattered systems.</span>
//             </h1>
//             <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
//               SchoolOS brings your school’s academic structure, people and essential workflows into one organised workspace—helping your team spend less time chasing information and more time supporting learners.
//             </p>
//             <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row">
//               <a href="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--so-secondary)] px-5 py-4 text-xs font-extrabold text-[var(--so-primary)] shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:brightness-105 sm:text-sm">
//                 Set up your school <Icon name="arrow" className="h-4 w-4" />
//               </a>
//               <a href="#how-it-works" className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-4 text-xs font-bold text-white transition hover:bg-white/10 sm:text-sm">
//                 See how it works
//               </a>
//             </div>
//             <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-[10px] font-medium text-white/75 sm:text-xs">
//               <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-[var(--so-secondary)]" /> Guided school onboarding</span>
//               <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-[var(--so-secondary)]" /> Configurable academic structure</span>
//             </div>
//           </div>
//           <ProductPreviewCarousel />
//         </div>
//       </section>

//       {/* Schools served */}
//       <section className="border-b border-[var(--so-border)] bg-[var(--so-surface)]">
//         <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:px-7 md:flex-row md:items-center lg:px-10">
//           <div>
//             <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--so-muted)]">A flexible foundation for different school models</p>
//             <p className="mt-1 text-sm font-semibold text-[var(--so-text)]">Built around the way your school is structured.</p>
//           </div>
//           <div className="flex flex-wrap gap-2">
//             {['Early years', 'Nursery', 'Primary', 'Secondary', 'Combined schools'].map((item) => (
//               <span key={item} className="rounded-full border border-[var(--so-border)] bg-[var(--so-surface-muted)] px-3.5 py-2 text-[10px] font-semibold text-[var(--so-muted)] sm:text-xs">{item}</span>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* The problem and promise */}
//       <section id="platform" className="scroll-mt-24 px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
//         <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.86fr_1.14fr] lg:items-center lg:gap-16">
//           <div>
//             <SectionHeading
//               eyebrow="The SchoolOS difference"
//               title="Less time managing the system. More time leading the school."
//               description="Running a school means coordinating people, records, classes, academic periods and daily decisions. When those things are disconnected, even simple tasks take more time than they should."
//             />
//             <a href="#features" className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-[var(--so-primary)] transition hover:gap-3">Explore what SchoolOS offers <Icon name="arrow" className="h-4 w-4" /></a>
//           </div>
//           <div className="grid gap-3 sm:grid-cols-2">
//             {[
//               { number: '01', title: 'Information is easier to find', text: 'Bring important school information into a more organised place, instead of searching through disconnected files.' },
//               { number: '02', title: 'Your academic year is clearer', text: 'Work with defined sessions, terms, levels, classes and sections that reflect your school structure.' },
//               { number: '03', title: 'People know where to work', text: 'Give administrators, teachers, students and parents clearer digital spaces for their school interactions.' },
//               { number: '04', title: 'Leaders get a clearer picture', text: 'Create a stronger foundation for reviewing school activity and making informed operational decisions.' },
//             ].map((item) => (
//               <article key={item.number} className="group rounded-2xl border border-[var(--so-border)] bg-[var(--so-surface)] p-5 shadow-[0_8px_30px_rgba(20,40,60,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(20,40,60,0.09)] sm:p-6">
//                 <p className="text-[10px] font-bold tracking-[0.15em] text-[var(--so-secondary)]">{item.number}</p>
//                 <h3 className="mt-4 text-sm font-bold text-[var(--so-text)] sm:text-base">{item.title}</h3>
//                 <p className="mt-2 text-xs leading-6 text-[var(--so-muted)] sm:text-sm">{item.text}</p>
//               </article>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Features */}
//       <section id="features" className="scroll-mt-24 bg-[var(--so-surface-muted)] px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
//         <div className="mx-auto max-w-7xl">
//           <SectionHeading
//             centered
//             eyebrow="What SchoolOS brings together"
//             title="A more connected way to run the important parts of your school."
//             description="From the first setup decision to the everyday work that follows, SchoolOS is being built to give your school a consistent digital foundation."
//           />
//           <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//             {features.map((feature, index) => (
//               <article key={feature.title} className="group relative overflow-hidden rounded-2xl border border-[var(--so-border)] bg-[var(--so-surface)] p-5 shadow-[0_8px_28px_rgba(20,40,60,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(20,40,60,0.09)] sm:p-6">
//                 <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-[var(--so-primary-soft)] opacity-0 blur-2xl transition group-hover:opacity-100" />
//                 <div className="relative flex items-center justify-between gap-3">
//                   <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--so-primary-soft)] text-[var(--so-primary)] transition duration-300 group-hover:bg-[var(--so-primary)] group-hover:text-[var(--so-primary-foreground)]">
//                     <Icon name={feature.icon} className="h-5 w-5" />
//                   </span>
//                   <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--so-muted)]">0{index + 1}</span>
//                 </div>
//                 <p className="relative mt-5 text-[9px] font-bold uppercase tracking-[0.13em] text-[var(--so-primary)]">{feature.label}</p>
//                 <h3 className="relative mt-2 text-sm font-bold leading-6 text-[var(--so-text)]">{feature.title}</h3>
//                 <p className="relative mt-2 text-xs leading-6 text-[var(--so-muted)]">{feature.description}</p>
//               </article>
//             ))}
//           </div>
//           <p className="mx-auto mt-7 max-w-3xl text-center text-[10px] leading-5 text-[var(--so-muted)]">The platform is developed in modules. The exact workflows available to your school may depend on the current release and the modules enabled for your workspace.</p>
//         </div>
//       </section>

//       {/* Onboarding walkthrough */}
//       <section id="how-it-works" className="scroll-mt-24 px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
//         <div className="mx-auto max-w-7xl">
//           <SectionHeading
//             centered
//             eyebrow="A guided start for your school"
//             title="From school details to a ready-to-use workspace."
//             description="You do not need to figure everything out at once. The onboarding process takes your school administrator through six clear stages. Select each step to see what happens."
//           />
//           <OnboardingWalkthrough />
//         </div>
//       </section>

//       {/* Academic continuity */}
//       <section className="bg-[var(--so-primary)] px-4 py-20 text-[var(--so-primary-foreground)] sm:px-7 lg:px-10 lg:py-24">
//         <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.92fr_1.08fr] lg:items-center">
//           <div>
//             <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--so-secondary)]">Designed for the whole school year</p>
//             <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Moving to a new term should feel like moving forward—not starting over.</h2>
//             <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
//               Your school year has a rhythm: sessions, terms, classes, teaching activities and learner progress. SchoolOS is structured around those academic periods, helping your team work with a clearer sense of what belongs to the current term and what should remain part of the school’s history.
//             </p>
//           </div>
//           <div className="grid gap-3 sm:grid-cols-2">
//             {[
//               { icon: 'calendar' as const, title: 'A defined academic context', text: 'Know the session and term your school is currently working in.' },
//               { icon: 'shield' as const, title: 'Records with their own period', text: 'Keep academic activity associated with the session and term it belongs to.' },
//               { icon: 'layers' as const, title: 'Structure that carries forward', text: 'Use the school’s configured classes and levels as the academic year progresses.' },
//               { icon: 'reports' as const, title: 'A clearer view of history', text: 'Make previous academic periods easier to identify and review.' },
//             ].map((item) => (
//               <div key={item.title} className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 transition duration-300 hover:bg-white/[0.11]">
//                 <Icon name={item.icon} className="mb-4 h-5 w-5 text-[var(--so-secondary)]" />
//                 <h3 className="text-sm font-bold text-white">{item.title}</h3>
//                 <p className="mt-2 text-xs leading-6 text-white/70">{item.text}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* FAQ */}
//       <section id="faq" className="scroll-mt-24 px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
//         <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.76fr_1.24fr] lg:gap-16">
//           <SectionHeading
//             eyebrow="Questions, answered"
//             title="Know what to expect before you begin."
//             description="Choosing a school management platform is an important decision. Here are answers to some of the questions school owners and administrators may have."
//           />
//           <div className="divide-y divide-[var(--so-border)] border-y border-[var(--so-border)]">
//             {faqs.map((faq, index) => (
//               <details key={faq.question} className="group py-5" open={index === 0}>
//                 <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-[var(--so-text)] marker:hidden sm:text-base">
//                   {faq.question}
//                   <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--so-primary-soft)] text-lg font-normal text-[var(--so-primary)] transition duration-200 group-open:rotate-45">+</span>
//                 </summary>
//                 <p className="max-w-2xl pt-4 pr-10 text-xs leading-7 text-[var(--so-muted)] sm:text-sm">{faq.answer}</p>
//               </details>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Closing CTA */}
//       <section id="get-started" className="px-4 pb-20 sm:px-7 lg:px-10 lg:pb-28">
//         <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] bg-[var(--so-primary-soft)] px-6 py-12 sm:px-12 sm:py-16">
//           <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-[var(--so-primary)]/10" />
//           <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[var(--so-primary)]/10" />
//           <div className="relative mx-auto max-w-3xl text-center">
//             <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--so-primary)]">A better organised school starts here</p>
//             <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-[var(--so-text)] sm:text-4xl">Give your school the clarity its people need to do their best work.</h2>
//             <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[var(--so-muted)] sm:text-base">Start with the way your school is structured. We will guide you through the setup and help you create a connected workspace for your school community.</p>
//             <div className="mt-8 flex flex-col justify-center gap-3 min-[430px]:flex-row">
//               <a href="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--so-primary)] px-6 py-4 text-xs font-bold text-[var(--so-primary-foreground)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--so-primary-hover)] sm:text-sm">Get started with SchoolOS <Icon name="arrow" className="h-4 w-4" /></a>
//               <a href="#features" className="inline-flex items-center justify-center rounded-lg border border-[var(--so-border)] bg-[var(--so-surface)] px-6 py-4 text-xs font-bold text-[var(--so-text)] transition hover:border-[var(--so-primary)] sm:text-sm">Explore the platform</a>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Footer */}
//       <footer className="border-t border-[var(--so-border)] bg-[var(--so-surface)] px-4 py-10 sm:px-7 lg:px-10">
//         <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-center">
//           <a href="#home" className="flex items-center gap-3" aria-label="Back to SchoolOS home">
//             <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--so-primary)] text-[var(--so-primary-foreground)]"><Icon name="school" className="h-5 w-5" /></span>
//             <span>
//               <span className="block font-extrabold tracking-[-0.03em] text-[var(--so-text)]">SchoolOS</span>
//               <span className="block text-[10px] text-[var(--so-muted)]">School operations, organised.</span>
//             </span>
//           </a>
//           <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[var(--so-muted)]">
//             <a href="#platform" className="transition hover:text-[var(--so-primary)]">The platform</a>
//             <a href="#features" className="transition hover:text-[var(--so-primary)]">Features</a>
//             <a href="#how-it-works" className="transition hover:text-[var(--so-primary)]">How setup works</a>
//             <a href="#faq" className="transition hover:text-[var(--so-primary)]">FAQs</a>
//             <a href="/login" className="transition hover:text-[var(--so-primary)]">Sign in</a>
//           </div>
//         </div>
//         <div className="mx-auto mt-8 max-w-7xl border-t border-[var(--so-border)] pt-6 text-[10px] text-[var(--so-muted)]">
//           © {new Date().getFullYear()} SchoolOS. All rights reserved.
//         </div>
//       </footer>
//     </main>
//   );
// }
import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

type IconName =
  | 'school'
  | 'students'
  | 'academic'
  | 'attendance'
  | 'results'
  | 'fees'
  | 'reports'
  | 'roles'
  | 'shield'
  | 'check'
  | 'arrow'
  | 'menu'
  | 'close'
  | 'layers'
  | 'calendar'
  | 'users'
  | 'message'
  | 'building'
  | 'book'
  | 'clipboard'
  | 'chevronLeft'
  | 'chevronRight'
  | 'sparkles'
  | 'settings';

function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  const paths: Record<IconName, ReactNode> = {
    school: <><path d="m3 9 9-5 9 5-9 5-9-5Z" /><path d="M7 11.2V16c3.2 2.2 6.8 2.2 10 0v-4.8M21 9v6" /><path d="M5 14v4" /></>,
    students: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" /><circle cx="9.5" cy="7" r="3.5" /><path d="M17 11a3.5 3.5 0 1 0-1-6.9M21 20v-1.5a4 4 0 0 0-3-3.9" /></>,
    academic: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8M8 10h6" /></>,
    attendance: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4m8-4v4M3 9h18m-13 6 2 2 4-4" /></>,
    results: <><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>,
    fees: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18m-13 6h4" /><circle cx="17" cy="14" r="1" /></>,
    reports: <><path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 12h8M8 16h8" /></>,
    roles: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M17 8h4m-2-2v4m-2 6a4 4 0 0 1 4 4v1" /></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 9h18" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    message: <><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z" /><path d="M8 12h8M8 8.5h5" /></>,
    building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 21v-4h6v4M8 7h2m4 0h2M8 11h2m4 0h2" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M8 7h8M8 11h8" /></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M8 10h8M8 14h8M8 18h5" /></>,
    chevronLeft: <path d="m15 18-6-6 6-6" />,
    chevronRight: <path d="m9 18 6-6-6-6" />,
    sparkles: <><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1 1.9-1.6 2.8-2.2-.3-.2.1-1.2 1.5h-3.2L11 19.6l-.2-.1-2.2.3L7 17l1.1-1.9.1-.2-.4-2.1-1.8-1.3V8.3l1.8-1.2.4-2.2-.1-.1L7 2.9l2.8-1.6 1.9 1.1.2.1 2.1-.4 1.3-1.8h3.2l1.2 1.8 2.2.4.1-.1 1.9-1.1 1.6 2.8-1.1 1.9-.1.2.4 2.1 1.8 1.3v3.2l-1.8 1.2-.4 2.2Z" transform="translate(-2 1) scale(.92)" /></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

const features: Array<{ icon: IconName; title: string; description: string; label: string }> = [
  {
    icon: 'building',
    title: 'A school workspace shaped around you',
    description: 'Set up your school profile, education system and academic model so the platform starts with the way your institution is organised.',
    label: 'School setup',
  },
  {
    icon: 'academic',
    title: 'Academic structure that makes sense',
    description: 'Organise levels, classes, sections, departments and programmes in a structure your administrators and teachers can follow.',
    label: 'Academic organisation',
  },
  {
    icon: 'calendar',
    title: 'Sessions and terms with context',
    description: 'Define the school year and its terms, understand the current academic period and keep each period distinct.',
    label: 'Academic calendar',
  },
  {
    icon: 'students',
    title: 'Student information in one place',
    description: 'Build a more consistent view of learner information and class placement instead of depending on scattered records.',
    label: 'Student records',
  },
  {
    icon: 'roles',
    title: 'The right access for every role',
    description: 'Organise school administrators, teachers, students and parents around the work and information relevant to them.',
    label: 'People and access',
  },
  {
    icon: 'attendance',
    title: 'Clearer day-to-day workflows',
    description: 'Create a more consistent approach to routine academic and administrative work as your school’s modules are enabled.',
    label: 'School operations',
  },
  {
    icon: 'results',
    title: 'A stronger view of progress',
    description: 'Bring assessment, performance and reporting workflows into a more structured view of learner progress.',
    label: 'Academic progress',
  },
  {
    icon: 'shield',
    title: 'A foundation for responsible management',
    description: 'Keep school work organised around defined responsibilities, school-specific workspaces and appropriate access controls.',
    label: 'Governance',
  },
];

const onboardingSteps = [
  {
    number: '01',
    title: 'School profile',
    short: 'Tell us about your school',
    description: 'Start with your school name, school type and education system. This helps SchoolOS present academic options that are relevant to your institution.',
    icon: 'building' as const,
    detail: ['School identity', 'School type', 'Education system'],
  },
  {
    number: '02',
    title: 'Academic structure',
    short: 'Choose the right structure',
    description: 'Select an academic template that fits your school model. The available options are filtered by the school type and education system you selected.',
    icon: 'layers' as const,
    detail: ['Relevant templates', 'Levels and classes', 'Programmes where applicable'],
  },
  {
    number: '03',
    title: 'Review structure',
    short: 'Check before you continue',
    description: 'Review the levels, classes and sections that will form the foundation of your school workspace before confirming them.',
    icon: 'clipboard' as const,
    detail: ['Review levels', 'Review classes', 'Review sections'],
  },
  {
    number: '04',
    title: 'Departments',
    short: 'Organise key departments',
    description: 'Add the departments your school uses so responsibilities and school operations can be organised more clearly.',
    icon: 'users' as const,
    detail: ['Department names', 'Academic organisation', 'School-specific setup'],
  },
  {
    number: '05',
    title: 'Academic session',
    short: 'Set up the school year',
    description: 'Create the academic session and its terms, including the dates and current period your school will work with.',
    icon: 'calendar' as const,
    detail: ['Session name', 'Start and end dates', 'Terms and current term'],
  },
  {
    number: '06',
    title: 'Confirm setup',
    short: 'Review and complete setup',
    description: 'Check the configuration summary and complete the initial setup. Your school workspace is then ready for the next stage of use.',
    icon: 'check' as const,
    detail: ['Final review', 'Confirm configuration', 'Enter your workspace'],
  },
];

const faqs = [
  {
    question: 'Is SchoolOS suitable for my type of school?',
    answer: 'SchoolOS is being designed for early-years, nursery, primary, secondary and combined schools. During setup, you select your school type and education system so the academic options can be matched to your institution.',
  },
  {
    question: 'Can the academic structure match how our school operates?',
    answer: 'The onboarding process lets your school choose a compatible academic template and review its levels, classes, sections and programmes before completing the initial setup.',
  },
  {
    question: 'What happens when we move from First Term to Second Term?',
    answer: 'Changing the current term should change the active academic period, not erase the previous one. SchoolOS is structured around academic sessions and terms so activity can remain associated with the period it belongs to.',
  },
  {
    question: 'Will every staff member have access to every record?',
    answer: 'The platform is designed around role-based access. School administrators should assign access according to each person’s responsibilities and the permissions enabled for their role.',
  },
  {
    question: 'Do we need technical knowledge to set up our school?',
    answer: 'No database or coding knowledge is needed for the guided onboarding process. School administrators are taken through the main setup decisions in clearly defined steps.',
  },
  {
    question: 'Can we use SchoolOS on a phone or tablet?',
    answer: 'The public website and platform experience are designed to adapt to mobile phones, tablets and desktop screens. Some detailed administrative tasks may be easier on a larger screen.',
  },
];

type PreviewKind = 'overview' | 'structure' | 'calendar' | 'community';

const previewSlides: Array<{
  eyebrow: string;
  title: string;
  description: string;
  kind: PreviewKind;
}> = [
  {
    eyebrow: '01 / SCHOOL OVERVIEW',
    title: 'See the school as one connected institution.',
    description: 'Bring the essential parts of your school workspace into one clear view.',
    kind: 'overview',
  },
  {
    eyebrow: '02 / ACADEMIC STRUCTURE',
    title: 'Build a structure that reflects your school.',
    description: 'Set up levels, classes, sections and programmes in a way your team can understand.',
    kind: 'structure',
  },
  {
    eyebrow: '03 / SESSIONS & TERMS',
    title: 'Know where your school is in the academic year.',
    description: 'Keep sessions and terms clearly defined, with a visible current academic period.',
    kind: 'calendar',
  },
  {
    eyebrow: '04 / PEOPLE & PORTALS',
    title: 'Give each part of your school a clear place.',
    description: 'Organise access around the different people who make your school work.',
    kind: 'community',
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}>
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--schoolos-brand-navy)]">{eyebrow}</p>
      <h2 className="text-3xl font-semibold leading-tight tracking-[-0.035em] text-[var(--schoolos-text)] sm:text-4xl lg:text-[2.75rem]">{title}</h2>
      <p className="mt-4 text-base leading-7 text-[var(--schoolos-muted)] sm:text-lg">{description}</p>
    </div>
  );
}

function OverviewMockup() {
  const summary = [
    { label: 'Academic session', value: '2026 / 2027', icon: 'calendar' as const },
    { label: 'Current term', value: 'First Term', icon: 'book' as const },
    { label: 'School structure', value: 'Configured', icon: 'layers' as const },
  ];

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {summary.map((item) => (
          <div key={item.label} className="rounded-xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-3.5 sm:p-4">
            <div className="flex items-center gap-2 text-[var(--schoolos-muted)]">
              <Icon name={item.icon} className="h-4 w-4" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em]">{item.label}</span>
            </div>
            <p className="mt-3 text-sm font-bold text-[var(--schoolos-text)] sm:text-base">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[var(--schoolos-text)]">Your school at a glance</p>
            <span className="text-[10px] text-[var(--schoolos-muted)]">Workspace view</span>
          </div>
          {[
            ['School profile', 'Ready', 'building'],
            ['Classes and sections', 'Organised', 'academic'],
            ['Staff responsibilities', 'Role-based', 'roles'],
          ].map(([label, status, icon]) => (
            <div key={label} className="flex items-center justify-between gap-3 border-t border-[var(--schoolos-border)] py-3 first:border-0 first:pt-0 last:pb-0">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--schoolos-brand-ivory)] text-[var(--schoolos-brand-navy)]">
                  <Icon name={icon as IconName} className="h-4 w-4" />
                </span>
                <span className="truncate text-xs font-medium text-[var(--schoolos-text)]">{label}</span>
              </div>
              <span className="shrink-0 text-[10px] font-semibold text-emerald-700">{status}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-[var(--schoolos-brand-ivory)] p-4">
          <p className="text-xs font-bold text-[var(--schoolos-text)]">Academic year</p>
          <p className="mt-1 text-[10px] text-[var(--schoolos-muted)]">A simple view of the school calendar</p>
          <div className="mt-4 space-y-3">
            {[
              ['First Term', 'Current', true],
              ['Second Term', 'Upcoming', false],
              ['Third Term', 'Upcoming', false],
            ].map(([term, status, active]) => (
              <div key={term as string} className="flex items-center gap-2.5">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${active ? 'bg-[var(--schoolos-brand-navy)] text-[var(--schoolos-brand-on-navy)]' : 'border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] text-[var(--schoolos-muted)]'}`}>
                  {active ? <Icon name="check" className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                </span>
                <span className="min-w-0 flex-1 text-[11px] font-semibold text-[var(--schoolos-text)]">{term}</span>
                <span className="text-[9px] text-[var(--schoolos-muted)]">{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function StructureMockup() {
  const groups = [
    { name: 'Early years', code: 'EY', items: ['Playgroup', 'Nursery 1', 'Nursery 2'] },
    { name: 'Primary', code: 'PR', items: ['Primary 1', 'Primary 2', 'Primary 3'] },
    { name: 'Secondary', code: 'SC', items: ['JSS 1', 'JSS 2', 'JSS 3'] },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {groups.map((group) => (
        <div key={group.name} className="rounded-xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-4">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--schoolos-brand-ivory)] text-[10px] font-extrabold text-[var(--schoolos-brand-navy)]">{group.code}</span>
            <div>
              <p className="text-xs font-bold text-[var(--schoolos-text)]">{group.name}</p>
              <p className="text-[10px] text-[var(--schoolos-muted)]">Academic level</p>
            </div>
          </div>
          <div className="space-y-2">
            {group.items.map((item) => (
              <div key={item} className="flex items-center justify-between rounded-lg bg-[var(--schoolos-surface-muted)] px-3 py-2.5">
                <span className="text-[11px] font-medium text-[var(--schoolos-text)]">{item}</span>
                <Icon name="chevronRight" className="h-3.5 w-3.5 text-[var(--schoolos-muted)]" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CalendarMockup() {
  return (
    <div className="rounded-xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-4 sm:p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[var(--schoolos-text)]">2026 / 2027 academic session</p>
          <p className="mt-1 text-[10px] text-[var(--schoolos-muted)]">Illustrative school calendar</p>
        </div>
        <span className="rounded-full bg-[var(--schoolos-brand-ivory)] px-3 py-1.5 text-[10px] font-semibold text-[var(--schoolos-brand-navy)]">Current session</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { term: 'First Term', date: 'September – December', state: 'Current', active: true },
          { term: 'Second Term', date: 'January – April', state: 'Upcoming', active: false },
          { term: 'Third Term', date: 'April – July', state: 'Upcoming', active: false },
        ].map((item, index) => (
          <div key={item.term} className={`rounded-xl border p-4 ${item.active ? 'border-[var(--schoolos-brand-navy)] bg-[var(--schoolos-brand-ivory)]' : 'border-[var(--schoolos-border)] bg-[var(--schoolos-surface)]'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--schoolos-muted)]">Period {index + 1}</span>
              {item.active && <span className="h-2 w-2 rounded-full bg-[var(--schoolos-brand-navy)]" />}
            </div>
            <p className="mt-4 text-sm font-bold text-[var(--schoolos-text)]">{item.term}</p>
            <p className="mt-1 text-[10px] text-[var(--schoolos-muted)]">{item.date}</p>
            <p className={`mt-4 text-[10px] font-semibold ${item.active ? 'text-[var(--schoolos-brand-navy)]' : 'text-[var(--schoolos-muted)]'}`}>{item.state}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-lg bg-[var(--schoolos-surface-muted)] px-4 py-3 text-[11px] leading-5 text-[var(--schoolos-muted)]">Changing the active term should not mean rebuilding the school structure or losing the context of the previous term.</p>
    </div>
  );
}

function CommunityMockup() {
  const roles = [
    { label: 'School administrator', detail: 'School-wide coordination', icon: 'building' as const, initials: 'SA' },
    { label: 'Teacher', detail: 'Classroom and academic work', icon: 'book' as const, initials: 'TR' },
    { label: 'Student', detail: 'Learner-facing workspace', icon: 'students' as const, initials: 'ST' },
    { label: 'Parent', detail: 'Parent-facing access', icon: 'users' as const, initials: 'PA' },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {roles.map((role) => (
        <div key={role.label} className="flex items-center gap-3 rounded-xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--schoolos-brand-ivory)] text-xs font-extrabold text-[var(--schoolos-brand-navy)]">{role.initials}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-[var(--schoolos-text)]">{role.label}</span>
            <span className="mt-1 block text-[10px] text-[var(--schoolos-muted)]">{role.detail}</span>
          </span>
          <Icon name="shield" className="h-4 w-4 shrink-0 text-[var(--schoolos-brand-navy)]" />
        </div>
      ))}
    </div>
  );
}

function PreviewContent({ kind }: { kind: PreviewKind }) {
  switch (kind) {
    case 'overview':
      return <OverviewMockup />;
    case 'structure':
      return <StructureMockup />;
    case 'calendar':
      return <CalendarMockup />;
    case 'community':
      return <CommunityMockup />;
    default:
      return null;
  }
}

function ProductPreviewCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = previewSlides[activeIndex];
  const previous = () => setActiveIndex((current) => (current - 1 + previewSlides.length) % previewSlides.length);
  const next = () => setActiveIndex((current) => (current + 1) % previewSlides.length);

  return (
    <div className="relative mx-auto w-full max-w-[650px]">
      <div className="absolute -inset-5 rounded-[2rem] bg-[var(--schoolos-brand-gold)]/15 blur-3xl" />
      <div className="relative overflow-hidden rounded-[1.6rem] border border-white/60 bg-[var(--schoolos-surface)] p-3 shadow-[0_28px_90px_rgba(8,24,42,0.2)] sm:rounded-[2rem] sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--schoolos-border)] px-1 pb-4 sm:px-2">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--schoolos-brand-navy)] text-[var(--schoolos-brand-on-navy)]">
              <Icon name="school" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[var(--schoolos-text)]">SchoolOS workspace</p>
              <p className="text-[10px] text-[var(--schoolos-muted)]">A look inside the platform</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-[var(--schoolos-border)] bg-[var(--schoolos-surface-muted)] px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--schoolos-muted)]">Product preview</span>
        </div>

        <div className="px-1 pb-3 pt-5 sm:px-2 sm:pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[9px] font-bold tracking-[0.14em] text-[var(--schoolos-brand-navy)] sm:text-[10px]">{activeSlide.eyebrow}</p>
            <p className="text-[10px] text-[var(--schoolos-muted)]">{String(activeIndex + 1).padStart(2, '0')} <span className="px-1 opacity-50">/</span> {String(previewSlides.length).padStart(2, '0')}</p>
          </div>
          <h2 className="mt-2 max-w-xl text-xl font-semibold leading-tight tracking-[-0.03em] text-[var(--schoolos-text)] sm:text-2xl">{activeSlide.title}</h2>
          <p className="mt-2 max-w-xl text-xs leading-5 text-[var(--schoolos-muted)] sm:text-sm">{activeSlide.description}</p>
        </div>

        <div key={activeSlide.kind} className="animate-[so-fade-in_.28s_ease-out] rounded-2xl bg-[var(--schoolos-surface-muted)] p-3 sm:p-4">
          <PreviewContent kind={activeSlide.kind} />
        </div>

        <div className="flex flex-col gap-3 px-1 pb-1 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-2">
          <div className="flex items-center justify-center gap-2 sm:justify-start" aria-label="Choose product preview slide">
            {previewSlides.map((slide, index) => (
              <button
                key={slide.kind}
                type="button"
                aria-label={`Show preview ${index + 1}: ${slide.eyebrow}`}
                aria-pressed={activeIndex === index}
                onClick={() => setActiveIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--schoolos-brand-navy)] focus-visible:ring-offset-2 ${activeIndex === index ? 'w-7 bg-[var(--schoolos-brand-navy)]' : 'w-2 bg-[var(--schoolos-border)] hover:bg-[var(--schoolos-muted)]'}`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[9px] leading-4 text-[var(--schoolos-muted)]">Illustrative interface · Sample information</p>
            <div className="flex gap-2">
              <button type="button" onClick={previous} aria-label="Previous product preview" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] text-[var(--schoolos-text)] transition hover:border-[var(--schoolos-brand-navy)] hover:text-[var(--schoolos-brand-navy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--schoolos-brand-navy)]">
                <Icon name="chevronLeft" className="h-4 w-4" />
              </button>
              <button type="button" onClick={next} aria-label="Next product preview" className="flex h-9 items-center justify-center gap-2 rounded-full bg-[var(--schoolos-brand-navy)] px-4 text-[11px] font-semibold text-[var(--schoolos-brand-on-navy)] transition hover:bg-[var(--schoolos-brand-navy-deep)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--schoolos-brand-navy)] focus-visible:ring-offset-2">
                Next <Icon name="chevronRight" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OnboardingWalkthrough() {
  const [activeStep, setActiveStep] = useState(0);
  const step = onboardingSteps[activeStep];
  const previous = () => setActiveStep((current) => Math.max(0, current - 1));
  const next = () => setActiveStep((current) => Math.min(onboardingSteps.length - 1, current + 1));

  return (
    <div className="mt-14 grid gap-8 lg:grid-cols-[.88fr_1.12fr] lg:gap-12">
      <div>
        <div className="relative space-y-2">
          <div className="absolute bottom-8 left-[19px] top-8 w-px bg-[var(--schoolos-border)]" />
          {onboardingSteps.map((item, index) => {
            const active = activeStep === index;
            const complete = activeStep > index;
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => setActiveStep(index)}
                aria-current={active ? 'step' : undefined}
                className={`relative flex w-full items-start gap-4 rounded-2xl p-3 text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--schoolos-brand-navy)] ${active ? 'bg-[var(--schoolos-brand-ivory)]' : 'hover:bg-[var(--schoolos-surface-muted)]'}`}
              >
                <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${active ? 'border-[var(--schoolos-brand-navy)] bg-[var(--schoolos-brand-navy)] text-[var(--schoolos-brand-on-navy)] shadow-md' : complete ? 'border-[var(--schoolos-brand-navy)] bg-[var(--schoolos-brand-ivory)] text-[var(--schoolos-brand-navy)]' : 'border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] text-[var(--schoolos-muted)]'}`}>
                  {complete ? <Icon name="check" className="h-4 w-4" /> : item.number}
                </span>
                <span className="min-w-0 flex-1 pb-1 pt-0.5">
                  <span className={`block text-sm font-bold ${active ? 'text-[var(--schoolos-brand-navy)]' : 'text-[var(--schoolos-text)]'}`}>{item.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--schoolos-muted)]">{item.short}</span>
                </span>
                <Icon name="chevronRight" className={`mt-2 h-4 w-4 shrink-0 transition ${active ? 'text-[var(--schoolos-brand-navy)]' : 'text-[var(--schoolos-muted)]'}`} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[1.6rem] border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-6 shadow-[0_18px_55px_rgba(20,40,60,0.07)] sm:p-8">
        <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-[var(--schoolos-brand-ivory)] blur-3xl" />
        <div key={step.number} className="relative animate-[so-fade-in_.28s_ease-out]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--schoolos-brand-ivory)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--schoolos-brand-navy)]">
              <Icon name={step.icon} className="h-3.5 w-3.5" />
              Step {step.number}
            </span>
            <span className="text-[10px] font-medium text-[var(--schoolos-muted)]">{activeStep + 1} of {onboardingSteps.length}</span>
          </div>
          <h3 className="mt-7 text-2xl font-semibold tracking-[-0.03em] text-[var(--schoolos-text)] sm:text-3xl">{step.title}</h3>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--schoolos-muted)]">{step.description}</p>
          <div className="mt-7 rounded-2xl bg-[var(--schoolos-surface-muted)] p-4 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--schoolos-muted)]">What you will work through</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {step.detail.map((detail) => (
                <div key={detail} className="flex items-center gap-2.5 text-xs font-medium text-[var(--schoolos-text)]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--schoolos-brand-ivory)] text-[var(--schoolos-brand-navy)]"><Icon name="check" className="h-3.5 w-3.5" /></span>
                  {detail}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-7 flex items-center justify-between gap-3">
            <button type="button" onClick={previous} disabled={activeStep === 0} className="inline-flex items-center gap-2 rounded-lg border border-[var(--schoolos-border)] px-4 py-2.5 text-xs font-semibold text-[var(--schoolos-text)] transition hover:border-[var(--schoolos-brand-navy)] disabled:cursor-not-allowed disabled:opacity-40">
              <Icon name="chevronLeft" className="h-4 w-4" /> Previous
            </button>
            {activeStep < onboardingSteps.length - 1 ? (
              <button type="button" onClick={next} className="inline-flex items-center gap-2 rounded-lg bg-[var(--schoolos-brand-navy)] px-4 py-2.5 text-xs font-semibold text-[var(--schoolos-brand-on-navy)] transition hover:bg-[var(--schoolos-brand-navy-deep)]">
                Next step <Icon name="chevronRight" className="h-4 w-4" />
              </button>
            ) : (
              <a href="/register" className="inline-flex items-center gap-2 rounded-lg bg-[var(--schoolos-brand-navy)] px-4 py-2.5 text-xs font-semibold text-[var(--schoolos-brand-on-navy)] transition hover:bg-[var(--schoolos-brand-navy-deep)]">
                Set up your school <Icon name="arrow" className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SchoolOSLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.title = 'SchoolOS | A clearer way to manage your school';
    let description = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    description.content = 'SchoolOS helps schools organise academic structures, sessions, terms, student information and staff workflows in one connected workspace.';
  }, []);

  const style = {
    // Public SchoolOS brand tokens. These are intentionally namespaced so
    // tenant ThemeProvider variables cannot recolour the marketing website.
    '--schoolos-brand-navy': '#173653',
    '--schoolos-brand-navy-deep': '#102b45',
    '--schoolos-brand-on-navy': '#ffffff',
    '--schoolos-brand-gold': '#d5ad63',
    '--schoolos-brand-ivory': '#f5f0e7',
    '--schoolos-page': '#f4f3ef',
    '--schoolos-surface': '#ffffff',
    '--schoolos-surface-muted': '#f8f7f4',
    '--schoolos-border': '#e5e8eb',
    '--schoolos-text': '#182b3d',
    '--schoolos-muted': '#718092',
  } as CSSProperties;

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <main style={style} className="min-h-screen overflow-x-hidden bg-[var(--schoolos-page)] font-sans text-[var(--schoolos-text)] antialiased [--schoolos-marketing-brand:var(--schoolos-brand-navy)]">
      <style>{`
        @keyframes so-fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { scroll-behavior: auto !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[var(--schoolos-border)]/80 bg-[var(--schoolos-surface)]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-7 lg:px-10">
          <a href="#home" className="flex min-w-0 items-center gap-3" aria-label="SchoolOS home" onClick={closeMenu}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--schoolos-brand-navy)] text-[var(--schoolos-brand-on-navy)] shadow-sm">
              <Icon name="school" className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-extrabold tracking-[-0.04em] text-[var(--schoolos-text)]">SchoolOS</span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--schoolos-muted)] min-[380px]:block">School operations, organised</span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            <a className="text-xs font-semibold text-[var(--schoolos-muted)] transition hover:text-[var(--schoolos-brand-navy)]" href="#platform">The platform</a>
            <a className="text-xs font-semibold text-[var(--schoolos-muted)] transition hover:text-[var(--schoolos-brand-navy)]" href="#features">What you get</a>
            <a className="text-xs font-semibold text-[var(--schoolos-muted)] transition hover:text-[var(--schoolos-brand-navy)]" href="#how-it-works">How setup works</a>
            <a className="text-xs font-semibold text-[var(--schoolos-muted)] transition hover:text-[var(--schoolos-brand-navy)]" href="#faq">FAQs</a>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a href="/login" className="px-3 py-2 text-xs font-bold text-[var(--schoolos-text)] transition hover:text-[var(--schoolos-brand-navy)]">Sign in</a>
            <a href="/register" className="inline-flex items-center gap-2 rounded-lg bg-[var(--schoolos-brand-navy)] px-4 py-3 text-xs font-bold text-[var(--schoolos-brand-on-navy)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--schoolos-brand-navy-deep)]">
              Get started <Icon name="arrow" className="h-3.5 w-3.5" />
            </a>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--schoolos-border)] text-[var(--schoolos-text)] transition hover:bg-[var(--schoolos-surface-muted)] lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <Icon name={mobileMenuOpen ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
        {mobileMenuOpen && (
          <nav className="border-t border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] px-4 py-4 shadow-lg lg:hidden" aria-label="Mobile navigation">
            <div className="flex flex-col gap-1">
              {[
                ['The platform', '#platform'],
                ['What you get', '#features'],
                ['How setup works', '#how-it-works'],
                ['FAQs', '#faq'],
                ['Sign in', '/login'],
                ['Get started', '/register'],
              ].map(([label, href]) => (
                <a key={label} href={href} onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-[var(--schoolos-text)] transition hover:bg-[var(--schoolos-surface-muted)]">{label}</a>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative isolate overflow-hidden text-[var(--schoolos-brand-on-navy)]"
        style={{ background: 'linear-gradient(118deg, #102b45 0%, #173653 56%, #214765 100%)' }}
      >
        <div className="pointer-events-none absolute -right-36 -top-44 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-16 -top-24 h-[24rem] w-[24rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-52 -left-32 h-[34rem] w-[34rem] rounded-full bg-white/[0.045] blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-7 sm:py-20 lg:grid-cols-[.88fr_1.12fr] lg:gap-10 lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[10px] font-semibold tracking-wide text-white/85 sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-[var(--schoolos-brand-gold)]" />
              A clearer way to manage your school
            </div>
            <h1 className="text-[2.55rem] font-semibold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-[3.65rem]">
              Your school deserves more than <span className="text-[var(--schoolos-brand-gold)]">spreadsheets and scattered systems.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
              SchoolOS brings your school’s academic structure, people and essential workflows into one organised workspace—helping your team spend less time chasing information and more time supporting learners.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row">
              <a href="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--schoolos-brand-gold)] px-5 py-4 text-xs font-extrabold text-[var(--schoolos-brand-navy)] shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:brightness-105 sm:text-sm">
                Set up your school <Icon name="arrow" className="h-4 w-4" />
              </a>
              <a href="#how-it-works" className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-4 text-xs font-bold text-white transition hover:bg-white/10 sm:text-sm">
                See how it works
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-[10px] font-medium text-white/75 sm:text-xs">
              <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-[var(--schoolos-brand-gold)]" /> Guided school onboarding</span>
              <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-[var(--schoolos-brand-gold)]" /> Configurable academic structure</span>
            </div>
          </div>
          <ProductPreviewCarousel />
        </div>
      </section>

      {/* Schools served */}
      <section className="border-b border-[var(--schoolos-border)] bg-[var(--schoolos-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:px-7 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--schoolos-muted)]">A flexible foundation for different school models</p>
            <p className="mt-1 text-sm font-semibold text-[var(--schoolos-text)]">Built around the way your school is structured.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Early years', 'Nursery', 'Primary', 'Secondary', 'Combined schools'].map((item) => (
              <span key={item} className="rounded-full border border-[var(--schoolos-border)] bg-[var(--schoolos-surface-muted)] px-3.5 py-2 text-[10px] font-semibold text-[var(--schoolos-muted)] sm:text-xs">{item}</span>
            ))}
          </div>
        </div>
      </section>

      {/* The problem and promise */}
      <section id="platform" className="scroll-mt-24 px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.86fr_1.14fr] lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="The SchoolOS difference"
              title="Less time managing the system. More time leading the school."
              description="Running a school means coordinating people, records, classes, academic periods and daily decisions. When those things are disconnected, even simple tasks take more time than they should."
            />
            <a href="#features" className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-[var(--schoolos-brand-navy)] transition hover:gap-3">Explore what SchoolOS offers <Icon name="arrow" className="h-4 w-4" /></a>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { number: '01', title: 'Information is easier to find', text: 'Bring important school information into a more organised place, instead of searching through disconnected files.' },
              { number: '02', title: 'Your academic year is clearer', text: 'Work with defined sessions, terms, levels, classes and sections that reflect your school structure.' },
              { number: '03', title: 'People know where to work', text: 'Give administrators, teachers, students and parents clearer digital spaces for their school interactions.' },
              { number: '04', title: 'Leaders get a clearer picture', text: 'Create a stronger foundation for reviewing school activity and making informed operational decisions.' },
            ].map((item) => (
              <article key={item.number} className="group rounded-2xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-5 shadow-[0_8px_30px_rgba(20,40,60,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(20,40,60,0.09)] sm:p-6">
                <p className="text-[10px] font-bold tracking-[0.15em] text-[var(--schoolos-brand-gold)]">{item.number}</p>
                <h3 className="mt-4 text-sm font-bold text-[var(--schoolos-text)] sm:text-base">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-[var(--schoolos-muted)] sm:text-sm">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24 bg-[var(--schoolos-surface-muted)] px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            centered
            eyebrow="What SchoolOS brings together"
            title="A more connected way to run the important parts of your school."
            description="From the first setup decision to the everyday work that follows, SchoolOS is being built to give your school a consistent digital foundation."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((feature, index) => (
              <article key={feature.title} className="group relative overflow-hidden rounded-2xl border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] p-5 shadow-[0_8px_28px_rgba(20,40,60,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(20,40,60,0.09)] sm:p-6">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-[var(--schoolos-brand-ivory)] opacity-0 blur-2xl transition group-hover:opacity-100" />
                <div className="relative flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--schoolos-brand-ivory)] text-[var(--schoolos-brand-navy)] transition duration-300 group-hover:bg-[var(--schoolos-brand-navy)] group-hover:text-[var(--schoolos-brand-on-navy)]">
                    <Icon name={feature.icon} className="h-5 w-5" />
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--schoolos-muted)]">0{index + 1}</span>
                </div>
                <p className="relative mt-5 text-[9px] font-bold uppercase tracking-[0.13em] text-[var(--schoolos-brand-navy)]">{feature.label}</p>
                <h3 className="relative mt-2 text-sm font-bold leading-6 text-[var(--schoolos-text)]">{feature.title}</h3>
                <p className="relative mt-2 text-xs leading-6 text-[var(--schoolos-muted)]">{feature.description}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-7 max-w-3xl text-center text-[10px] leading-5 text-[var(--schoolos-muted)]">The platform is developed in modules. The exact workflows available to your school may depend on the current release and the modules enabled for your workspace.</p>
        </div>
      </section>

      {/* Onboarding walkthrough */}
      <section id="how-it-works" className="scroll-mt-24 px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            centered
            eyebrow="A guided start for your school"
            title="From school details to a ready-to-use workspace."
            description="You do not need to figure everything out at once. The onboarding process takes your school administrator through six clear stages. Select each step to see what happens."
          />
          <OnboardingWalkthrough />
        </div>
      </section>

      {/* Academic continuity */}
      <section
        className="px-4 py-20 text-[var(--schoolos-brand-on-navy)] sm:px-7 lg:px-10 lg:py-24"
        style={{ background: 'linear-gradient(118deg, #102b45 0%, #173653 58%, #214765 100%)' }}
      >
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.92fr_1.08fr] lg:items-center">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--schoolos-brand-gold)]">Designed for the whole school year</p>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Moving to a new term should feel like moving forward—not starting over.</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Your school year has a rhythm: sessions, terms, classes, teaching activities and learner progress. SchoolOS is structured around those academic periods, helping your team work with a clearer sense of what belongs to the current term and what should remain part of the school’s history.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: 'calendar' as const, title: 'A defined academic context', text: 'Know the session and term your school is currently working in.' },
              { icon: 'shield' as const, title: 'Records with their own period', text: 'Keep academic activity associated with the session and term it belongs to.' },
              { icon: 'layers' as const, title: 'Structure that carries forward', text: 'Use the school’s configured classes and levels as the academic year progresses.' },
              { icon: 'reports' as const, title: 'A clearer view of history', text: 'Make previous academic periods easier to identify and review.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 transition duration-300 hover:bg-white/[0.11]">
                <Icon name={item.icon} className="mb-4 h-5 w-5 text-[var(--schoolos-brand-gold)]" />
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/70">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 px-4 py-20 sm:px-7 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.76fr_1.24fr] lg:gap-16">
          <SectionHeading
            eyebrow="Questions, answered"
            title="Know what to expect before you begin."
            description="Choosing a school management platform is an important decision. Here are answers to some of the questions school owners and administrators may have."
          />
          <div className="divide-y divide-[var(--schoolos-border)] border-y border-[var(--schoolos-border)]">
            {faqs.map((faq, index) => (
              <details key={faq.question} className="group py-5" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-[var(--schoolos-text)] marker:hidden sm:text-base">
                  {faq.question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--schoolos-brand-ivory)] text-lg font-normal text-[var(--schoolos-brand-navy)] transition duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pt-4 pr-10 text-xs leading-7 text-[var(--schoolos-muted)] sm:text-sm">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section id="get-started" className="px-4 pb-20 sm:px-7 lg:px-10 lg:pb-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] bg-[var(--schoolos-brand-ivory)] px-6 py-12 sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-[var(--schoolos-brand-navy)]/10" />
          <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[var(--schoolos-brand-navy)]/10" />
          <div className="relative mx-auto max-w-3xl text-center">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--schoolos-brand-navy)]">A better organised school starts here</p>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-[var(--schoolos-text)] sm:text-4xl">Give your school the clarity its people need to do their best work.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[var(--schoolos-muted)] sm:text-base">Start with the way your school is structured. We will guide you through the setup and help you create a connected workspace for your school community.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 min-[430px]:flex-row">
              <a href="/register" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--schoolos-brand-navy)] px-6 py-4 text-xs font-bold text-[var(--schoolos-brand-on-navy)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--schoolos-brand-navy-deep)] sm:text-sm">Get started with SchoolOS <Icon name="arrow" className="h-4 w-4" /></a>
              <a href="#features" className="inline-flex items-center justify-center rounded-lg border border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] px-6 py-4 text-xs font-bold text-[var(--schoolos-text)] transition hover:border-[var(--schoolos-brand-navy)] sm:text-sm">Explore the platform</a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--schoolos-border)] bg-[var(--schoolos-surface)] px-4 py-10 sm:px-7 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <a href="#home" className="flex items-center gap-3" aria-label="Back to SchoolOS home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--schoolos-brand-navy)] text-[var(--schoolos-brand-on-navy)]"><Icon name="school" className="h-5 w-5" /></span>
            <span>
              <span className="block font-extrabold tracking-[-0.03em] text-[var(--schoolos-text)]">SchoolOS</span>
              <span className="block text-[10px] text-[var(--schoolos-muted)]">School operations, organised.</span>
            </span>
          </a>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[var(--schoolos-muted)]">
            <a href="#platform" className="transition hover:text-[var(--schoolos-brand-navy)]">The platform</a>
            <a href="#features" className="transition hover:text-[var(--schoolos-brand-navy)]">Features</a>
            <a href="#how-it-works" className="transition hover:text-[var(--schoolos-brand-navy)]">How setup works</a>
            <a href="#faq" className="transition hover:text-[var(--schoolos-brand-navy)]">FAQs</a>
            <a href="/login" className="transition hover:text-[var(--schoolos-brand-navy)]">Sign in</a>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-[var(--schoolos-border)] pt-6 text-[10px] text-[var(--schoolos-muted)]">
          © {new Date().getFullYear()} SchoolOS. All rights reserved.
        </div>
      </footer>
    </main>
  );
}

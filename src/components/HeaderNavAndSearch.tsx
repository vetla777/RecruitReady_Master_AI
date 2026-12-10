import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Calculator,
  Database,
  FileSearch,
  Home,
  Info,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  PhoneCall,
  Search,
  Settings,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { VMS_SIMULATOR_SCENARIOS, SOURCING_GAME_ROUNDS } from '../data/agencySimData';
import { CAPSTONE_REQUISITIONS } from '../data/capstoneData';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { GLOSSARY_ITEMS, MOCK_CALL_PERSONAS } from '../data/practiceData';
import type { PracticeTool } from './PracticeLabView';
import { BrandLogo } from './BrandLogo';

export type NavTab =
  | 'dashboard'
  | 'curriculum'
  | 'practice'
  | 'virtual_call'
  | 'kb'
  | 'capstone'
  | 'certification'
  | 'cohort'
  | 'about'
  | 'admin';

interface HeaderNavAndSearchProps {
  activeTab: NavTab;
  user: {
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
  } | null;
  firstName: string;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenModule: (moduleId: string) => void;
  onOpenPracticeTool: (tool: PracticeTool, glossaryQuery?: string) => void;
  onAskTutor: (prompt: string) => void;
}

interface SearchHit {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  action: () => void;
}

export function HeaderNavAndSearch({
  activeTab,
  user,
  firstName,
  authReady,
  isSigningIn,
  onSignIn,
  onSignOut,
  onNavigate,
  onOpenModule,
  onOpenPracticeTool,
  onAskTutor,
}: HeaderNavAndSearchProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchFocused(false);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = searchBoxRef.current?.contains(target);
      const inMobile = mobileSearchRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const searchResults = useMemo<SearchHit[]>(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];

    const hits: SearchHit[] = [];

    const runHit = (fn: () => void) => () => {
      fn();
      setSearchFocused(false);
      setSearchQuery('');
    };

    // 1. Direct App Sections
    const quickPages: Array<{ title: string; subtitle: string; keywords: string; go: () => void }> = [
      {
        title: 'Dashboard',
        subtitle: 'Overview, daily targets & skill diagnostics',
        keywords: 'home dashboard overview progress targets',
        go: () => onNavigate('dashboard'),
      },
      {
        title: 'Curriculum (12 Modules)',
        subtitle: 'Beginner-to-job-ready US IT staffing lessons',
        keywords: 'curriculum modules lessons learn',
        go: () => onNavigate('curriculum'),
      },
      {
        title: 'Timed Sourcing Games',
        subtitle: 'Boolean Bug Hunts & Google X-Ray sprints',
        keywords: 'timed sourcing games boolean x-ray xray speed',
        go: () => onOpenPracticeTool('timed_sourcing'),
      },
      {
        title: 'Mock ATS / VMS Desk',
        subtitle: 'Fieldglass, Beeline & Bullhorn submittal margin checks',
        keywords: 'ats vms fieldglass beeline bullhorn submittal margin',
        go: () => onOpenPracticeTool('vms_sim'),
      },
      {
        title: 'Virtual Call Lab',
        subtitle: 'Live voice screening, HM intake & margin negotiation',
        keywords: 'virtual call voice screening hm intake negotiation counter offer',
        go: () => onNavigate('virtual_call'),
      },
      {
        title: '10-Req Capstone Desk',
        subtitle: 'Demo #1 + .NET, Java, DevOps & Data placements',
        keywords: 'capstone demo requisition .net java devops data',
        go: () => onNavigate('capstone'),
      },
      {
        title: 'Job-Ready Certification & Scorecard',
        subtitle: '5 verification gates & printable credential PDF',
        keywords: 'certificate certification scorecard credential pdf',
        go: () => onNavigate('certification'),
      },
      {
        title: 'Trainer Cohort & Client Demo Console',
        subtitle: 'Manage trainee batches, join codes & CSV export',
        keywords: 'trainer cohort batch admin client demo csv',
        go: () => onNavigate('cohort'),
      },
      {
        title: 'Knowledge Base (RAG)',
        subtitle: 'Training manuals, PDF/DOCX/PPTX citations',
        keywords: 'knowledge base rag documents pdf pptx',
        go: () => onNavigate('kb'),
      },
      {
        title: 'AI Settings & Model Config',
        subtitle: 'Gemini model, streaming, PII redaction & rate limits',
        keywords: 'ai settings admin model config gemini',
        go: () => onNavigate('admin'),
      },
    ];

    quickPages.forEach((p, idx) => {
      if (p.title.toLowerCase().includes(q) || p.keywords.includes(q)) {
        hits.push({
          id: `page-${idx}`,
          category: 'Destination',
          title: p.title,
          subtitle: p.subtitle,
          action: runHit(p.go),
        });
      }
    });

    // 2. Curriculum Modules
    CURRICULUM_MODULES.forEach((mod) => {
      const hay = `${mod.title} ${mod.whatItMeans} ${mod.level} ${mod.terminology.map((t) => t.term).join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          id: `mod-${mod.id}`,
          category: 'Curriculum',
          title: `Module ${mod.order}: ${mod.title}`,
          subtitle: `${mod.level} · ${mod.whatItMeans}`,
          action: runHit(() => onOpenModule(mod.id)),
        });
      }
    });

    // 3. Glossary Items
    GLOSSARY_ITEMS.forEach((g) => {
      const hay = `${g.term} ${g.shortMeaning} ${g.category}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          id: `gloss-${g.term}`,
          category: 'Glossary',
          title: g.term,
          subtitle: g.shortMeaning,
          action: runHit(() => onOpenPracticeTool('explorer', g.term)),
        });
      }
    });

    // 4. VMS & Sourcing Scenarios
    VMS_SIMULATOR_SCENARIOS.forEach((sc) => {
      if (`${sc.portalName} ${sc.title} ${sc.reqCode} ${sc.clientName}`.toLowerCase().includes(q)) {
        hits.push({
          id: `vms-${sc.id}`,
          category: 'VMS Simulator',
          title: `${sc.portalName}: ${sc.title}`,
          subtitle: `${sc.reqCode} · Bill $${sc.billRate}/hr · ${sc.allowedTerms.join('/')}`,
          action: runHit(() => onOpenPracticeTool('vms_sim')),
        });
      }
    });

    SOURCING_GAME_ROUNDS.forEach((sr) => {
      if (`${sr.title} ${sr.stack} ${sr.brief}`.toLowerCase().includes(q)) {
        hits.push({
          id: `sg-${sr.id}`,
          category: 'Sourcing Sprint',
          title: sr.title,
          subtitle: `${sr.stack} · ${sr.timeLimitSec}s timed sprint`,
          action: runHit(() => onOpenPracticeTool('timed_sourcing')),
        });
      }
    });

    // 5. Call Personas
    MOCK_CALL_PERSONAS.forEach((cp) => {
      if (`${cp.title} ${cp.workAuthType} ${cp.focusSkills.join(' ')}`.toLowerCase().includes(q)) {
        hits.push({
          id: `call-${cp.id}`,
          category: 'Virtual Call',
          title: cp.title,
          subtitle: `${cp.workAuthType} · ${cp.targetRate}`,
          action: runHit(() => onNavigate('virtual_call')),
        });
      }
    });

    // 6. Capstone Requisitions
    CAPSTONE_REQUISITIONS.forEach((req) => {
      if (`${req.reqCode} ${req.title} ${req.stack} ${req.clientName}`.toLowerCase().includes(q)) {
        hits.push({
          id: `cap-${req.id}`,
          category: 'Capstone Req',
          title: `${req.reqCode}: ${req.title}`,
          subtitle: `${req.stack} · ${req.clientName} · ${req.billRate}`,
          action: runHit(() => onNavigate('capstone')),
        });
      }
    });

    return hits.slice(0, 10);
  }, [searchQuery, onNavigate, onOpenModule, onOpenPracticeTool]);

  const menuSections = [
    {
      heading: 'Training & Practice',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          desc: 'KPIs, daily targets & guidance',
          icon: Home,
          active: activeTab === 'dashboard',
          onSelect: () => onNavigate('dashboard'),
        },
        {
          id: 'curriculum',
          label: 'Curriculum',
          desc: '12 beginner-to-advanced lessons',
          icon: BookOpen,
          active: activeTab === 'curriculum',
          onSelect: () => onNavigate('curriculum'),
        },
        {
          id: 'practice',
          label: 'Practice Lab',
          desc: 'Glossary, Boolean, Visa & Resumes',
          icon: Calculator,
          active: activeTab === 'practice',
          onSelect: () => onNavigate('practice'),
        },
        {
          id: 'timed_sourcing',
          label: 'Timed Sourcing Games',
          desc: 'Boolean bug hunts & X-Ray sprints',
          icon: Timer,
          active: false,
          onSelect: () => onOpenPracticeTool('timed_sourcing'),
        },
        {
          id: 'vms_sim',
          label: 'Mock ATS / VMS Desk',
          desc: 'Fieldglass, Beeline & margin audits',
          icon: FileSearch,
          active: false,
          onSelect: () => onOpenPracticeTool('vms_sim'),
        },
        {
          id: 'virtual_call',
          label: 'Virtual Call Lab',
          desc: 'Candidate, HM intake & negotiation calls',
          icon: PhoneCall,
          active: activeTab === 'virtual_call',
          onSelect: () => onNavigate('virtual_call'),
        },
        {
          id: 'capstone',
          label: '10-Req Capstone Desk',
          desc: 'Demo #1 + .NET, Java, DevOps & Data',
          icon: Briefcase,
          active: activeTab === 'capstone',
          onSelect: () => onNavigate('capstone'),
        },
      ],
    },
    {
      heading: 'Credentials & Resources',
      items: [
        {
          id: 'certification',
          label: 'Job-Ready Certificate',
          desc: 'Score thresholds & PDF scorecard',
          icon: Award,
          active: activeTab === 'certification',
          onSelect: () => onNavigate('certification'),
        },
        {
          id: 'cohort',
          label: 'Trainer Cohort Console',
          desc: 'Batch analytics, Client Demo & CSV',
          icon: Users,
          active: activeTab === 'cohort',
          onSelect: () => onNavigate('cohort'),
        },
        {
          id: 'kb',
          label: 'Knowledge Base (RAG)',
          desc: 'Upload & verify training manuals',
          icon: Database,
          active: activeTab === 'kb',
          onSelect: () => onNavigate('kb'),
        },
      ],
    },
    {
      heading: 'Workspace',
      items: [
        {
          id: 'about',
          label: 'About & LinkedIn',
          desc: 'Rohith Vetla & program overview',
          icon: Info,
          active: activeTab === 'about',
          onSelect: () => onNavigate('about'),
        },
        {
          id: 'admin',
          label: 'AI Settings & Model Config',
          desc: 'Gemini model, RAG & PII settings',
          icon: Settings,
          active: activeTab === 'admin',
          onSelect: () => onNavigate('admin'),
        },
      ],
    },
  ];

  const renderSearchResults = () => {
    if (!searchFocused || !searchQuery.trim()) return null;
    return (
      <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-[400px] overflow-y-auto divide-y divide-slate-100">
        {searchResults.length > 0 ? (
          searchResults.map((hit) => (
            <button
              key={hit.id}
              type="button"
              onClick={hit.action}
              className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900 truncate">{hit.title}</div>
                <div className="text-xs text-slate-500 truncate mt-0.5">{hit.subtitle}</div>
              </div>
              <span className="text-[11px] font-medium text-blue-700 shrink-0 mt-0.5">{hit.category}</span>
            </button>
          ))
        ) : (
          <div className="p-4 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>No direct curriculum or tool matches for &ldquo;{searchQuery}&rdquo;.</span>
            <button
              type="button"
              onClick={() => {
                const prompt = `Explain "${searchQuery}" in US IT recruitment with a beginner-friendly example.`;
                setSearchFocused(false);
                setSearchQuery('');
                onAskTutor(prompt);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask Recruiter Tutor AI</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Menu Trigger + Single-line Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-50 hover:border-slate-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Menu className="w-4 h-4 text-slate-700" />
              <span>Menu</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              <BrandLogo size="sm" />
              <span>RecruitReady</span>
            </button>
          </div>

          {/* Zone 2: Centered Global Search Bar (Desktop & Tablet) */}
          <div ref={searchBoxRef} className="hidden md:block flex-1 max-w-xl mx-auto relative">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search lessons, terms (H-1B, C2C), VMS drills, or capstone reqs..."
                aria-label="Search RecruitReady curriculum, glossary, and tools"
                className="w-full pl-10 pr-14 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="absolute right-3 text-[11px] font-mono text-slate-400 border border-slate-200 bg-white px-1.5 py-0.5 rounded pointer-events-none">
                  /
                </span>
              )}
            </div>
            {renderSearchResults()}
          </div>

          {/* Zone 3: Sign-In / Sign-Out Action */}
          <div className="shrink-0 flex items-center gap-2">
            {user ? (
              <div className="inline-flex items-center gap-2">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={firstName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-blue-700 text-white text-xs font-semibold flex items-center justify-center">
                    {firstName.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:inline text-xs font-medium text-slate-700 max-w-[110px] truncate">
                  {firstName}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={!authReady || isSigningIn}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>{isSigningIn ? 'Signing in...' : 'Sign In'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div ref={mobileSearchRef} className="md:hidden border-t border-slate-200 px-4 py-2 bg-white relative">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search lessons, terms, VMS drills..."
              aria-label="Search RecruitReady"
              className="w-full pl-9 pr-8 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:border-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear mobile search"
                className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {renderSearchResults()}
        </div>
      </header>

      {/* Slide-out Organized Navigation Menu Drawer */}
      {menuOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Primary navigation menu"
            className="relative z-10 w-80 max-w-[85vw] h-full bg-white border-r border-slate-200 shadow-2xl flex flex-col"
          >
            <div className="px-5 h-16 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div className="inline-flex items-center gap-2.5 font-semibold text-slate-900">
                <BrandLogo size="sm" />
                <span>RecruitReady Menu</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {menuSections.map((section) => (
                <div key={section.heading} className="space-y-1.5">
                  <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {section.heading}
                  </div>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            item.onSelect();
                            setMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 rounded-xl flex items-start gap-3 text-left transition-colors ${
                            item.active
                              ? 'bg-blue-50 text-blue-900 border border-blue-200'
                              : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              item.active ? 'text-blue-700' : 'text-slate-500'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-medium leading-tight">{item.label}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5 truncate">{item.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

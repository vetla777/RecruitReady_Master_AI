import { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  GraduationCap,
  Linkedin,
  Mail,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const ABOUT_PROFILE_STORAGE_KEY = 'recruitready_about_profile_v2';
const LEGACY_ABOUT_PROFILE_STORAGE_KEY = 'staffcraft_about_profile_v1';
const LINKEDIN_URL = 'https://www.linkedin.com/in/rohith-vetla-1041432a5/';
const CONTACT_EMAIL = 'rohithsritech@gmail.com';

interface CreatorProfile {
  fullName: string;
  headline: string;
  organization: string;
  location: string;
  bio: string;
  focusAreas: string;
  linkedinUrl: string;
  email: string;
}

const DEFAULT_PROFILE: CreatorProfile = {
  fullName: 'Rohith Vetla',
  headline: 'US IT Recruitment Practitioner & Creator of RecruitReady',
  organization: 'RecruitReady',
  location: 'United States Staffing & Talent Acquisition',
  bio: 'Created RecruitReady to help complete beginners master US IT recruitment from first principles—covering vendor-client chains, W2/1099/C2C tax terms, US visa & I-94 compliance, software stacks, Boolean sourcing, and full-cycle candidate screening before stepping onto a live recruiting desk.',
  focusAreas: 'Full-Cycle US IT Recruiting · W2 / C2C / 1099 · H-1B / OPT / CPT Verification · Boolean Sourcing · Candidate Screening',
  linkedinUrl: LINKEDIN_URL,
  email: CONTACT_EMAIL,
};

function replaceLegacyBrand(val: unknown, fallback: string): string {
  if (typeof val !== 'string' || !val.trim()) return fallback;
  return val
    .replace(/StaffCraft\s+Academy/gi, 'RecruitReady')
    .replace(/\bStaffCraft\b/gi, 'RecruitReady');
}

function loadCreatorProfile(): CreatorProfile {
  try {
    const raw =
      localStorage.getItem(ABOUT_PROFILE_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_ABOUT_PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CreatorProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      headline: replaceLegacyBrand(parsed.headline, DEFAULT_PROFILE.headline),
      organization: replaceLegacyBrand(parsed.organization, DEFAULT_PROFILE.organization),
      bio: replaceLegacyBrand(parsed.bio, DEFAULT_PROFILE.bio),
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

interface AboutViewProps {
  onNavigate: (tab: 'dashboard' | 'curriculum' | 'practice' | 'virtual_call' | 'kb' | 'capstone' | 'about' | 'admin') => void;
  onAskTutor: (prompt: string) => void;
}

export function AboutView({ onNavigate, onAskTutor }: AboutViewProps) {
  const [profile, setProfile] = useState<CreatorProfile>(loadCreatorProfile);
  const [draft, setDraft] = useState<CreatorProfile>(profile);
  const [editing, setEditing] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedAppUrl, setCopiedAppUrl] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const liveAppUrl = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    try {
      localStorage.setItem(ABOUT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage error in restricted environments
    }
  }, [profile]);

  const handleCopyLinkedIn = async () => {
    try {
      await navigator.clipboard.writeText(profile.linkedinUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard blocked in some iframe contexts
    }
  };

  const handleCopyAppUrl = async () => {
    if (!liveAppUrl) return;
    try {
      await navigator.clipboard.writeText(liveAppUrl);
      setCopiedAppUrl(true);
      setTimeout(() => setCopiedAppUrl(false), 1800);
    } catch {
      // Clipboard blocked in some iframe contexts
    }
  };

  const handleSave = () => {
    setProfile({
      ...draft,
      fullName: draft.fullName.trim() || DEFAULT_PROFILE.fullName,
      linkedinUrl: draft.linkedinUrl.trim() || LINKEDIN_URL,
      email: draft.email.trim() || CONTACT_EMAIL,
    });
    setEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setDraft(DEFAULT_PROFILE);
    setEditing(false);
  };

  const initials = profile.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700">Creator Profile &amp; Academy Mission</div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
            About Rohith Vetla &amp; RecruitReady
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Connect directly on LinkedIn, review the mentor background, or customize the profile details displayed to trainees.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {savedNotice && (
            <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1 mr-1">
              <Check className="w-3.5 h-3.5" />
              <span>Saved</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setDraft(profile);
              setEditing((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:border-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{editing ? 'Cancel Editing' : 'Edit Profile Details'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Profile Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        {/* Left: LinkedIn Identity & Direct Links */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:pr-6 lg:border-r border-slate-200">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="w-16 h-16 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xl font-semibold tracking-tight shrink-0"
              >
                {initials || 'RV'}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-semibold text-slate-900 truncate">{profile.fullName}</h2>
                <div className="text-sm text-slate-600 mt-0.5">{profile.organization}</div>
                <div className="text-xs text-slate-500 mt-0.5">{profile.location}</div>
              </div>
            </div>

            <div className="text-sm font-medium text-slate-800 leading-relaxed">
              {profile.headline}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="font-medium text-slate-700">LinkedIn Profile URL</div>
              <div className="font-mono text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 break-all">
                {profile.linkedinUrl}
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-slate-700">Live App URL</span>
                <button
                  type="button"
                  onClick={() => void handleCopyAppUrl()}
                  className="text-[11px] font-medium text-blue-700 hover:underline"
                >
                  {copiedAppUrl ? 'Copied' : 'Copy URL'}
                </button>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <BrandLogo size="sm" className="w-5 h-5 rounded" />
                <span className="truncate">{liveAppUrl}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Linkedin className="w-4 h-4" />
              <span>View LinkedIn Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => void handleCopyLinkedIn()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUrl ? 'Copied URL' : 'Copy Link'}</span>
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>
          </div>
        </div>

        {/* Right: Bio, Specialties, or Inline Editor */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {editing ? (
            <div className="space-y-4">
              <div className="text-sm font-semibold text-slate-900">
                Customize About &amp; LinkedIn Summary (Saved Locally in Browser)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-700">Full Name</span>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-700">Current Role / Company</span>
                  <input
                    type="text"
                    value={draft.organization}
                    onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-700">LinkedIn Headline</span>
                  <input
                    type="text"
                    value={draft.headline}
                    onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-700">Location / Industry Focus</span>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-700">About Summary (Paste from LinkedIn About section)</span>
                <textarea
                  rows={4}
                  value={draft.bio}
                  onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-700">Key Recruiting Skills &amp; Domains (separated by ·)</span>
                <input
                  type="text"
                  value={draft.focusAreas}
                  onChange={(e) => setDraft({ ...draft, focusAreas: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-700">LinkedIn Profile URL</span>
                  <input
                    type="url"
                    value={draft.linkedinUrl}
                    onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-slate-700">Contact Email</span>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Default</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-3.5 py-2 text-xs font-medium border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Details</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Background &amp; Training Philosophy</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">{profile.bio}</p>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <div className="text-xs font-medium text-slate-500 mb-1.5">Core US IT Staffing Focus</div>
                  <div className="text-sm text-slate-800 leading-relaxed">{profile.focusAreas}</div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  Want to paste your full LinkedIn headline, company history, or custom bio? Use{' '}
                  <span className="font-medium text-slate-900">Edit Profile Details</span> above anytime.
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      'Give me a beginner-friendly 7-day study plan for finishing RecruitReady and preparing for my first US IT Recruiter interview.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Tutor for 7-Day Plan</span>
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Academy Pillars (3 Balanced Columns) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-semibold">
            <BookOpen className="w-4 h-4 text-blue-700" />
            <span>12-Module Step-by-Step Track</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every concept is explained using a 14-point beginner template—from vendor chains and W2/1099/C2C to H-1B, OPT, CPT, I-94, Boolean sourcing, and software stacks.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="text-xs font-medium text-blue-700 hover:underline"
          >
            Browse Curriculum →
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-semibold">
            <Briefcase className="w-4 h-4 text-blue-700" />
            <span>9-Tool Hands-On Practice Lab</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Practice JD parsing, Boolean string building, visa verification, resume matching, margin calculation, and live mock candidate screening calls before client submissions.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="text-xs font-medium text-blue-700 hover:underline"
          >
            Open Practice Lab →
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-semibold">
            <GraduationCap className="w-4 h-4 text-blue-700" />
            <span>15-Step .NET Capstone &amp; RAG</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Complete a full Senior .NET Cloud Developer placement lifecycle backed by pre-bundled training manuals and Recruiter Tutor AI with page/slide citations.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('capstone')}
            className="text-xs font-medium text-blue-700 hover:underline"
          >
            Launch Capstone →
          </button>
        </div>
      </section>
    </div>
  );
}

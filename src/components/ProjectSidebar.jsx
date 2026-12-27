import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, LayoutDashboard, MapPin, FileText, DollarSign, Calculator, AlertTriangle, PiggyBank, CheckSquare, BarChart3, ClipboardCheck, FileBarChart, GitPullRequest, ListTodo, Newspaper, RefreshCcw, Users, BarChart2, Calendar, ChevronDown, ChevronRight, FileCheck, Network, Flag, Mail, Grid3x3, ClipboardList, GitBranch, Workflow, Wand2, Sun, BookOpen, Search, KeyRound } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { createPageUrl } from '../utils';

const SIDEBAR_SCROLL_KEY = 'pmo_sidebar_scroll';

// Phase → which tools are relevant
const PHASE_TOOLS = {
  'Discovery':           ['SiteSelection', 'FeasibilityStudy', 'NPVCalculator', 'FinanceModel', 'SiteSelection'],
  'Business Case':       ['SiteSelection', 'FeasibilityStudy', 'NPVCalculator', 'FinanceModel', 'RiskRegister'],
  'Solution Design':     ['FeasibilityStudy', 'FinanceModel', 'NPVCalculator', 'FEEDTracker', 'RiskRegister', 'BudgetDashboard'],
  'Solution Approval':   ['FinanceModel', 'NPVCalculator', 'RiskRegister', 'BudgetDashboard'],
  'Setup & Resourcing':  ['FinanceModel', 'RiskRegister', 'BudgetDashboard', 'ScheduleMonitoring'],
  'Build & Configure':   ['ActionTracker', 'FEEDTracker', 'RiskRegister', 'BudgetDashboard', 'ScheduleMonitoring', 'ScheduleSync', 'ScheduleDashboard', 'WeeklyReports', 'ChangeManagement', 'UserAccess', 'Reports'],
  'Integrate & Migrate': ['ActionTracker', 'RiskRegister', 'BudgetDashboard', 'ScheduleMonitoring', 'ScheduleSync', 'ScheduleDashboard', 'WeeklyReports', 'QAQCDashboard', 'ChangeManagement', 'UserAccess', 'Reports'],
  'Test & Validate':     ['ActionTracker', 'RiskRegister', 'BudgetDashboard', 'ScheduleMonitoring', 'ScheduleSync', 'ScheduleDashboard', 'WeeklyReports', 'QAQCDashboard', 'ChangeManagement', 'TurnoverPackages', 'AuditRegister', 'UserAccess', 'Reports'],
  'Deploy & Hypercare':  ['ScheduleMonitoring', 'ScheduleSync', 'ScheduleDashboard', 'WeeklyReports', 'QAQCDashboard', 'BudgetDashboard', 'RiskRegister', 'ChangeManagement', 'ActionTracker', 'TurnoverPackages', 'AuditRegister', 'UserAccess', 'Reports'],
  'Live Operations':     ['FinanceModel', 'BudgetDashboard', 'WeeklyReports', 'TurnoverPackages', 'LessonsLearned', 'AuditRegister'],
};

const SCHEDULE_PAGES = ['ScheduleMonitoring', 'ScheduleSync', 'ScheduleDashboard'];

const TOOL_CATEGORIES = [
  { label: 'Initiation & Governance', tools: [
    { page: 'ProjectCharter',      label: 'Project Charter',       icon: FileCheck },
    { page: 'StakeholderRegister', label: 'Stakeholder Register',  icon: Users },
    { page: 'Requirements',        label: 'Requirements',          icon: ClipboardList },
    { page: 'WBS',                 label: 'WBS',                   icon: Network },
    { page: 'RaciMatrix',          label: 'RACI Matrix',           icon: Grid3x3 },
    { page: 'CommunicationPlan',   label: 'Communications Plan',   icon: Mail },
    { page: 'RaidLog',             label: 'RAID Log',              icon: Flag },
    { page: 'QualityGates',        label: 'Quality Gates',         icon: GitBranch },
    { page: 'LessonsLearned',      label: 'Lessons Learned',       icon: BookOpen },
    { page: 'AuditRegister',       label: 'Audit & Remediation',   icon: Search },
    { page: 'SwotAnalysis',        label: 'SWOT Analysis',         icon: Sun },
  ]},
  { label: 'Planning & Business Case', tools: [
    { page: 'FeasibilityStudy',   label: 'Discovery Study',      icon: FileText },
    { page: 'SiteSelection',      label: 'Platform Selection',   icon: MapPin },
    { page: 'FEEDTracker',        label: 'Solution Design',      icon: ClipboardCheck },
    { page: 'FinanceModel',       label: 'Business Case Model',  icon: DollarSign },
    { page: 'NPVCalculator',      label: 'NPV Calculator',       icon: Calculator },
  ]},
  { label: 'Execution & Monitoring', tools: [
    { page: 'ActionTracker',      label: 'Action Tracker',       icon: ListTodo },
    { page: 'RiskRegister',       label: 'Risk Register',        icon: AlertTriangle },
    { page: 'BudgetDashboard',    label: 'Budget Tracking',      icon: PiggyBank },
    { page: 'QAQCDashboard',      label: 'Quality Assurance',    icon: CheckSquare },
    { page: 'ChangeManagement',   label: 'Change Management',    icon: GitPullRequest },
    { page: 'ChangeWorkflow',      label: 'Change Workflow',      icon: Workflow },
    { page: 'WorkflowBuilder',     label: 'Workflow Builder',     icon: Workflow },
    { page: 'TurnoverPackages',    label: 'Release Handover',      icon: KeyRound },
  ]},
  { label: 'Reporting', tools: [
    { page: 'WeeklyReports',      label: 'Weekly Reports',       icon: FileBarChart },
    { page: 'Reports',            label: 'Reports',              icon: Newspaper },
  ]},
  { label: 'Administration', tools: [
    { page: 'UserAccess',         label: 'Users & Access',       icon: Users },
  ]},
];

// Flatten for phase-matching compatibility
const ALL_TOOLS = TOOL_CATEGORIES.flatMap(cat => cat.tools).concat([
  { page: 'Schedule', label: 'Schedule', icon: Calendar, group: true,
    children: [
      { page: 'ScheduleMonitoring', label: 'Monitoring',   icon: BarChart3 },
      { page: 'ScheduleSync',       label: 'Sync',         icon: RefreshCcw },
      { page: 'ScheduleDashboard',  label: 'Dashboard',    icon: BarChart2 },
    ]
  },
]);

// Always visible regardless of phase — governance tools are fundamental and available in every phase
const ALWAYS_TOOLS = ['ClientBriefing', 'ProjectCharter', 'StakeholderRegister', 'Requirements', 'WBS', 'RaciMatrix', 'CommunicationPlan', 'RaidLog', 'QualityGates', 'SwotAnalysis', 'ChangeWorkflow', 'WorkflowBuilder', 'LessonsLearned', 'AuditRegister', 'TurnoverPackages'];

export default function ProjectSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('id');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const scrollRef = useRef(null);

  // Restore scroll position on mount so the menu stays where the user left it
  useEffect(() => {
    const saved = sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
    if (saved && scrollRef.current) scrollRef.current.scrollTop = parseInt(saved, 10);
  }, []);

  const persistScroll = () => {
    if (scrollRef.current) sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(scrollRef.current.scrollTop));
  };

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => { const r = await base44.entities.Project.filter({ id: projectId }); return r[0]; },
    enabled: !!projectId,
  });

  const currentPath = location.pathname;
  const isActivePage = (page) => currentPath.includes(page);
  const isHomePage = currentPath.endsWith('/Home') || currentPath === '/';
  const isScheduleActive = SCHEDULE_PAGES.some(p => currentPath.includes(p));

  // Normalize phase matching (trim + case-insensitive fallback)
  const phase = project?.currentPhase?.trim();
  const matchedPhase = Object.keys(PHASE_TOOLS).find(k => k.toLowerCase() === phase?.toLowerCase()) || phase;
  const phaseTools = ALL_TOOLS.filter(t => (PHASE_TOOLS[matchedPhase] || []).includes(t.page));

  if (!projectId || !project) return null;

  return (
    <div
      ref={scrollRef}
      onScroll={persistScroll}
      className="fixed left-0 top-14 bottom-16 w-64 overflow-y-auto hidden lg:block z-40"
      style={{ background: 'rgba(15, 23, 42, 0.98)', borderRight: '1px solid rgba(202, 220, 252, 0.1)' }}
    >
      <div className="p-4">
        {/* Project info header */}
        <div className="mb-4 px-2 py-3 rounded-lg" style={{ background: 'rgba(0,168,150,0.1)', border: '1px solid rgba(0,168,150,0.2)' }}>
          <div className="font-semibold text-sm truncate" style={{ color: '#CADCFC' }}>{project.projectName}</div>
          <div className="text-xs mt-0.5" style={{ color: '#00A896' }}>{project.currentPhase}</div>
        </div>

        <div className="space-y-0.5">
          {/* Dashboard */}
          <button
            onClick={() => navigate(createPageUrl(`Home?id=${projectId}`))}
            className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all"
            style={{
              color: isHomePage ? '#00A896' : '#94A3B8',
              background: isHomePage ? 'rgba(0,168,150,0.1)' : 'transparent',
            }}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Dashboard
          </button>

          {/* AI Governance Wizard */}
          <button
            onClick={() => navigate(createPageUrl(`GovernanceWizard?id=${projectId}`))}
            className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all mb-2"
            style={{
              color: '#a78bfa',
              background: isActivePage('GovernanceWizard') ? 'rgba(167,139,250,0.15)' : 'rgba(124,58,237,0.1)',
              border: '1px solid rgba(167,139,250,0.2)',
            }}
          >
            <Wand2 className="w-4 h-4 shrink-0" />
            AI Governance Wizard
          </button>

          {/* Divider */}
          <div className="my-2 text-xs px-3 uppercase tracking-wider" style={{ color: '#475569' }}>Tools</div>

          {/* All tools */}
          {ALL_TOOLS.map(tool => {
            const alwaysEnabled = ALWAYS_TOOLS.includes(tool.page);
            const Icon = tool.icon;

            // Schedule group
            if (tool.group) {
              const anyChildEnabled = tool.children.some(c =>
                (PHASE_TOOLS[matchedPhase] || []).includes(c.page)
              );
              const open = scheduleOpen || isScheduleActive;
              const Chevron = open ? ChevronDown : ChevronRight;
              return (
                <div key={tool.page}>
                  <button
                    onClick={() => anyChildEnabled && setScheduleOpen(o => !o)}
                    disabled={!anyChildEnabled}
                    title={!anyChildEnabled ? `Available in a later project phase (current: ${project.currentPhase})` : 'Schedule'}
                    aria-label={!anyChildEnabled ? `Schedule — available in a later project phase` : 'Schedule'}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all"
                    style={{
                      color: isScheduleActive ? '#00A896' : anyChildEnabled ? '#94A3B8' : '#64748b',
                      background: isScheduleActive ? 'rgba(0,168,150,0.1)' : 'transparent',
                      cursor: anyChildEnabled ? 'pointer' : 'not-allowed',
                      opacity: anyChildEnabled ? 1 : 0.65,
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1">{tool.label}</span>
                    {anyChildEnabled && <Chevron className="w-3 h-3 shrink-0" />}
                  </button>
                  {(open && anyChildEnabled) && tool.children.map(child => {
                    const ChildIcon = child.icon;
                    const childEnabled = (PHASE_TOOLS[matchedPhase] || []).includes(child.page);
                    const childActive = childEnabled && isActivePage(child.page);
                    return (
                      <button
                        key={child.page}
                        onClick={() => childEnabled && navigate(createPageUrl(`${child.page}?id=${projectId}`))}
                        disabled={!childEnabled}
                        className="w-full text-left pl-8 pr-3 py-1.5 rounded-lg text-sm flex items-center gap-2.5 transition-all"
                        style={{
                          color: childActive ? '#00A896' : childEnabled ? '#94A3B8' : '#334155',
                          background: childActive ? 'rgba(0,168,150,0.08)' : 'transparent',
                          cursor: childEnabled ? 'pointer' : 'default',
                          opacity: childEnabled ? 1 : 0.45,
                        }}
                      >
                        <ChildIcon className="w-3.5 h-3.5 shrink-0" />
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              );
            }

            // Regular tool
            const enabled = phaseTools.some(t => t.page === tool.page) || alwaysEnabled;
            const active = enabled && isActivePage(tool.page);
            return (
              <button
                key={tool.page}
                onClick={() => enabled && navigate(createPageUrl(`${tool.page}?id=${projectId}`))}
                disabled={!enabled}
                title={!enabled ? `Available in a later project phase (current: ${project.currentPhase})` : tool.label}
                aria-label={!enabled ? `${tool.label} — available in a later project phase` : tool.label}
                className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all"
                style={{
                  color: active ? '#00A896' : enabled ? '#94A3B8' : '#64748b',
                  background: active ? 'rgba(0,168,150,0.1)' : 'transparent',
                  cursor: enabled ? 'pointer' : 'not-allowed',
                  opacity: enabled ? 1 : 0.65,
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tool.label}
              </button>
            );
          })}

          {/* Client Briefing — always */}
          <button
            onClick={() => navigate(createPageUrl(`ClientBriefing?id=${projectId}`))}
            className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-all"
            style={{
              color: isActivePage('ClientBriefing') ? '#00A896' : '#94A3B8',
              background: isActivePage('ClientBriefing') ? 'rgba(0,168,150,0.1)' : 'transparent',
            }}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            Client Briefing
          </button>
        </div>
      </div>
    </div>
  );
}
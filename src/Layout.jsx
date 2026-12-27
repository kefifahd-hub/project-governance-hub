import React from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { Home, Wrench, Settings, Menu, ChevronDown, Briefcase, FileBarChart, Users, BrainCircuit, Bot, ShieldCheck } from 'lucide-react';
import { createPageUrl } from './utils';
import ProjectSidebar from './components/ProjectSidebar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileNavMenu from './components/MobileNavMenu';
import { useSession } from '@/lib/SessionContext';
import { getModule } from '@/lib/modules';
import { MobileBottomNav, DesktopOnlyNotice, DESKTOP_ONLY_PAGES, FULL_VIEW_KEY } from './mobile/MobileChrome';

export default function Layout({ children, currentPageName }) {
  const authed = true;
  const { can, isAdmin, domain, scopeFilter } = useSession();

  // Should the current user see a given tool/page in the nav?
  const canSee = (page) => {
    const mod = getModule(page);
    if (mod?.adminOnly) return isAdmin;
    if (mod?.alwaysAllowed) return true;
    return can(page, 'can_view');
  };

  // All hooks must be called unconditionally before any early return
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('id');

  // Persist last project id
  React.useEffect(() => {
    if (projectId) {
      sessionStorage.setItem('pmo_last_project_id', projectId);
    }
  }, [projectId]);

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', domain?.id || 'all'],
    queryFn: () => base44.entities.Project.filter(scopeFilter({ status: 'Active' }), '-created_date'),
    enabled: authed,
  });

  const { data: currentProject } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const result = await base44.entities.Project.filter({ id: projectId });
      return result[0];
    },
    enabled: authed && !!projectId,
  });


  
  const isMobile = useIsMobile();
  const isMobileScreen = currentPageName?.startsWith('Mobile');
  const showSidebar = !['NewProject', 'Settings'].includes(currentPageName) && !isMobileScreen && !!projectId;

  // Phones get the dedicated /m screens. "Full view" (set when the user deliberately opens a
  // desktop tool from the phone menu, or ?full=1) lets them use the desktop pages anyway;
  // returning to a phone screen clears it.
  const [fullView, setFullView] = React.useState(() => {
    try { return sessionStorage.getItem(FULL_VIEW_KEY) === '1'; } catch { return false; }
  });
  React.useEffect(() => {
    const want = searchParams.get('full') === '1' ? true : isMobileScreen ? false : null;
    if (want === null) {
      try { setFullView(sessionStorage.getItem(FULL_VIEW_KEY) === '1'); } catch { /* storage blocked */ }
      return;
    }
    try { want ? sessionStorage.setItem(FULL_VIEW_KEY, '1') : sessionStorage.removeItem(FULL_VIEW_KEY); } catch { /* storage blocked */ }
    setFullView(want);
  }, [searchParams, isMobileScreen, currentPageName]);
  const tools = [
    { name: 'Action Tracker', page: 'ActionTracker' },
    { name: 'Platform Selection', page: 'SiteSelection' },
    { name: 'Discovery Study', page: 'FeasibilityStudy' },
    { name: 'Business Case Model', page: 'FinanceModel' },
    { name: 'Solution Design', page: 'FEEDTracker' },
    { name: 'NPV Calculator', page: 'NPVCalculator' },
    { name: 'Risk Register', page: 'RiskRegister' },
    { name: 'Budget Tracking', page: 'BudgetDashboard' },
    { name: 'Quality Assurance', page: 'QAQCDashboard' },
    { name: 'Schedule Monitoring', page: 'ScheduleMonitoring' },
    { name: 'Weekly Reports', page: 'WeeklyReports' },
    { name: 'Schedule Sync', page: 'ScheduleSync' },
    { name: 'Users & Access', page: 'UserAccess' },
    { name: 'Change Management', page: 'ChangeManagement' },
    { name: 'Reports', page: 'Reports' },
    { name: 'Client Briefing', page: 'ClientBriefing' },
    { name: 'Project Charter', page: 'ProjectCharter' },
    { name: 'Stakeholder Register', page: 'StakeholderRegister' },
    { name: 'WBS', page: 'WBS' },
    { name: 'RAID Log', page: 'RaidLog' },
    { name: 'Communications Plan', page: 'CommunicationPlan' },
    { name: 'RACI Matrix', page: 'RaciMatrix' },
    { name: 'Requirements', page: 'Requirements' },
    { name: 'Quality Gates', page: 'QualityGates' },
    { name: 'SWOT Analysis', page: 'SwotAnalysis' },
    { name: 'Change Workflow', page: 'ChangeWorkflow' },
    { name: 'Workflow Builder', page: 'WorkflowBuilder' },
    { name: 'AI Governance Wizard', page: 'GovernanceWizard' }
  ].filter((t) => canSee(t.page));

  const navItems = [
    { name: 'Home', icon: Home, path: createPageUrl('Home') },
    // On phones the tools live in the dropdown inside the project view, not in the tab bar.
    ...(isMobile ? [] : [{ name: 'Tools', icon: Wrench, path: projectId ? createPageUrl(`ProjectDashboard?id=${projectId}`) : createPageUrl('ProjectDashboard') }]),
    // Brainiac and the admin console are left out of the phone tab bar to keep it uncrowded.
    ...(isMobile ? [] : [{ name: 'Brainiac', icon: BrainCircuit, path: createPageUrl('Brainiac'), glow: true }]),
    { name: 'PMO Agent', icon: Bot, path: createPageUrl('PMOAgent'), glow2: true },
    // Admins get a persistent entry to the admin console (domains, users, roles),
    // so it no longer hides inside the project-scoped Tools dropdown.
    ...(isAdmin && !isMobile ? [{ name: 'Admin', icon: ShieldCheck, path: createPageUrl('UserAccess') }] : []),
    { name: 'Settings', icon: Settings, path: createPageUrl('Settings') }
  ];

  const isActive = (path) => {
    const basePath = path.split('?')[0];
    const currentPath = location.pathname;
    
    if (basePath.includes('ProjectDashboard')) {
      return currentPath.includes('ProjectDashboard') || 
             currentPath.includes('FEEDTracker') || 
             currentPath.includes('NPVCalculator') || 
             currentPath.includes('RiskRegister') || 
             currentPath.includes('BudgetDashboard') || 
             currentPath.includes('WeeklyReports') || 
             currentPath.includes('ClientBriefing');
    }
    
    return currentPath === basePath;
  };

  if (isMobile && !fullView && currentPageName === 'Home') {
    return <Navigate to={projectId ? `/m/project?id=${projectId}` : '/m'} replace />;
  }
  const desktopOnly = isMobile && !fullView && DESKTOP_ONLY_PAGES.includes(currentPageName);
  const openAnyway = () => {
    try { sessionStorage.setItem(FULL_VIEW_KEY, '1'); } catch { /* storage blocked */ }
    setFullView(true);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navigation Bar */}
      <div className="fixed top-0 left-0 right-0 z-50" style={{ background: 'rgba(15, 23, 42, 0.98)', borderBottom: '1px solid rgba(202, 220, 252, 0.1)', paddingTop: 'var(--safe-area-top)', height: 'calc(3.5rem + var(--safe-area-top))' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2 font-bold text-lg" style={{ color: '#CADCFC' }}>
            PMO Platform
            {domain?.name && (
              <span
                className="hidden sm:inline text-xs font-medium px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(0,168,150,0.15)', color: '#5eead4', border: '1px solid rgba(0,168,150,0.25)' }}
              >
                {domain.name}
              </span>
            )}
          </Link>
          
          <div className="flex items-center gap-2">
            {isMobile ? (
              <MobileNavMenu projects={projects} currentProject={currentProject} projectId={projectId} tools={tools} />
            ) : (
              <>
            {/* Projects Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" style={{ color: '#CADCFC' }}>
                  <Briefcase className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">{currentProject?.projectName || 'Projects'}</span>
                  <span className="sm:hidden">Projects</span>
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56" style={{ background: 'rgba(15, 23, 42, 0.98)', borderColor: 'rgba(202, 220, 252, 0.2)' }}>
                {projects.map((project) => (
                  <DropdownMenuItem 
                    key={project.id}
                    onClick={() => window.location.href = createPageUrl(`Home?id=${project.id}`)}
                    style={{ color: projectId === project.id ? '#00A896' : '#CADCFC' }}
                  >
                    <Briefcase className="w-4 h-4 mr-2" />
                    {project.projectName}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator style={{ background: 'rgba(202, 220, 252, 0.1)' }} />
                <DropdownMenuItem 
                  onClick={() => window.location.href = createPageUrl('NewProject')}
                  style={{ color: '#00A896' }}
                >
                  + New Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Tools Dropdown */}
            {projectId && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" style={{ color: '#CADCFC' }}>
                    <Wrench className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Tools</span>
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56" style={{ background: 'rgba(15, 23, 42, 0.98)', borderColor: 'rgba(202, 220, 252, 0.2)' }}>
                  {tools.map((tool) => (
                    <DropdownMenuItem 
                      key={tool.page}
                      onClick={() => window.location.href = createPageUrl(`${tool.page}?id=${projectId}`)}
                      style={{ color: '#CADCFC' }}
                    >
                      {tool.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
              </>
            )}

            {/* Admin console — quick link, admins only */}
            {isAdmin && (
              <Link to={createPageUrl('UserAccess')} title="Admin console">
                <Button variant="ghost" size="sm" style={{ color: '#5eead4' }}>
                  <ShieldCheck className="w-4 h-4" />
                  <span className="hidden sm:inline ml-1.5">Admin</span>
                </Button>
              </Link>
            )}

            {/* Settings Link */}
            <Link to={createPageUrl('Settings')}>
              <Button variant="ghost" size="sm" style={{ color: '#CADCFC' }}>
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {showSidebar && <ProjectSidebar />}
      
      <div className="flex-1 pb-20 pt-14">
        <div className={showSidebar ? 'lg:ml-64' : ''}>
          {desktopOnly ? <DesktopOnlyNotice pageLabel={getModule(currentPageName)?.label || currentPageName} onContinue={openAnyway} /> : children}
        </div>
      </div>
      
      {/* Bottom Navigation */}
      {isMobile ? <MobileBottomNav /> : (
      <div className="fixed bottom-0 right-0 left-0 z-50" style={{ background: 'rgba(15, 23, 42, 0.98)', borderTop: '1px solid rgba(202, 220, 252, 0.1)', paddingBottom: 'var(--safe-area-bottom)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-around py-2 sm:py-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  aria-label={item.name}
                  className="flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-6 py-1 sm:py-2 rounded-lg transition-all"
                  style={{
                    color: item.glow ? (active ? '#a78bfa' : '#7c3aed') : item.glow2 ? (active ? '#34d399' : '#059669') : (active ? '#00A896' : '#94A3B8'),
                    background: active ? (item.glow ? 'rgba(167,139,250,0.1)' : item.glow2 ? 'rgba(52,211,153,0.1)' : 'rgba(0, 168, 150, 0.1)') : 'transparent'
                  }}
                >
                  <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${item.glow ? 'drop-shadow-[0_0_6px_#a78bfa]' : item.glow2 ? 'drop-shadow-[0_0_6px_#34d399]' : ''}`} />
                  <span className="text-[10px] sm:text-xs font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
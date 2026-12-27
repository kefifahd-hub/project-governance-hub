import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import GovernanceWizard from './pages/GovernanceWizard';
import WorkflowBuilder from './pages/WorkflowBuilder';
import SwotAnalysis from './pages/SwotAnalysis';
import LessonsLearned from './pages/LessonsLearned';
import TurnoverPackages from './pages/TurnoverPackages';
import AuditRegister from './pages/AuditRegister';
import UserManual from './pages/UserManual';
import MobilePortfolio from './mobile/MobilePortfolio';
import MobileProject from './mobile/MobileProject';
import MobileActions from './mobile/MobileActions';
import MobileSiteReport from './mobile/MobileSiteReport';
import MobileQuality from './mobile/MobileQuality';
import MobileReview from './mobile/MobileReview';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { SessionProvider } from '@/lib/SessionContext';
import LoginTracker from '@/components/LoginTracker';
import RequirePermission from '@/components/RequirePermission';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const pageVariants = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -12 },
};

const PageTransition = ({ children, k }) => (
  <motion.div
    key={k}
    initial="initial"
    animate="animate"
    exit="exit"
    variants={pageVariants}
    transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
    style={{ minHeight: '100%' }}
  >
    {children}
  </motion.div>
);

const DarkModeDetector = () => {
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (isDark) => {
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply(mql.matches);
    const handler = (e) => apply(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  return null;
};

// Phone screens: [path, page key for Layout, page whose permission gates it, component].
const MOBILE_ROUTES = [
  ['/m', 'MobilePortfolio', 'Home', MobilePortfolio],
  ['/m/project', 'MobileProject', 'ProjectDashboard', MobileProject],
  ['/m/actions', 'MobileActions', 'ActionTracker', MobileActions],
  ['/m/site-report', 'MobileSiteReport', 'Reports', MobileSiteReport],
  ['/m/quality', 'MobileQuality', 'QAQCDashboard', MobileQuality],
  ['/m/review', 'MobileReview', 'Home', MobileReview],
];

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <LayoutWrapper currentPageName={mainPageKey}>
            <PageTransition k="main">
              <RequirePermission page={mainPageKey}>
                <MainPage />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route
            key={path}
            path={`/${path}`}
            element={
              <LayoutWrapper currentPageName={path}>
                <PageTransition k={path}>
                  <RequirePermission page={path}>
                    <Page />
                  </RequirePermission>
                </PageTransition>
              </LayoutWrapper>
            }
          />
        ))}
        <Route path="/GovernanceWizard" element={
          <LayoutWrapper currentPageName="GovernanceWizard">
            <PageTransition k="GovernanceWizard">
              <RequirePermission page="GovernanceWizard">
                <GovernanceWizard />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        <Route path="/WorkflowBuilder" element={
          <LayoutWrapper currentPageName="WorkflowBuilder">
            <PageTransition k="WorkflowBuilder">
              <RequirePermission page="WorkflowBuilder">
                <WorkflowBuilder />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        <Route path="/SwotAnalysis" element={
          <LayoutWrapper currentPageName="SwotAnalysis">
            <PageTransition k="SwotAnalysis">
              <RequirePermission page="SwotAnalysis">
                <SwotAnalysis />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        <Route path="/UserManual" element={
          <LayoutWrapper currentPageName="UserManual">
            <PageTransition k="UserManual">
              <RequirePermission page="UserManual">
                <UserManual />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        <Route path="/LessonsLearned" element={
          <LayoutWrapper currentPageName="LessonsLearned">
            <PageTransition k="LessonsLearned">
              <RequirePermission page="LessonsLearned">
                <LessonsLearned />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        <Route path="/TurnoverPackages" element={
          <LayoutWrapper currentPageName="TurnoverPackages">
            <PageTransition k="TurnoverPackages">
              <RequirePermission page="TurnoverPackages">
                <TurnoverPackages />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        <Route path="/AuditRegister" element={
          <LayoutWrapper currentPageName="AuditRegister">
            <PageTransition k="AuditRegister">
              <RequirePermission page="AuditRegister">
                <AuditRegister />
              </RequirePermission>
            </PageTransition>
          </LayoutWrapper>
        } />
        {MOBILE_ROUTES.map(([path, name, gate, Screen]) => (
          <Route key={path} path={path} element={
            <LayoutWrapper currentPageName={name}>
              <PageTransition k={name}>
                <RequirePermission page={gate}>
                  <Screen />
                </RequirePermission>
              </PageTransition>
            </LayoutWrapper>
          } />
        ))}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <SessionProvider>
      <LoginTracker />
      <AnimatedRoutes />
    </SessionProvider>
  );
};


function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <DarkModeDetector />
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { RequireAuth } from '@/components/common/RequireAuth';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import Home from '@/pages/Home';
import Dashboard from '@/pages/Dashboard';
import DiseaseDetection from '@/pages/DiseaseDetection';
import AnalysisHistory from '@/pages/AnalysisHistory';
import HistoryDetail from '@/pages/HistoryDetail';
import About from '@/pages/About';
import Assistant from '@/pages/Assistant';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import ResetPassword from '@/pages/ResetPassword';
import Settings from '@/pages/Settings';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return null;
}

function Protected({ children }: { children: React.ReactNode }) {
  return <RequireAuth>{children}</RequireAuth>;
}

function AppShell() {
  const { direction } = useLanguage();
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isAuth = ['/login', '/signup', '/reset-password'].includes(pathname);
  return (
    <div dir={direction} className="flex min-h-screen flex-col bg-soft-canvas">
      <ScrollToTop />
      {!isAuth && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/detect" element={<Protected><DiseaseDetection /></Protected>} />
          <Route path="/assistant" element={<Protected><Assistant /></Protected>} />
          <Route path="/history" element={<Protected><AnalysisHistory /></Protected>} />
          <Route path="/history/:id" element={<Protected><HistoryDetail /></Protected>} />
          <Route path="/settings" element={<Protected><Settings /></Protected>} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isHome && !isAuth && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter><AppShell /></BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

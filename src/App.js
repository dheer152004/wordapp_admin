import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, Navigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  FolderOpen,
  Languages as LanguagesIcon,
  ListChecks,
  ListTree,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  Scale,
  Sparkles,
  Tags,
  Users as UsersIcon,
  LayoutDashboard,
} from 'lucide-react';
import Login from './components/Login';
import Categories from './components/Categories';
import AdminCategories from './components/AdminCategories';
import Genre from './components/Genre';
import Words from './components/Words';
import WordDrafts from './components/WordDrafts';
import Quiz from './components/Quiz';
import BulkImport from './components/BulkImport';
import ProfileTest from './components/ProfileTest';
import Dashboard from './components/Dashboard';
import Users from './components/Users';
import Reports from './components/Reports';
import LegalDocuments from './components/LegalDocuments';
import Languages from './components/Languages';
import GrammarCategory from './components/GrammarCategory';
import GrammarValues from './components/GrammarValues';
import WordOfTheDay from './components/WordOfTheDay';
import AppVersions from './components/AppVersions';
import UserSessions from './components/UserSessions';
import UserRequestCategories from './components/UserRequestCategories';
import Badges from './components/Badges';
import GlobalSearch from './components/GlobalSearch';
import { invalidateCategoryCache } from './services/categoryService';
import { invalidateWordCache } from './services/wordCacheService';
import { getAdminProfile, getAccessToken, logout, restoreSession } from './services/authService';
import './App.css';

function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    restoreSession().then((profile) => {
      if (!active) return;
      setToken(profile ? getAccessToken() : null);
      setUser(profile || getAdminProfile());
      setIsRestoring(false);
    });
    return () => { active = false; };
  }, []);

  const handleLogin = (profile) => {
    setToken(getAccessToken());
    setUser(profile);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      window.alert('The local session was cleared, but the server could not confirm logout.');
    } finally {
      setToken(null);
      setUser(null);
    }
  };

  const handleRefresh = () => {
    invalidateCategoryCache();
    invalidateWordCache();
    window.location.reload();
  };

  return (
    <BrowserRouter>
      <div className="app">
        {token && (
          <aside className="sidebar">
            <Link to="/dashboard" className="brand-lockup">
              <span className="brand-mark">W</span>
              <span><strong>WordGame</strong><small>Admin workspace</small></span>
            </Link>
            <div className="sidebar-section-label">Workspace</div>
            <nav className="sidebar-nav">
              <NavLink to="/dashboard" end><LayoutDashboard aria-hidden="true" /><span>Dashboard</span></NavLink>
              <NavLink to="/words"><BookOpen aria-hidden="true" /><span>Words</span></NavLink>
              <NavLink to="/word-drafts"><FileText aria-hidden="true" /><span>Drafts</span></NavLink>
              <NavLink to="/" end><FolderOpen aria-hidden="true" /><span>Categories</span></NavLink>
              {/* <NavLink to="/admin/categories"><FolderOpen aria-hidden="true" /><span>Manage categories</span></NavLink> */}
              <NavLink to="/genres"><Tags aria-hidden="true" /><span>Genres</span></NavLink>
              <NavLink to="/languages"><LanguagesIcon aria-hidden="true" /><span>Languages</span></NavLink>
              <NavLink to="/grammar-categories"><ListTree aria-hidden="true" /><span>Grammar categories</span></NavLink>
              <NavLink to="/grammar-values"><ListChecks aria-hidden="true" /><span>Grammar values</span></NavLink>
              <NavLink to="/quiz"><ClipboardCheck aria-hidden="true" /><span>Quiz management</span></NavLink>
              <NavLink to="/word-of-the-day"><Sparkles aria-hidden="true" /><span>Word of the day</span></NavLink>
              <NavLink to="/badges"><Award aria-hidden="true" /><span>Badges</span></NavLink>
              <NavLink to="/app-versions"><RefreshCw aria-hidden="true" /><span>App versions</span></NavLink>
              <NavLink to="/user-sessions"><Monitor aria-hidden="true" /><span>User sessions</span></NavLink>
              <NavLink to="/user-request-categories"><Mail aria-hidden="true" /><span>User requests</span></NavLink>
              {/* <NavLink to="/bulk-import"><FileText aria-hidden="true" /><span>Bulk import</span></NavLink> */}
              <NavLink to="/users"><UsersIcon aria-hidden="true" /><span>Users</span></NavLink>
              <NavLink to="/reports"><BarChart3 aria-hidden="true" /><span>Reports</span></NavLink>
              <NavLink to="/legal-documents"><Scale aria-hidden="true" /><span>Legal documents</span></NavLink>
            </nav>
            <div className="sidebar-footer">
              <div className="sidebar-help">Need help?<small>Check the documentation or contact support.</small></div>
              <button onClick={handleLogout} className="sidebar-logout"><LogOut aria-hidden="true" /><span>Log out</span></button>
            </div>
          </aside>
        )}
        <div className={token ? 'app-main' : 'app-main app-main-auth'}>
          {token && (
            <header className="topbar">
              <GlobalSearch />
              <div className="topbar-actions">
                <button
                  type="button"
                  className="topbar-refresh"
                  onClick={handleRefresh}
                  aria-label="Refresh saved API data and images"
                  title="Clear saved API data and reload"
                >
                  <span aria-hidden="true">↻</span>
                  Refresh
                </button>
                <div className="topbar-user"><span className="notification">♧</span><span className="user-avatar">{(user?.displayName || user?.username || 'A').slice(0, 1).toUpperCase()}</span><span>{user?.displayName || user?.username || 'Admin'}<small>Admin</small></span>⌄</div>
              </div>
            </header>
          )}
          <main className="container">
          {isRestoring ? <div role="status">Restoring admin session...</div> : (
          <Routes>
            <Route path="/login" element={token ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
            <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/" element={token ? <Categories /> : <Navigate to="/login" />} />
            <Route path="/users" element={token ? <Users /> : <Navigate to="/login" />} />
            <Route path="/reports" element={token ? <Reports /> : <Navigate to="/login" />} />
            <Route path="/genres" element={token ? <Genre /> : <Navigate to="/login" />} />
            <Route path="/languages" element={token ? <Languages /> : <Navigate to="/login" />} />
            <Route path="/grammar-categories" element={token ? <GrammarCategory /> : <Navigate to="/login" />} />
            <Route path="/grammar-values" element={token ? <GrammarValues /> : <Navigate to="/login" />} />
            <Route path="/admin/categories" element={token ? <AdminCategories /> : <Navigate to="/login" />} />
            <Route path="/legal-documents" element={token ? <LegalDocuments /> : <Navigate to="/login" />} />
            <Route path="/words" element={token ? <Words /> : <Navigate to="/login" />} />
            <Route path="/word-drafts" element={token ? <WordDrafts /> : <Navigate to="/login" />} />
            <Route path="/quiz" element={token ? <Quiz /> : <Navigate to="/login" />} />
            <Route path="/word-of-the-day" element={token ? <WordOfTheDay /> : <Navigate to="/login" />} />
            <Route path="/badges" element={token ? <Badges /> : <Navigate to="/login" />} />
            <Route path="/app-versions" element={token ? <AppVersions /> : <Navigate to="/login" />} />
            <Route path="/user-sessions" element={token ? <UserSessions /> : <Navigate to="/login" />} />
            <Route path="/user-request-categories" element={token ? <UserRequestCategories /> : <Navigate to="/login" />} />
            <Route path="/bulk-import" element={token ? <BulkImport /> : <Navigate to="/login" />} />
            <Route path="/profile-test" element={token ? <ProfileTest /> : <Navigate to="/login" />} />
            <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
          </Routes>
          )}
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
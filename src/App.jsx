import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PlayerProvider } from './context/PlayerContext';
import { LibraryProvider } from './context/LibraryContext';
import { ContextMenuProvider } from './context/ContextMenuContext';
import { PWAProvider } from './context/PWAContext';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';

// Eagerly loaded primary routes
import { Home } from './pages/Home/Home';
import { Search } from './pages/Search/Search';

// Lazy-loaded secondary routes (code-split to keep initial bundle small)
const Explore = lazy(() => import('./pages/Explore/Explore').then(m => ({ default: m.Explore })));
const Library = lazy(() => import('./pages/Library/Library').then(m => ({ default: m.Library })));
const Favorites = lazy(() => import('./pages/Favorites/Favorites').then(m => ({ default: m.Favorites })));
const PlaylistDetail = lazy(() => import('./pages/PlaylistDetail/PlaylistDetail').then(m => ({ default: m.PlaylistDetail })));
const AlbumDetail = lazy(() => import('./pages/AlbumDetail/AlbumDetail').then(m => ({ default: m.AlbumDetail })));
const ArtistDetail = lazy(() => import('./pages/ArtistDetail/ArtistDetail').then(m => ({ default: m.ArtistDetail })));
const Followed = lazy(() => import('./pages/Followed/Followed').then(m => ({ default: m.Followed })));
const History = lazy(() => import('./pages/History/History').then(m => ({ default: m.History })));
const Profile = lazy(() => import('./pages/Profile/Profile').then(m => ({ default: m.Profile })));
const Settings = lazy(() => import('./pages/Settings/Settings').then(m => ({ default: m.Settings })));
const GAnalyticsLayout = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.GAnalyticsLayout })));
const Dashboard = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.Dashboard })));
const LiveNow = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.LiveNow })));
const RegisteredUsers = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.RegisteredUsers })));
const TopSearches = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.TopSearches })));
const TopSongs = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.TopSongs })));
const AdminLogs = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.AdminLogs })));
const Daily = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.Daily })));
const ListeningHours = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.ListeningHours })));
const UserActivity = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.UserActivity })));
const Streaming = lazy(() => import('./pages/GAnalytics').then(m => ({ default: m.Streaming })));
const SeoAdmin = lazy(() => import('./pages/SeoAdmin/SeoAdmin').then(m => ({ default: m.SeoAdmin })));
const ConfirmDelete = lazy(() => import('./pages/ConfirmDelete/ConfirmDelete').then(m => ({ default: m.ConfirmDelete })));
const Login = lazy(() => import('./pages/Login/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register/Register').then(m => ({ default: m.Register })));
const ResetPassword = lazy(() => import('./pages/ResetPassword/ResetPassword').then(m => ({ default: m.ResetPassword })));
const PrivacyPolicy = lazy(() => import('./pages/Legal').then(m => ({ default: m.PrivacyPolicy })));
const TermsOfService = lazy(() => import('./pages/Legal').then(m => ({ default: m.TermsOfService })));
const DmcaDisclaimer = lazy(() => import('./pages/Legal').then(m => ({ default: m.DmcaDisclaimer })));
const Disclaimer = lazy(() => import('./pages/Legal').then(m => ({ default: m.Disclaimer })));
const CookiePolicy = lazy(() => import('./pages/Legal').then(m => ({ default: m.CookiePolicy })));
const AboutUs = lazy(() => import('./pages/Legal').then(m => ({ default: m.AboutUs })));
const ContactUs = lazy(() => import('./pages/Legal').then(m => ({ default: m.ContactUs })));
const HowItWorks = lazy(() => import('./pages/Legal').then(m => ({ default: m.HowItWorks })));
const Features = lazy(() => import('./pages/Legal').then(m => ({ default: m.Features })));
const Faq = lazy(() => import('./pages/Legal').then(m => ({ default: m.Faq })));
const Blog = lazy(() => import('./pages/Blog').then(m => ({ default: m.Blog })));
const BlogPost = lazy(() => import('./pages/Blog').then(m => ({ default: m.BlogPost })));
import { ScrollToTop } from './components/Common/ScrollToTop';
import { SharedSongHandler } from './components/Common/SharedSongHandler';
import { SeoManager } from './components/Common/SeoManager';
import { ErrorBoundary } from './components/Common/ErrorBoundary';

export default function App() {
  // Suppress native browser context menu app-wide (custom GlobalContextMenu
  // handles right-click on cards/player). Editable fields keep native paste/copy.
  useEffect(() => {
    const suppressNativeMenu = (e) => {
      const t = e.target;
      const isEditable =
        t instanceof HTMLElement &&
        (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (!isEditable) e.preventDefault();
    };
    document.addEventListener('contextmenu', suppressNativeMenu, true);
    return () => document.removeEventListener('contextmenu', suppressNativeMenu, true);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <SeoManager />
        <ContextMenuProvider>
          <AuthProvider>
            <LibraryProvider>
              <PlayerProvider>
                <SharedSongHandler />
                <PWAProvider>
                <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
                <Routes>
                  {/* Main Application with Sidebar, Header, and Player */}
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/watch" element={<Home />} />
                    <Route path="/song/:id" element={<Home />} />
                    <Route path="/track/:id" element={<Home />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/library" element={<Library />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/favorites" element={<Favorites />} />
                    <Route path="/playlist/:id" element={<PlaylistDetail />} />
                    <Route path="/album/:id" element={<AlbumDetail />} />
                    <Route path="/artist/:id" element={<ArtistDetail />} />
                    <Route path="/followed" element={<Followed />} />
                    <Route path="/history" element={<History />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                    {/* GAnalytics (Admin only, hidden from navigation) */}
                    <Route path="/ganalytics" element={<GAnalyticsLayout />}>
                      <Route index element={<Dashboard />} />
                      <Route path="live" element={<LiveNow />} />
                      <Route path="users" element={<RegisteredUsers />} />
                      <Route path="daily" element={<Daily />} />
                      <Route path="hours" element={<ListeningHours />} />
                      <Route path="activity" element={<UserActivity />} />
                      <Route path="streaming" element={<Streaming />} />
                      <Route path="searches" element={<TopSearches />} />
                      <Route path="songs" element={<TopSongs />} />
                      <Route path="logs" element={<AdminLogs />} />
                    </Route>
                    <Route path="/confirm-delete" element={<ConfirmDelete />} />

                    {/* Legal, AdSense & Policy Routes */}
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
                    <Route path="/terms" element={<TermsOfService />} />
                    <Route path="/terms-of-service" element={<Navigate to="/terms" replace />} />
                    <Route path="/dmca" element={<DmcaDisclaimer />} />
                    <Route path="/copyright" element={<Navigate to="/dmca" replace />} />
                    <Route path="/disclaimer" element={<Disclaimer />} />
                    <Route path="/cookie-policy" element={<CookiePolicy />} />
                    <Route path="/cookies" element={<Navigate to="/cookie-policy" replace />} />
                    <Route path="/cookie" element={<Navigate to="/cookie-policy" replace />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:slug" element={<BlogPost />} />
                    <Route path="/about" element={<AboutUs />} />
                    <Route path="/about-us" element={<Navigate to="/about" replace />} />
                    <Route path="/how-it-works" element={<HowItWorks />} />
                    <Route path="/features" element={<Features />} />
                    <Route path="/faq" element={<Faq />} />
                    <Route path="/help" element={<Navigate to="/faq" replace />} />
                    <Route path="/contact" element={<ContactUs />} />
                  </Route>

                  {/* Standalone SEO Manager Portal (Admin only) */}
                  <Route path="/seo" element={<SeoAdmin />} />

                  {/* Auth Pages */}
                  <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                  </Route>

                  {/* Fallback to Home */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                </Suspense>
              </PWAProvider>
            </PlayerProvider>
          </LibraryProvider>
        </AuthProvider>
      </ContextMenuProvider>
    </BrowserRouter>
  </ErrorBoundary>
);
}

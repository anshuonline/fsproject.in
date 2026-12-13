import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { applySeo } from '../../services/seo';
import { fetchPublicSeoOverrides, fetchPublicSeoConfig } from '../../services/analyticsService';

// Inject the Google Search Console verification meta tag
function injectGscTag(content) {
  if (!content || document.head.querySelector('meta[name="google-site-verification"]')) return;
  try {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = content;
    document.head.appendChild(meta);
  } catch (e) {}
}

// Inject the GA4 gtag.js script with the admin's measurement id
function injectGtag(measurementId) {
  if (!measurementId || window.__fsGtagInjected) return;
  window.__fsGtagInjected = true;
  try {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() { window.dataLayer.push(arguments); };
    }
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { anonymize_ip: true });
  } catch (e) {}
}

// Route-based SEO map: the brand "freesong.in" always trails the title.
// Private/user & admin pages are noindexed; public pages stay indexable.
const SEO_ROUTES = [
  {
    match: /^\/$/,
    path: '/',
    editable: true,
    title: 'Free Song - Free Music Streaming ads free | Free Music Online Without Ads',
    description: 'Listen to online songs free on FreeSong.in — #1 ads free song streaming platform. Stream millions of Hindi, Bollywood, Punjabi & global songs in HD audio with live synced lyrics. Top artists Arijit Singh, Diljit Dosanjh, Shreya Ghoshal & hit tracks like Kesariya, Apna Bana Le with zero ads.'
  },
  {
    match: /^\/(watch|song|track)\//,
    path: '/watch • /song/:id • /track/:id',
    editable: false,
    title: 'Play Free Songs Online - Ads Free Music Player | FreeSong.in',
    description: 'Play online songs free in studio HD audio with live synced lyrics. 100% ads free song streaming on FreeSong.in — no subscription, zero fees, pure AMOLED experience.'
  },
  {
    match: /^\/explore/,
    path: '/explore',
    editable: true,
    title: 'Explore Online Songs - Free Music & Trending Hits | FreeSong.in',
    description: 'Explore online songs and trending chartbusters free. Stream latest Bollywood, Punjabi, Tamil, Telugu, Lo-Fi hits and new releases with zero ads on FreeSong.in.'
  },
  {
    match: /^\/search/,
    path: '/search',
    editable: true,
    title: 'Search Online Songs - Listen Free Songs & Music Finder | FreeSong.in',
    description: 'Search and listen to online songs free. Discover millions of Hindi, Bollywood & Punjabi tracks by Arijit Singh, Diljit Dosanjh, Sidhu Moose Wala and more with zero ads on FreeSong.in.'
  },
  {
    match: /^\/playlist\//,
    path: '/playlist/:id',
    editable: false,
    title: 'Playlist - Free Music Streaming | FreeSong.in',
    noindex: true
  },
  {
    match: /^\/album\//,
    path: '/album/:id',
    editable: false,
    title: 'Album Songs - Listen Album Free Online | FreeSong.in',
    description: 'Listen to album songs online free on FreeSong.in. Stream full album tracklist with real-time synced lyrics and zero ads in high quality audio.'
  },
  {
    match: /^\/artist\//,
    path: '/artist/:id',
    editable: false,
    title: 'Artist Songs - Listen Free Songs Online | FreeSong.in',
    description: 'Listen to artist songs online free on FreeSong.in. Stream top tracks, albums, singles and discography ads free in HD audio with synced lyrics.'
  },
  {
    match: /^\/library/,
    path: '/library',
    editable: true,
    title: 'My Music Library - Playlists & Liked Songs | freesong.in',
    noindex: true
  },
  {
    match: /^\/favorites/,
    path: '/favorites',
    editable: true,
    title: 'Liked Songs - Your Favorite Free Music | freesong.in',
    noindex: true
  },
  {
    match: /^\/followed/,
    path: '/followed',
    editable: true,
    title: 'Followed Artists | freesong.in',
    noindex: true
  },
  {
    match: /^\/history/,
    path: '/history',
    editable: true,
    title: 'Listening History - Recently Played Songs | freesong.in',
    noindex: true
  },
  {
    match: /^\/profile/,
    path: '/profile',
    editable: true,
    title: 'My Profile | freesong.in',
    noindex: true
  },
  {
    match: /^\/settings/,
    path: '/settings',
    editable: true,
    title: 'Settings - Ads Free Music Player | freesong.in',
    noindex: true
  },
  {
    match: /^\/ganalytics/,
    path: '/ganalytics',
    editable: false,
    title: 'Admin Analytics | freesong.in',
    noindex: true
  },
  {
    match: /^\/seo/,
    path: '/seo',
    editable: false,
    title: 'SEO Manager Portal | freesong.in',
    noindex: true
  },
  {
    match: /^\/confirm-delete/,
    path: '/confirm-delete',
    editable: false,
    title: 'Confirm Account Deletion | freesong.in',
    noindex: true
  },
  {
    match: /^\/login/,
    path: '/login',
    editable: true,
    title: 'Login - Free Music Streaming Account | freesong.in',
    description: 'Log in to your FreeSong.in account to sync playlists, liked songs and listening history across devices. 100% ads free music streaming.',
    noindex: true
  },
  {
    match: /^\/register/,
    path: '/register',
    editable: true,
    title: 'Create Free Account - Ads Free Music | freesong.in',
    description: 'Create a free FreeSong.in account to sync playlists, liked songs and listening history across devices. 100% ads free music streaming, no subscription.',
    noindex: true
  },
  {
    match: /^\/reset-password/,
    path: '/reset-password',
    editable: false,
    title: 'Reset Password | freesong.in',
    noindex: true
  },
  {
    match: /^\/privacy/,
    path: '/privacy',
    editable: true,
    title: 'Privacy Policy | freesong.in',
    description: 'Read the FreeSong.in privacy policy - how we handle your data, account details, listening history and location personalization on our ads free music streaming platform.'
  },
  {
    match: /^\/terms/,
    path: '/terms',
    editable: true,
    title: 'Terms of Service | freesong.in',
    description: 'FreeSong.in terms of service - usage guidelines for our free music streaming platform with ads free songs, playlists and synced lyrics.'
  },
  {
    match: /^\/dmca/,
    path: '/dmca',
    editable: true,
    title: 'DMCA & Copyright Policy | freesong.in',
    description: 'FreeSong.in DMCA policy. We host no media files - all music plays via official YouTube embedded players. Submit copyright notices and takedown requests here.'
  },
  {
    match: /^\/disclaimer/,
    path: '/disclaimer',
    editable: true,
    title: 'Disclaimer | freesong.in',
    description: 'FreeSong.in service disclaimer - how our music discovery platform works, third-party embedded playback disclosure, external links, and content accuracy statement.'
  },
  {
    match: /^\/cookie-policy/,
    path: '/cookie-policy',
    editable: true,
    title: 'Cookie & Local Storage Policy | freesong.in',
    description: 'FreeSong.in cookie policy - every cookie and browser storage category we use, third-party ad cookies, and simple controls to manage your privacy choices.'
  },
  {
    match: /^\/about/,
    path: '/about',
    editable: true,
    title: 'About FreeSong - Ads Free Streaming Platform | freesong.in',
    description: 'Learn about FreeSong.in - a free, ads free music streaming platform with millions of songs, real-time synced lyrics, true AMOLED dark mode and zero subscriptions.'
  },
  {
    match: /^\/contact/,
    path: '/contact',
    editable: true,
    title: 'Contact Us | freesong.in',
    description: 'Contact the FreeSong.in team for support, feedback, partnerships or copyright queries regarding our ads free music streaming platform.'
  },
  {
    match: /^\/blog/,
    path: '/blog',
    editable: true,
    title: 'Music Discovery Guides & Blog | freesong.in',
    description: 'Original FreeSong guides for discovering music, building playlists, exploring genres and planning better listening sessions. 30 practical listening guides.'
  }
];

// Watches the active route and applies on-page SEO in one central place.
// Admin-managed overrides (SEO Manager page) win over the static route map.
export function SeoManager() {
  const location = useLocation();
  const overridesRef = useRef(new Map());
  const gaIdRef = useRef(null);
  const [seoVersion, setSeoVersion] = useState(0);

  // Site-wide SEO overrides managed from the admin SEO Manager page
  useEffect(() => {
    let cancelled = false;
    fetchPublicSeoOverrides().then((overrides) => {
      if (cancelled || !overrides || !overrides.length) return;
      overridesRef.current = new Map(overrides.map(o => [o.pagePath, o]));
      setSeoVersion(v => v + 1);
    });
    return () => { cancelled = true; };
  }, []);

  // Tracking & verification config: inject GSC meta tag + GA4 script
  useEffect(() => {
    let cancelled = false;
    fetchPublicSeoConfig().then((config) => {
      if (cancelled || !config) return;
      if (config.gscVerification) injectGscTag(config.gscVerification);
      if (config.gaMeasurementId) {
        gaIdRef.current = config.gaMeasurementId;
        injectGtag(config.gaMeasurementId);
      }
    });
    return () => { cancelled = true; };
  }, []);

  // SPA page_view tracking on every route change
  useEffect(() => {
    if (window.gtag && gaIdRef.current) {
      window.gtag('event', 'page_view', {
        page_path: location.pathname,
        page_title: document.title
      });
    }
  }, [location.pathname]);

  useEffect(() => {
    const pathname = location.pathname;
    const override = overridesRef.current.get(pathname);
    const route = SEO_ROUTES.find(r => r.match.test(pathname));

    if (override) {
      applySeo({
        title: override.title || route?.title,
        description: override.description || route?.description,
        keywords: override.keywords || route?.keywords,
        noindex: override.noindex === true,
        path: pathname
      });
      return;
    }

    if (route) {
      applySeo({ ...route, path: pathname });
    }
  }, [location.pathname, seoVersion]);

  return null;
}

export { SEO_ROUTES };
export default SeoManager;

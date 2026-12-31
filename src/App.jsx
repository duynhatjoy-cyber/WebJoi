import { useEffect, useState } from 'react';
import Header from './components/Header';
import NavDrawer from './components/NavDrawer';
import HeroBanner from './components/HeroBanner';
import ExperiencesSection from './components/ExperiencesSection';
import DestinationsSection from './components/DestinationsSection';
import CorporateSection from './components/CorporateSection';
import NetworkStatsSection from './components/NetworkStatsSection';
import GallerySection from './components/GallerySection';
import BlogSection from './components/BlogSection';
import BookingEnginePage from './components/BookingEnginePage';
import AboutPage from './components/AboutPage';
import ResultsModal from './components/ResultsModal';
import AuthModal from './components/AuthModal';
import JoiHospitalityPage from './components/JoiHospitalityPage';
import BrandDetailPage from './components/BrandDetailPage';
import StaysListingPage from './components/StaysListingPage';
import PropertyDetailPage from './components/PropertyDetailPage';
import Footer from './components/Footer';
import Reveal from './components/Reveal';
import { COLLECTIONS, DESTINATION_LISTINGS } from './data/joiData';
import { loadSearchState, saveSearchState } from './utils/searchState';

const CURRENT_USER_KEY = 'joi_current_user';
const USERS_KEY = 'joi_loyalty_users';

const formatISO = (date) => date.toISOString().split('T')[0];

const BRAND_PATHS = {
  '/joi-boutique': 'boutique',
  '/joi-hotel': 'hotel',
  '/by-joi': 'home',
  '/joi-home': 'home',
  '/joi-partner': 'partner'
};

function getDefaultBookingDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const checkout = new Date(today);
  checkout.setDate(today.getDate() + 3);
  return { checkin: formatISO(tomorrow), checkout: formatISO(checkout) };
}

function parseLocationState() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash ? window.location.hash.slice(1) : '';

  if (path === '/ve-chung-toi' || path === '/about') {
    return { page: 'about', brandId: 'boutique', booking: null, sectionId: hash };
  }
  if (path === '/joi-hospitality' || path === '/brands') {
    return { page: 'hospitality', brandId: 'boutique', booking: null, sectionId: hash };
  }
  if (path === '/stays') {
    return { page: 'stays', brandId: 'boutique', propertySlug: '', booking: null, sectionId: hash };
  }
  if (path.startsWith('/stays/')) {
    const slug = path.slice('/stays/'.length);
    return { page: 'property-detail', brandId: 'boutique', propertySlug: slug, booking: null, sectionId: hash };
  }
  if (BRAND_PATHS[path]) {
    return { page: 'brand-detail', brandId: BRAND_PATHS[path], propertySlug: '', booking: null, sectionId: hash };
  }
  if (path === '/dat-phong' || path === '/booking') {
    const qs = new URLSearchParams(window.location.search);
    const saved = loadSearchState();
    const defaults = getDefaultBookingDates();
    const agesParam = qs.get('ages');
    const parsedAges = agesParam
      ? agesParam.split(',').map((n) => Number(n) || 0)
      : saved.childAges || [];
    const adults = Number(qs.get('adults')) || saved.adults || 2;
    const children = qs.has('children') ? Number(qs.get('children')) || 0 : saved.children || 0;
    return {
      page: 'home',
      brandId: 'boutique',
      propertySlug: '',
      sectionId: '',
      booking: {
        destination: qs.get('destination') || saved.destination || 'all',
        checkin: qs.get('checkin') || saved.checkin || defaults.checkin,
        checkout: qs.get('checkout') || saved.checkout || defaults.checkout,
        totalGuests: Number(qs.get('guests')) || adults + children,
        adults,
        children,
        childAges: parsedAges,
        rooms: Number(qs.get('rooms')) || saved.rooms || 1,
        promoCode: (qs.get('promo') || saved.promoCode || '').toUpperCase(),
        category: qs.get('category') || 'all'
      }
    };
  }
  return { page: 'home', brandId: 'boutique', booking: null, sectionId: hash };
}

function buildPageUrl(page, sectionId, brandId, propertySlug) {
  if (page === 'about') return '/ve-chung-toi';
  if (page === 'hospitality') return '/joi-hospitality';
  if (page === 'stays') return '/stays';
  if (page === 'property-detail') return `/stays/${propertySlug || 'joi-boutique-bai-truoc'}`;
  if (page === 'brand-detail') return brandId === 'home' ? '/by-joi' : `/joi-${brandId || 'boutique'}`;
  return sectionId ? `/#${sectionId}` : '/';
}

export default function App() {
  const [initialRoute] = useState(() => parseLocationState());
  const [lang, setLang] = useState('vi');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [bookingSearch, setBookingSearch] = useState(initialRoute.booking);
  const [activePage, setActivePage] = useState(initialRoute.page);
  const [brandDetailId, setBrandDetailId] = useState(initialRoute.brandId);
  const [propertySlug, setPropertySlug] = useState(initialRoute.propertySlug || 'joi-boutique-bai-truoc');
  const [authModal, setAuthModal] = useState({ open: false, tab: 'login' });
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null');
    } catch {
      return null;
    }
  });

  const handleLoginSuccess = (loggedUser) => {
    setUser(loggedUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(loggedUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const handleAddNights = (addedNights) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      nightsStayed: (user.nightsStayed || 0) + addedNights
    };
    setUser(updatedUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    try {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const nextUsers = users.map((u) =>
        u.email === updatedUser.email ? updatedUser : u
      );
      localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'vi' ? 'vi' : 'en';
  }, [lang]);

  // Lenis-style smooth wheel scrolling (lerp: 0.08, smoothWheel: true)
  useEffect(() => {
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let rafId = null;

    const lerp = (a, b, t) => a + (b - a) * t;

    const tick = () => {
      currentY = lerp(currentY, targetY, 0.08);
      if (Math.abs(targetY - currentY) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        rafId = null;
        return;
      }
      window.scrollTo({ top: currentY, behavior: 'instant' });
      rafId = requestAnimationFrame(tick);
    };

    const onWheel = (e) => {
      if (e.ctrlKey || drawerOpen || modalData) return;
      const verticalModal = e.target.closest('.modal-list, .drawer-body, .calendar-popover, .backdrop, .modal, .dropdown, .roomDetailInfo, .gridGallery');
      if (verticalModal) return;

      // Only let .cards-track handle horizontal wheel gestures, never block vertical page scroll
      if (e.target.closest('.cards-track') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }

      // Let native precision trackpads scroll natively if delta is tiny & continuous
      if (e.deltaMode === 0 && Math.abs(e.deltaY) < 18) return;

      e.preventDefault();
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      targetY = Math.max(0, Math.min(maxScroll, targetY + e.deltaY));
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onAnchorClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      e.preventDefault();
      const targetEl = document.getElementById(id);
      if (!targetEl) {
        navigateToPage('home', id);
        return;
      }
      if (window.location.pathname === '/' || window.location.pathname === '') {
        window.history.pushState(null, '', `/#${id}`);
      }
      const scrollMargin = parseFloat(getComputedStyle(targetEl).scrollMarginTop) || 0;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - scrollMargin;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (rafId === null) {
        currentY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(maxScroll, top));
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onScrollSync = () => {
      if (rafId === null) {
        targetY = window.scrollY;
        currentY = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScrollSync, { passive: true });
    document.addEventListener('click', onAnchorClick);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScrollSync);
      document.removeEventListener('click', onAnchorClick);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [drawerOpen, modalData]);

  useEffect(() => {
    if (initialRoute.sectionId) {
      setTimeout(() => {
        const el = document.getElementById(initialRoute.sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }

    const handlePopState = () => {
      const next = parseLocationState();
      setActivePage(next.page);
      setBrandDetailId(next.brandId);
      if (next.propertySlug) setPropertySlug(next.propertySlug);
      setBookingSearch(next.booking);
      if (next.sectionId) {
        setTimeout(() => {
          const el = document.getElementById(next.sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [initialRoute.sectionId]);

  const BELLHOP_BE_URL = 'https://book.bellhop.biz/joi-hotel-central-1';

  const openBookingEngine = (params = {}) => {
    saveSearchState({
      destination: params.destination || 'all',
      checkin: params.checkin,
      checkout: params.checkout,
      adults: params.adults || params.totalGuests || 2,
      children: params.children || 0,
      childAges: params.childAges || [],
      rooms: params.rooms || 1,
      promoCode: params.promoCode || ''
    });
    const qs = new URLSearchParams();
    if (params.destination) qs.set('destination', params.destination);
    if (params.checkin) qs.set('checkin', params.checkin);
    if (params.checkout) qs.set('checkout', params.checkout);
    if (params.totalGuests) qs.set('guests', String(params.totalGuests));
    if (params.adults) qs.set('adults', String(params.adults));
    if (params.children) qs.set('children', String(params.children));
    if (params.childAges?.length) qs.set('ages', params.childAges.join(','));
    if (params.rooms) qs.set('rooms', String(params.rooms));
    if (params.promoCode) qs.set('promo', params.promoCode);
    if (params.category) qs.set('category', params.category);
    const query = qs.toString();
    const targetBaseUrl = params.bookingUrl || BELLHOP_BE_URL;
    window.location.assign(query ? `${targetBaseUrl}?${query}` : targetBaseUrl);
  };

  const navigateToPage = (page, sectionId, param = brandDetailId) => {
    if (page === 'brand-detail' && param) {
      setBrandDetailId(param);
    }
    if (page === 'property-detail' && param) {
      setPropertySlug(param);
    }
    setActivePage(page);
    setBookingSearch(null);
    const nextUrl = buildPageUrl(page, sectionId, param, param);
    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearch = (searchParams) => {
    openBookingEngine({
      ...searchParams,
      category: 'all'
    });
  };

  const handleOpenCollection = (collectionId) => {
    const nextUrl = collectionId ? `/stays?brand=${encodeURIComponent(collectionId)}` : '/stays';
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
    setActivePage('stays');
    setBookingSearch(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookProperty = (item) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const checkout = new Date(today);
    checkout.setDate(today.getDate() + 3);

    openBookingEngine({
      destination: item.area || 'all',
      checkin: formatISO(tomorrow),
      checkout: formatISO(checkout),
      totalGuests: 2,
      rooms: 1,
      category: item.category || 'all',
      bookingUrl: item.bookingUrl
    });
  };

  return (
    <>
      {bookingSearch ? (
        <BookingEnginePage
          lang={lang}
          initialSearch={bookingSearch}
          user={user}
          onAddNights={handleAddNights}
          onBackHome={() => {
            navigateToPage('home');
          }}
        />
      ) : (
        <>
          <Header
            lang={lang}
            onChangeLang={setLang}
            onOpenDrawer={() => setDrawerOpen(true)}
            activePage={activePage}
            onNavigate={navigateToPage}
            user={user}
            onOpenAuth={(tab = 'login') => setAuthModal({ open: true, tab })}
            onLogout={handleLogout}
          />

          <NavDrawer
            open={drawerOpen}
            lang={lang}
            onChangeLang={setLang}
            onClose={() => setDrawerOpen(false)}
            onOpenCollection={handleOpenCollection}
            onNavigate={navigateToPage}
            user={user}
            onOpenAuth={(tab = 'login') => setAuthModal({ open: true, tab })}
            onLogout={handleLogout}
          />

          {activePage === 'about' ? (
            <AboutPage
              lang={lang}
              onGoHome={() => navigateToPage('home')}
              onOpenBooking={() => {
                const today = new Date();
                const tomorrow = new Date(today);
                tomorrow.setDate(today.getDate() + 1);
                const checkout = new Date(today);
                checkout.setDate(today.getDate() + 3);
                openBookingEngine({
                  destination: 'all',
                  checkin: formatISO(tomorrow),
                  checkout: formatISO(checkout),
                  totalGuests: 2,
                  rooms: 1,
                  category: 'all'
                });
              }}
            />
          ) : activePage === 'hospitality' ? (
            <JoiHospitalityPage
              lang={lang}
              onExploreBrand={(brandId) => {
                navigateToPage('brand-detail', null, brandId);
              }}
              onOpenCollection={handleOpenCollection}
              onOpenBooking={(categoryId = 'all') => {
                const today = new Date();
                const tomorrow = new Date(today);
                tomorrow.setDate(today.getDate() + 1);
                const checkout = new Date(today);
                checkout.setDate(today.getDate() + 3);
                openBookingEngine({
                  destination: 'all',
                  checkin: formatISO(tomorrow),
                  checkout: formatISO(checkout),
                  totalGuests: 2,
                  rooms: 1,
                  category: categoryId
                });
              }}
            />
          ) : activePage === 'brand-detail' ? (
            <BrandDetailPage
              brandId={brandDetailId}
              lang={lang}
              onBackToBrands={() => navigateToPage('hospitality')}
              onSelectBrand={(brandId) => {
                navigateToPage('brand-detail', null, brandId);
              }}
              onOpenProperty={(slug) => navigateToPage('property-detail', null, slug)}
              onOpenBooking={(categoryId = 'all', area = 'all') => {
                const today = new Date();
                const tomorrow = new Date(today);
                tomorrow.setDate(today.getDate() + 1);
                const checkout = new Date(today);
                checkout.setDate(today.getDate() + 3);
                openBookingEngine({
                  destination: area,
                  checkin: formatISO(tomorrow),
                  checkout: formatISO(checkout),
                  totalGuests: 2,
                  rooms: 1,
                  category: categoryId
                });
              }}
            />
          ) : activePage === 'stays' ? (
            <StaysListingPage
              lang={lang}
              onOpenProperty={(slug) => navigateToPage('property-detail', null, slug)}
              onBookProperty={handleBookProperty}
            />
          ) : activePage === 'property-detail' ? (
            <PropertyDetailPage
              propertySlug={propertySlug}
              lang={lang}
              onBackToStays={() => navigateToPage('stays')}
              onBookRoom={(params) => openBookingEngine(params)}
            />
          ) : (
            <main>
              <HeroBanner lang={lang} onSearch={handleSearch} />
              <Reveal><ExperiencesSection lang={lang} onOpenCollection={handleOpenCollection} /></Reveal>
              <Reveal>
                <DestinationsSection
                  lang={lang}
                  onBookProperty={handleBookProperty}
                  onOpenStays={() => navigateToPage('stays')}
                  onOpenProperty={(slug) => navigateToPage('property-detail', null, slug)}
                />
              </Reveal>
              <Reveal><CorporateSection lang={lang} /></Reveal>
              <Reveal><NetworkStatsSection lang={lang} /></Reveal>
              <Reveal><GallerySection lang={lang} /></Reveal>
              <Reveal><BlogSection lang={lang} /></Reveal>
            </main>
          )}

          <Footer lang={lang} />

          <ResultsModal
            modalData={modalData}
            lang={lang}
            onClose={() => setModalData(null)}
          />

          <AuthModal
            open={authModal.open}
            initialTab={authModal.tab}
            lang={lang}
            onClose={() => setAuthModal((p) => ({ ...p, open: false }))}
            onLoginSuccess={handleLoginSuccess}
          />
        </>
      )}
    </>
  );
}

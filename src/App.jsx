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
import Footer from './components/Footer';
import Reveal from './components/Reveal';
import { COLLECTIONS, DESTINATION_LISTINGS } from './data/joiData';

const formatISO = (date) => date.toISOString().split('T')[0];

export default function App() {
  const [lang, setLang] = useState('vi');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [bookingSearch, setBookingSearch] = useState(null);
  const [activePage, setActivePage] = useState('home');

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
      const targetEl = document.getElementById(id);
      if (!targetEl) return;
      e.preventDefault();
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

  const openBookingEngine = (params) => {
    setBookingSearch(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPage = (page, sectionId) => {
    setActivePage(page);
    setBookingSearch(null);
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

  const handleSearch = ({ destination, checkin, checkout, totalGuests, rooms }) => {
    openBookingEngine({
      destination,
      checkin,
      checkout,
      totalGuests,
      rooms,
      category: 'all'
    });
  };

  const handleOpenCollection = (collectionId) => {
    const col = COLLECTIONS.find((c) => c.id === collectionId);
    const items = DESTINATION_LISTINGS.filter((p) => p.category === collectionId);
    setModalData({
      items,
      nights: 1,
      rooms: 1,
      summary: col ? col.desc[lang] : '',
      title: col ? col.title : 'Joi Hospitality'
    });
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
      category: item.category || 'all'
    });
  };

  return (
    <>
      {bookingSearch ? (
        <BookingEnginePage
          lang={lang}
          initialSearch={bookingSearch}
          onBackHome={() => {
            setBookingSearch(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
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
          />

          <NavDrawer
            open={drawerOpen}
            lang={lang}
            onChangeLang={setLang}
            onClose={() => setDrawerOpen(false)}
            onOpenCollection={handleOpenCollection}
            onNavigate={navigateToPage}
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
          ) : (
            <main>
              <HeroBanner lang={lang} onSearch={handleSearch} />
              <Reveal><ExperiencesSection lang={lang} onOpenCollection={handleOpenCollection} /></Reveal>
              <Reveal><DestinationsSection lang={lang} onBookProperty={handleBookProperty} /></Reveal>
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
        </>
      )}
    </>
  );
}

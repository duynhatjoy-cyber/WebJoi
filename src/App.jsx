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
import ResultsModal from './components/ResultsModal';
import Footer from './components/Footer';
import { COLLECTIONS, DESTINATION_LISTINGS } from './data/joiData';

const formatISO = (date) => date.toISOString().split('T')[0];

export default function App() {
  const [lang, setLang] = useState('vi');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [bookingSearch, setBookingSearch] = useState(null);

  useEffect(() => {
    document.documentElement.lang = lang === 'vi' ? 'vi' : 'en';
  }, [lang]);

  const openBookingEngine = (params) => {
    setBookingSearch(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
          />

          <NavDrawer
            open={drawerOpen}
            lang={lang}
            onChangeLang={setLang}
            onClose={() => setDrawerOpen(false)}
            onOpenCollection={handleOpenCollection}
          />

          <main>
            <HeroBanner lang={lang} onSearch={handleSearch} />
            <ExperiencesSection lang={lang} onOpenCollection={handleOpenCollection} />
            <DestinationsSection lang={lang} onBookProperty={handleBookProperty} />
            <CorporateSection lang={lang} />
            <NetworkStatsSection lang={lang} />
            <GallerySection lang={lang} />
            <BlogSection lang={lang} />
          </main>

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

import { useState } from 'react';
import { GALLERY_ITEMS, GALLERY_TABS, I18N } from '../data/joiData';

export default function GallerySection({ lang }) {
  const t = I18N[lang];
  const [activeTab, setActiveTab] = useState('all');

  const visibleItems =
    activeTab === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeTab);

  return (
    <section className="gallery-section" id="gallery">
      <div className="container">
        <div className="gallery-header">
          <h2 className="gallery-title">{t.gallery_title}</h2>
          <div className="gallery-tabs" role="tablist" aria-label="Gallery categories">
            {GALLERY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`gallery-tab${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="gallery-grid">
          {visibleItems.map((item) => {
            const isMap = item.actionType === 'map';
            const cardContent = (
              <>
                <img src={item.img} alt={item.title[lang]} loading="lazy" />
                <div className="gallery-tile-overlay">
                  <span className="gallery-tile-tag">{item.tag[lang]}</span>
                  <h3 className="gallery-tile-title">{item.title[lang]}</h3>
                  <span className="gallery-tile-action">
                    {isMap ? t.gallery_action_map : t.gallery_action_book}
                  </span>
                </div>
              </>
            );

            if (isMap) {
              return (
                <a
                  key={item.id}
                  href={item.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gallery-tile"
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <a key={item.id} href="#destinations" className="gallery-tile">
                {cardContent}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

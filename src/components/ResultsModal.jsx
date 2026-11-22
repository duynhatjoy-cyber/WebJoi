import { useState } from 'react';
import { I18N } from '../data/joiData';

export default function ResultsModal({ modalData, lang, onClose }) {
  const [selectedName, setSelectedName] = useState(null);
  const t = I18N[lang];

  if (!modalData) return null;

  const summaryText = selectedName ? t.booked_toast : modalData.summary;
  const nights = modalData.nights || 1;
  const rooms = modalData.rooms || 1;

  const handleClose = () => {
    setSelectedName(null);
    onClose();
  };

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-dialog" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">JOI HOSPITALITY</span>
            <h3 className="modal-title">{modalData.title || t.modal_search_title}</h3>
          </div>
          <button type="button" className="modal-close" onClick={handleClose} aria-label="Đóng">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-summary">{summaryText}</div>

        <div className="modal-list">
          {modalData.items.length === 0 ? (
            <div className="dest-empty">{t.dest_empty}</div>
          ) : (
            modalData.items.map((item) => {
              const isSelected = selectedName === item.name;
              const totalStay = item.priceValue
                ? `${(item.priceValue * nights * rooms).toLocaleString('vi-VN')}đ`
                : item.price;

              return (
                <div className="room-item" key={item.id || item.name}>
                  <img src={item.img} alt={item.name} />
                  <div className="room-info">
                    <h4>{item.name}</h4>
                    <p>{item.desc[lang]}</p>
                    <span className="room-meta">
                      {item.roomType ? `${item.roomType[lang]} • ` : ''}
                      {item.areaLabel ? item.areaLabel[lang] : item.location?.[lang]}
                      {item.maxGuests
                        ? ` • ${lang === 'vi' ? `Tối đa ${item.maxGuests} khách` : `Max ${item.maxGuests} guests`}`
                        : ''}
                    </span>
                  </div>
                  <div className="room-action">
                    <div className="room-price">
                      {totalStay}
                      {nights > 1 && (
                        <div style={{ fontSize: '11px', fontWeight: 500, color: '#5b6974' }}>
                          ({item.price}/{lang === 'vi' ? 'đêm' : 'night'})
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="room-book-btn"
                      disabled={isSelected}
                      onClick={() => setSelectedName(item.name)}
                    >
                      {isSelected ? t.selected_btn : t.book_now}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

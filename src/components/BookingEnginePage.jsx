import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  MapPin, Wifi, Utensils, ShieldCheck, Dumbbell, BedDouble, Users, Maximize,
  Monitor, Bath, Sun, Plus, Minus, ChevronRight, X, Share2, CheckCircle,
  Heart, ArrowUpDown, ChevronDown, Printer, CalendarPlus, Tag, CreditCard,
  Clock, FileText, Copy, Check, Lock, QrCode, Building2, Smartphone
} from 'lucide-react';
import { DESTINATION_LISTINGS, getAddonsForProperty, getMemberTier } from '../data/joiData';
import { calculateChildSurcharge, saveSearchState, toLocalISO } from '../utils/searchState';
import { trackFunnelEvent } from '../utils/analytics';
import Reveal from './Reveal';
import {
  saveBookingRecord,
  EmailTemplateModal,
  ManageBookingModal,
  FloatingSupportWidget
} from './PostBookingSupport';
import './bellhop-be.css';

const JOI_GALLERY = [
  { src: '/assets/images/banner-1.jpg', cat: 'Joi Boutique' },
  { src: '/assets/images/brand-boutique.jpg', cat: 'Joi Boutique' },
  { src: '/assets/images/brand-hotel.jpg', cat: 'Joi Hotel' },
  { src: '/assets/images/banner-2.jpg', cat: 'Joi Hotel' },
  { src: '/assets/images/brand-home.jpg', cat: 'Joi Home' },
  { src: '/assets/images/brand-partner.jpg', cat: 'Joi Partner' }
];

const EXTRA_META = {
  'jb-baitruoc': { area: 42, bed: 'Giường King', left: 1, tags: ['Smart TV', 'Bồn tắm', 'Ban công biển', 'Wifi tốc độ cao'] },
  'jb-baisau': { area: 36, bed: 'Giường King', left: 2, tags: ['Máy chiếu riêng', 'Bồn tắm', 'Minibar', 'Cửa sổ lớn'] },
  'jh-hoanganh': { area: 28, bed: 'Giường Queen', left: 3, tags: ['Smart TV', 'Vòi sen', 'Lễ tân 24/7', 'Đỗ xe miễn phí'] },
  'jh-anthony': { area: 40, bed: '2 giường lớn', left: 2, tags: ['Smart TV', 'Bàn làm việc', 'Gia đình 4 khách', 'Gần Bãi Sau'] },
  'jh-central': { area: 32, bed: 'Giường King', left: 2, tags: ['Smart TV', 'Bàn làm việc', 'City view', 'Lễ tân 24/7'] },
  'jhome-hiddenvilla': { area: 120, bed: '3 phòng ngủ', left: 1, tags: ['Bếp riêng', 'Bồn tắm đá', 'Sân vườn', 'Nhóm 6 khách'] },
  'jhome-beachfront': { area: 45, bed: '1 King + Sofa', left: 2, tags: ['Bếp nhỏ', 'Ban công thoáng', 'Smart TV', 'Tự phục vụ'] },
  'jp-kimminhboutique': { area: 48, bed: '2 giường lớn', left: 2, tags: ['Hồ bơi', 'Smart TV', 'Bồn tắm', 'Sát Bãi Sau'] },
  'jp-kimminhapt': { area: 68, bed: '2 phòng ngủ', left: 1, tags: ['Bếp đầy đủ', 'Hướng biển', 'Ban công', 'Gia đình 5 khách'] }
};

const rooms = DESTINATION_LISTINGS.map((item) => {
  const meta = EXTRA_META[item.id] || {
    area: 32,
    bed: 'Giường King',
    left: 2,
    tags: ['Smart TV', 'Bồn tắm', 'Wifi tốc độ cao', 'Đỗ xe miễn phí']
  };
  return {
    id: item.id,
    category: item.category,
    areaKey: item.area,
    cityKey: item.city,
    name: `${item.name} — ${item.roomType.vi}`,
    shortName: item.name,
    areaLabel: item.areaLabel.vi,
    img: item.img,
    area: meta.area,
    bed: meta.bed,
    cap: item.maxGuests,
    left: meta.left,
    price: item.priceValue.toLocaleString('vi-VN'),
    desc: item.desc.vi,
    tags: meta.tags
  };
});

const toNum = (s) => Number(String(s).replace(/\./g, ''));
const toVnd = (n) => n.toLocaleString('vi-VN');

const sortRooms = (list, sort) => {
  if (sort === 'default') return list;
  const withPrice = list.filter((r) => r.price);
  const noPrice = list.filter((r) => !r.price);
  withPrice.sort((a, b) =>
    sort === 'asc' ? toNum(a.price) - toNum(b.price) : toNum(b.price) - toNum(a.price)
  );
  return [...withPrice, ...noPrice];
};

const ANCHOR = new Date();
ANCHOR.setHours(0, 0, 0, 0);

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const dd = (n) => String(n).padStart(2, '0');
const fmtShort = (d) => `${WD[d.getDay()]} ${dd(d.getDate())} Thg ${dd(d.getMonth() + 1)}`;
const fmtMonth = (d) => MONTH_NAMES[d.getMonth()];
const nightsBetween = (a, b) => Math.max(1, Math.round((b - a) / 86400000));

function Pic({ src, className = '' }) {
  return <div className={`pic ${className}`} style={{ backgroundImage: `url(${src})` }} />;
}

function RoomCardGallery({ first, badge, right }) {
  const pool = [
    first,
    '/assets/images/banner-1.jpg',
    '/assets/images/banner-2.jpg',
    '/assets/images/banner-3.jpg',
    '/assets/images/brand-boutique.jpg',
    '/assets/images/brand-home.jpg'
  ].filter((x, i, a) => a.indexOf(x) === i);
  const [slide, setSlide] = useState(0);
  const move = (e, n) => {
    e.stopPropagation();
    setSlide((slide + n + pool.length) % pool.length);
  };
  return (
    <div className="cardGallery">
      {badge && <span className="scarcityBadge">{badge}</span>}
      {right}
      <div className="slideTrack" style={{ transform: `translateX(-${slide * 100}%)` }}>
        {pool.map((src) => (
          <Pic key={src} src={src} />
        ))}
      </div>
      <button type="button" className="cardPrev" onClick={(e) => move(e, -1)}>‹</button>
      <button type="button" className="cardNext" onClick={(e) => move(e, 1)}>›</button>
      <div className="cardDots">
        {pool.map((_, i) => (
          <button
            key={i}
            type="button"
            className={slide === i ? 'on' : ''}
            onClick={(e) => {
              e.stopPropagation();
              setSlide(i);
            }}
          />
        ))}
      </div>
    </div>
  );
}

const week = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function Month({ year, month, range, onDay }) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDow = new Date(year, month - 1, 1).getDay();
  const start = (firstDow + 6) % 7;

  const price = (d) => {
    const day = (start + d - 1) % 7;
    if (day === 5) return d % 3 === 0 ? '3.6TR' : '3.2TR';
    if (day === 6) return d % 2 ? '2.6TR' : '2.8TR';
    return ['1.85TR', '2.1TR', '2.2TR', '2.45TR', '2.65TR'][d % 5];
  };

  return (
    <div className="month">
      <h3>Tháng {month} {year}</h3>
      <div className="week">
        {week.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="days">
        {Array(start).fill(0).map((_, i) => (
          <i key={`e${i}`} />
        ))}
        {Array(daysInMonth).fill(0).map((_, i) => {
          const d = i + 1;
          const date = new Date(year, month - 1, d);
          const disabled = date < ANCHOR;
          const selected = range.some((r) => +r === +date);
          return (
            <button
              key={d}
              type="button"
              disabled={disabled}
              className={`${selected ? 'selected ' : ''}${disabled ? 'disabled' : ''}`}
              onClick={() => !disabled && onDay(date)}
            >
              <b>{d}</b>
              <small>{disabled ? '' : price(d)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Dropdown({ children, close, cls = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const click = (e) => !ref.current?.contains(e.target) && close();
    const key = (e) => e.key === 'Escape' && close();
    const timer = setTimeout(() => document.addEventListener('mousedown', click), 0);
    window.addEventListener('keydown', key);
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', click);
      window.removeEventListener('keydown', key);
    };
  }, [close]);
  return (
    <div ref={ref} className={`dropdown ${cls}`}>
      {children}
    </div>
  );
}

function CalendarModal({ range, setRange, close }) {
  const [sel, setSel] = useState(range);
  const pick = (d) => setSel((s) => (s.length === 2 || d <= s[0] ? [d] : [s[0], d]));
  const confirm = () => {
    if (sel.length === 2) {
      setRange(sel);
      close();
    }
  };
  const m1Year = ANCHOR.getFullYear();
  const m1Month = ANCHOR.getMonth() + 1;
  const m2Date = new Date(m1Year, m1Month, 1);
  const m2Year = m2Date.getFullYear();
  const m2Month = m2Date.getMonth() + 1;

  return (
    <Dropdown close={close} cls="calendarModal">
      <div className="calendarHeader">
        <span>Chọn khoảng ngày</span>
        <b>
          {fmtShort(sel[0])} — {sel[1] ? fmtShort(sel[1]) : 'Chọn ngày'}
        </b>
      </div>
      <div className="months">
        <Month year={m1Year} month={m1Month} range={sel} onDay={pick} />
        <Month year={m2Year} month={m2Month} range={sel} onDay={pick} />
      </div>
      <div className="calendarFoot">
        <span>Tất cả ngày giờ theo giờ địa phương</span>
        <b>
          {fmtShort(sel[0])} - {sel[1] ? fmtShort(sel[1]) : '...'} (
          {sel[1] ? nightsBetween(sel[0], sel[1]) : 0} đêm)
        </b>
        <button type="button" disabled={sel.length < 2} onClick={confirm}>
          Xác nhận ngày
        </button>
      </div>
    </Dropdown>
  );
}

function GuestPicker({ counts, setCounts, close }) {
  const rows = ['Phòng', 'Người lớn', 'Trẻ em'];
  const change = (i, n) =>
    setCounts((c) => c.map((v, j) => (j === i ? Math.max(i === 2 ? 0 : 1, v + n) : v)));
  return (
    <Dropdown close={close} cls="guestModal compactGuest">
      <div className="compactRows">
        {rows.map((r, i) => (
          <div key={r} className="compactCounter">
            <label>{r}</label>
            <div>
              <button
                type="button"
                disabled={counts[i] === 0 || (i < 2 && counts[i] === 1)}
                onClick={() => change(i, -1)}
              >
                <Minus />
              </button>
              <strong>{counts[i]}</strong>
              <button type="button" onClick={() => change(i, 1)}>
                <Plus />
              </button>
            </div>
          </div>
        ))}
      </div>
      <p>Trẻ em từ 2 đến 11 tuổi</p>
      <button type="button" className="confirm" onClick={close}>
        Áp dụng · {counts[0]} phòng, {counts[1] + counts[2]} khách
      </button>
    </Dropdown>
  );
}

function Modal({ children, close, cls = '' }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [close]);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className={`modal ${cls}`}>
        {children}
        <button type="button" className="modalX" onClick={close}>
          <X />
        </button>
      </div>
    </div>
  );
}

function SearchBar({ range, setRange, guests, setGuests }) {
  const [popup, setPopup] = useState(null);
  const nights = nightsBetween(range[0], range[1]);
  return (
    <div className="searchWrap">
      <div className="searchbar">
        <button
          type="button"
          className="dateField"
          onClick={() => setPopup(popup === 'calendar' ? null : 'calendar')}
        >
          <label>
            DATES <span className="nightsPill">{nights} Night</span>
          </label>
          <div className="dateBoxes">
            <span className="dateBox">
              <b>{dd(range[0].getDate())}</b>
              <small>
                <span>{fmtMonth(range[0])}</span>
                <span>{range[0].getFullYear()}</span>
              </small>
            </span>
            <span className="dateSep">→</span>
            <span className="dateBox">
              <b>{dd(range[1].getDate())}</b>
              <small>
                <span>{fmtMonth(range[1])}</span>
                <span>{range[1].getFullYear()}</span>
              </small>
            </span>
          </div>
        </button>
        <button
          type="button"
          className="guestField"
          onClick={() => setPopup(popup === 'guests' ? null : 'guests')}
        >
          {[
            ['ROOMS', guests[0]],
            ['ADULTS', guests[1]],
            ['CHILDREN', guests[2]]
          ].map(([label, val]) => (
            <span key={label} className="guestCol">
              <label>{label}</label>
              <b>{val}</b>
            </span>
          ))}
          <ChevronDown />
        </button>
        <button
          type="button"
          className="apply"
          onClick={() => {
            setPopup(null);
            const el = document.getElementById('rooms');
            if (el) {
              const a = document.createElement('a');
              a.href = '#rooms';
              document.body.appendChild(a);
              a.click();
              a.remove();
            }
          }}
        >
          Search
        </button>
      </div>
      {popup === 'calendar' && (
        <CalendarModal range={range} setRange={setRange} close={() => setPopup(null)} />
      )}
      {popup === 'guests' && (
        <GuestPicker counts={guests} setCounts={setGuests} close={() => setPopup(null)} />
      )}
    </div>
  );
}

function RoomDetail({ r, close, onBook, guestCount }) {
  const [slide, setSlide] = useState(0);
  const [start, setStart] = useState(null);
  const pics = [
    r.img,
    '/assets/images/banner-1.jpg',
    '/assets/images/banner-2.jpg',
    '/assets/images/banner-3.jpg',
    '/assets/images/brand-boutique.jpg',
    '/assets/images/brand-home.jpg'
  ].filter((x, i, a) => a.indexOf(x) === i);
  const move = (n) => setSlide((slide + n + pics.length) % pics.length);
  const over = guestCount > r.cap;
  const soldOut = !r.price || r.left === 0;
  return (
    <Modal close={close} cls="roomModal">
      <div className="roomVisual">
        <div
          className="slideTrack"
          style={{ transform: `translateX(-${slide * 100}%)` }}
          onTouchStart={(e) => setStart(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (start !== null && Math.abs(e.changedTouches[0].clientX - start) > 45) {
              move(e.changedTouches[0].clientX < start ? 1 : -1);
            }
            setStart(null);
          }}
        >
          {pics.map((src) => (
            <Pic key={src} src={src} />
          ))}
        </div>
        <button type="button" className="prev" onClick={() => move(-1)}>‹</button>
        <button type="button" className="next" onClick={() => move(1)}>›</button>
        <b>{slide + 1} / {pics.length}</b>
        <div className="slideDots">
          {pics.map((_, i) => (
            <button key={i} type="button" className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} />
          ))}
        </div>
        <div className="thumbs">
          {pics.map((src, i) => (
            <button key={src} type="button" className={i === slide ? 'on' : ''} onClick={() => setSlide(i)}>
              <Pic src={src} />
            </button>
          ))}
        </div>
      </div>
      <div className="roomDetailInfo">
        <h2>{r.name}</h2>
        <span className="eyebrow">JOI HOSPITALITY · {r.areaLabel}</span>
        <p>{r.desc} Chúng tôi tin rằng trải nghiệm lưu trú tốt bắt đầu từ cảm xúc.</p>
        <hr />
        <h3>Chi tiết</h3>
        <div className="detailList">
          <span><Maximize />{r.area} m²</span>
          <span><BedDouble />{r.bed}</span>
          <span><Users />Tối đa {r.cap} khách</span>
        </div>
        <hr />
        <h3>Tiện nghi</h3>
        <div className="detailList">
          {r.tags.map((t, i) => (
            <span key={t}>
              {[<Monitor key="m" />, <Bath key="b" />, <Utensils key="u" />, <Sun key="s" />][i]}
              {t}
            </span>
          ))}
        </div>
        <div className="detailPrice">
          {over && <small className="capNote">Vượt quá {r.cap} khách cho phòng này</small>}
          <strong>{r.price || 'Liên hệ'}</strong>
          {r.price && <span>VNĐ / đêm · Đã bao gồm thuế phí</span>}
          <button type="button" disabled={soldOut || over} onClick={() => !soldOut && !over && onBook(r)}>
            {soldOut ? 'Đã hết phòng' : over ? 'Vượt sức chứa' : 'Chọn phòng'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function buildRatePlans(basePriceNum, nights, promoRate = 0) {
  const safeBase = basePriceNum || 2500000;
  const nonRefBase = Math.round(safeBase * 0.88);
  const flexBase = safeBase;
  const bfBase = safeBase + 250000;

  const makePlan = (id, name, origNightly, finalNightly, badges) => {
    const afterPromo = promoRate ? Math.round(finalNightly * (1 - promoRate)) : finalNightly;
    const hasStrike = origNightly > afterPromo;
    return {
      id,
      name,
      origNightly,
      baseNightly: finalNightly,
      finalNightly: afterPromo,
      totalStay: afterPromo * Math.max(1, nights),
      hasStrike,
      badges
    };
  };

  return [
    makePlan('nonref', 'Giá Tiết Kiệm (Không hoàn hủy)', safeBase, nonRefBase, [
      { type: 'meal', text: 'Không ăn sáng' },
      { type: 'cancel', text: 'Không hoàn hủy' },
      { type: 'pay', text: 'Thanh toán trực tuyến' }
    ]),
    makePlan('flex', 'Giá Linh Hoạt', promoRate ? safeBase : 0, flexBase, [
      { type: 'meal', text: 'Không ăn sáng' },
      { type: 'cancel', text: 'Miễn phí hủy trước 24h' },
      { type: 'pay', text: 'Trực tuyến / Tại khách sạn' }
    ]),
    makePlan('breakfast', 'Giá Kèm Ăn Sáng', promoRate ? bfBase : 0, bfBase, [
      { type: 'meal', text: 'Bao gồm ăn sáng' },
      { type: 'cancel', text: 'Hoàn hủy linh hoạt' },
      { type: 'pay', text: 'Trực tuyến / Tại quầy' }
    ])
  ];
}

function Room({ r, guests, nights, promoRate, cart, onUpdateCart, onShiftDates, onQuickBook, nearbyAlt, onJumpToRoom }) {
  const [detail, setDetail] = useState(false);
  const [fav, setFav] = useState(false);
  const guestCount = guests[1] + guests[2];
  const over = guestCount > r.cap;
  const soldOut = !r.price || r.left === 0;
  const scarcity = r.left <= 2 ? `Chỉ còn ${r.left} phòng` : `Còn ${r.left} phòng`;
  const basePriceNum = toNum(r.price);
  const plans = React.useMemo(
    () => buildRatePlans(basePriceNum, nights, promoRate),
    [basePriceNum, nights, promoRate]
  );

  const totalQtyForRoom = cart
    .filter((c) => c.room.id === r.id)
    .reduce((s, c) => s + c.qty, 0);

  return (
    <>
      <article className="room" id={`room-${r.id}`}>
        <h3 className="roomHeading">{r.name}</h3>
        <div className="roomBody">
          <RoomCardGallery
            first={r.img}
            badge={!soldOut ? scarcity : null}
            right={
              <button
                type="button"
                className={`wishBtn${fav ? ' on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setFav(!fav);
                }}
                aria-label="Yêu thích"
              >
                <Heart />
              </button>
            }
          />
          <div className="roominfo">
            <div className="roomtitle">
              <span><MapPin /> {r.areaLabel}</span>
              <span><Maximize /> {r.area} m²</span>
              <span><BedDouble /> {r.bed}</span>
              <span><Users /> Tối đa {r.cap} khách</span>
            </div>
            <p>{r.desc}</p>
            <div className="features">
              {r.tags.map((x, i) => (
                <span key={x}>
                  {[<Monitor key="m" />, <Bath key="b" />, <Utensils key="u" />, <Sun key="s" />][i]}
                  {x}
                </span>
              ))}
            </div>
            <button type="button" className="roomDetailLinkBtn" onClick={() => { setDetail(true); trackFunnelEvent('view_property', { property_id: r.id, property_name: r.name }); }}>
              Xem chi tiết tiện nghi phòng ↗
            </button>
          </div>
          <div className="rate">
            {soldOut ? (
              <div className="soldFallbackBox">
                <button type="button" className="sold">Hết phòng</button>
                <p>Hạng phòng này đã kín lịch trong ngày bạn chọn.</p>
                <button type="button" className="soldAltBtn" onClick={onShiftDates}>
                  Thử dời ngày +2 ngày
                </button>
                {nearbyAlt && onJumpToRoom && (
                  <button
                    type="button"
                    className="soldAltBtn secondary"
                    onClick={() => onJumpToRoom(nearbyAlt.id)}
                  >
                    Gợi ý gần đó: {nearbyAlt.shortName}
                  </button>
                )}
              </div>
            ) : over ? (
              <div className="capWarn">
                <span>Vượt quá {r.cap} khách</span>
                <em>Giảm số khách hoặc chọn phòng khác</em>
              </div>
            ) : (
              <>
                <small>Chỉ từ</small>
                <strong>{toVnd(plans[0].finalNightly)}</strong>
                <span>VNĐ / đêm (đã gồm thuế/phí)</span>
                <em className="roomsLeft">{scarcity}</em>
                <div className="rateActions">
                  <button type="button" className="selectBtn" onClick={() => setDetail(true)}>
                    Xem chi tiết
                  </button>
                  <button type="button" className="bookBtn" onClick={() => onQuickBook(r, plans[1])}>
                    Đặt nhanh
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {!soldOut && !over && (
          <div className="ratePlansList">
            {plans.map((plan) => {
              const cartItem = cart.find((c) => c.key === `${r.id}__${plan.id}`);
              const planQty = cartItem?.qty || 0;
              const remaining = Math.max(0, r.left - totalQtyForRoom + planQty);

              return (
                <div className={`ratePlanRow${planQty > 0 ? ' in-cart' : ''}`} key={plan.id}>
                  <div className="ratePlanInfo">
                    <strong>{plan.name}</strong>
                    <div className="ratePlanBadges">
                      {plan.badges.map((b) => (
                        <span key={b.text} className={`rpBadge ${b.type}`}>
                          {b.type === 'meal' ? <Utensils /> : b.type === 'cancel' ? <ShieldCheck /> : <CreditCard />}
                          {b.text}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="ratePlanPrice">
                    {plan.hasStrike && (
                      <del>{toVnd(plan.origNightly)} VNĐ</del>
                    )}
                    <b>{toVnd(plan.finalNightly)} VNĐ<span>/đêm</span></b>
                    <small>
                      Tổng {nights} đêm: <em>{toVnd(plan.totalStay)} VNĐ</em> (đã gồm thuế/phí)
                    </small>
                  </div>

                  <div className="ratePlanAction">
                    {planQty === 0 ? (
                      <button
                        type="button"
                        className="rpAddBtn"
                        disabled={remaining <= 0}
                        onClick={() => onUpdateCart(r, plan, 1)}
                      >
                        + Chọn gói này
                      </button>
                    ) : (
                      <div className="qtyStepper rpStepper">
                        <button type="button" onClick={() => onUpdateCart(r, plan, -1)}>
                          <Minus />
                        </button>
                        <b>{planQty}</b>
                        <button
                          type="button"
                          disabled={planQty >= remaining}
                          onClick={() => onUpdateCart(r, plan, 1)}
                        >
                          <Plus />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </article>
      {detail &&
        createPortal(
          <div className="bellhop-be-root">
            <RoomDetail
              r={r}
              close={() => setDetail(false)}
              onBook={(room) => {
                onUpdateCart(room, plans[1], 1);
                setDetail(false);
              }}
              guestCount={guestCount}
            />
          </div>,
          document.body
        )}
    </>
  );
}

function BookingSummary({
  room,
  range,
  guests,
  nights,
  subtotal,
  discount,
  promoCode,
  addons = [],
  childSurcharge = 0,
  total,
  back,
  hideBack = false
}) {
  const items = room.items && room.items.length > 0 ? room.items : null;
  const qty = items ? items.reduce((s, i) => s + i.qty, 0) : room.qty || 1;
  const scarcity = room.left <= 2 ? `Chỉ còn ${room.left} phòng` : `Còn ${room.left} phòng`;
  const cancelPolicies = items
    ? Array.from(
        new Set(
          items.map(
            (it) => it.plan.badges?.find((b) => b.type === 'cancel')?.text || 'Hoàn hủy linh hoạt'
          )
        )
      )
    : ['Miễn phí hủy hoặc đổi ngày trước 24h'];

  return (
    <aside className="summary">
      <div className="summaryHotel">
        <div>
          <h3>{room.shortName}</h3>
          <p>{room.areaLabel}</p>
        </div>
        <Pic src={room.img} />
      </div>
      <hr />
      <div className="dates">
        <span>
          <small>Nhận phòng</small>
          <b>{fmtShort(range[0])}</b>
        </span>
        <span>
          <small>Trả phòng</small>
          <b>{fmtShort(range[1])}</b>
        </span>
      </div>
      <hr />
      <div className="summaryRoom">
        <Users />
        <span>
          {guests[1]} người lớn{guests[2] ? ` · ${guests[2]} trẻ em` : ''}
          <b>({qty}x) {items ? `${items.length} hạng phòng đã chọn` : room.name}</b>
          {!items && <em>{scarcity}</em>}
        </span>
        {!hideBack && <button type="button" onClick={back}>Thay đổi</button>}
      </div>
      <div className="total">
        <span>
          <b>Tổng tiền</b>
          <small>{qty} phòng, {nights} đêm · Đã gồm 10% VAT &amp; 5% phí</small>
        </span>
        <strong>{total} VNĐ</strong>
      </div>
      {items ? (
        items.map((it) => (
          <div className="line" key={it.key}>
            <b>{it.room.name} ({it.plan.name})</b>
            <span>{it.qty} phòng × {nights} đêm</span>
            <em>{toVnd((it.plan.baseNightly ?? it.plan.finalNightly) * it.qty * nights)} VNĐ</em>
          </div>
        ))
      ) : (
        <div className="line">
          <b>Phòng</b>
          <span>{room.name} × {qty} phòng × {nights} đêm</span>
          <em>{subtotal} VNĐ</em>
        </div>
      )}
      {childSurcharge > 0 && (
        <div className="line">
          <b>Phụ thu trẻ em</b>
          <span>{nights} đêm</span>
          <em>{toVnd(childSurcharge)} VNĐ</em>
        </div>
      )}
      {addons.length > 0 &&
        addons.map((addon) => (
          <div className="line" key={addon.id}>
            <b>Dịch vụ: {addon.name}</b>
            <span>{addon.qty} {addon.unitLabel}</span>
            <em>{toVnd(addon.price * addon.qty)} VNĐ</em>
          </div>
        ))}
      {discount && (
        <div className="line discountLine">
          <span><Tag /> Mã {promoCode}</span>
          <em>-{discount} VNĐ</em>
        </div>
      )}
      <div className="summaryPolicyBox">
        <div className="summaryPolicyHead">
          <ShieldCheck />
          <strong>Điều kiện hoàn hủy</strong>
        </div>
        <ul>
          {cancelPolicies.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

const CHECKOUT_DRAFT_KEY = 'joi_guest_checkout_draft';
const PHONE_CODES = [
  { code: '+84', label: '+84 (VN)' },
  { code: '+1', label: '+1 (US/CA)' },
  { code: '+65', label: '+65 (SG)' },
  { code: '+82', label: '+82 (KR)' },
  { code: '+81', label: '+81 (JP)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+61', label: '+61 (AU)' }
];
const NATIONALITIES = ['Việt Nam', 'Hàn Quốc', 'Nhật Bản', 'Singapore', 'Hoa Kỳ', 'Úc', 'Khác'];
const SPECIAL_TAGS = ['Giường đôi (King)', '2 giường đơn (Twin)', 'Phòng tầng cao / yên tĩnh', 'Nhận phòng muộn sau 20:00'];

const validateGuestField = (field, val, state) => {
  const v = String(val || '').trim();
  if (field === 'name') return v.length < 2 ? 'Vui lòng nhập họ và tên đầy đủ.' : '';
  if (field === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Email chưa đúng định dạng (VD: ten@email.com).';
  if (field === 'phone') {
    const digits = v.replace(/[\s.-]/g, '');
    return /^\d{8,12}$/.test(digits) ? '' : 'Số điện thoại cần từ 8–12 chữ số.';
  }
  if (state?.needVat) {
    if (field === 'vatCompany' && !v) return 'Vui lòng nhập tên công ty.';
    if (field === 'vatTaxId' && !/^\d{10}(\d{3})?$/.test(v.replace(/[-\s]/g, ''))) {
      return 'Mã số thuế gồm 10 hoặc 13 chữ số.';
    }
    if (field === 'vatAddress' && !v) return 'Vui lòng nhập địa chỉ xuất hóa đơn.';
  }
  return '';
};

function Checkout({ room, range, guests, user, onAddNights, back, initialPromo = '', childAges = [], lang = 'vi' }) {
  const [step, setStep] = useState(1);
  const [holdSeconds, setHoldSeconds] = useState(15 * 60);
  const [formData, setFormData] = useState(() => {
    const fallback = {
      name: user?.name || '',
      email: user?.email || '',
      phoneCode: '+84',
      phone: '',
      nationality: 'Việt Nam',
      forOther: false,
      otherName: '',
      otherPhone: '',
      arrivalTime: '14:00 - 16:00',
      notes: '',
      needVat: false,
      vatCompany: '',
      vatTaxId: '',
      vatAddress: ''
    };
    try {
      const saved = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
      return saved ? { ...fallback, ...JSON.parse(saved) } : fallback;
    } catch {
      return fallback;
    }
  });
  const [touched, setTouched] = useState({});
  const [code] = useState(() => `JOI${Math.floor(100000 + Math.random() * 900000)}`);
  const [promo, setPromo] = useState(initialPromo || '');
  const [applied, setApplied] = useState(() => {
    const c = (initialPromo || '').trim().toUpperCase();
    return c === 'JOI10' || c === '10' ? 0.1 : null;
  });
  const [promoMsg, setPromoMsg] = useState(() => {
    const c = (initialPromo || '').trim().toUpperCase();
    return c === 'JOI10' || c === '10' ? 'Áp dụng thành công — giảm 10%' : '';
  });
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [payMethod, setPayMethod] = useState('card');
  const [cardInfo, setCardInfo] = useState({ number: '', expiry: '', cvv: '' });
  const [payError, setPayError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );
  const [reservationResult, setReservationResult] = useState(null);
  const guestFormRef = useRef(null);

  const payAtPropertyAllowed = React.useMemo(() => {
    if (!room?.items || room.items.length === 0) return true;
    return !room.items.some((it) => it.plan?.id === 'nonref');
  }, [room]);

  useEffect(() => {
    try {
      sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(formData));
    } catch {
      // Ignore storage quota errors
    }
  }, [formData]);

  useEffect(() => {
    if (step >= 3) return undefined;
    const timer = setInterval(() => {
      setHoldSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const holdMin = String(Math.floor(holdSeconds / 60)).padStart(2, '0');
  const holdSec = String(holdSeconds % 60).padStart(2, '0');

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleNoteTag = (tag) => {
    setFormData((prev) => {
      const current = prev.notes || '';
      if (current.includes(tag)) return prev;
      return { ...prev, notes: current ? `${current}; ${tag}` : tag };
    });
  };

  const fieldError = (field) => (touched[field] ? validateGuestField(field, formData[field], formData) : '');

  const availableAddons = React.useMemo(
    () => getAddonsForProperty(room?.category || 'boutique'),
    [room?.category]
  );

  const updateAddon = (addon, delta) => {
    setSelectedAddons((prev) => {
      const existing = prev.find((a) => a.id === addon.id);
      if (!existing) {
        return delta > 0 ? [...prev, { ...addon, qty: delta }] : prev;
      }
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) return prev.filter((a) => a.id !== addon.id);
      return prev.map((a) => (a.id === addon.id ? { ...a, qty: nextQty } : a));
    });
  };

  const tierInfo = user ? getMemberTier(user.nightsStayed || 0) : null;
  const memberDisc = tierInfo ? tierInfo.current.discount : 0;
  const nights = nightsBetween(range[0], range[1]);
  const items = room.items && room.items.length > 0 ? room.items : null;
  const qty = items ? items.reduce((s, i) => s + i.qty, 0) : room.qty || 1;
  const childSurcharge = calculateChildSurcharge(childAges, nights);
  const roomsBaseSubtotal = items
    ? items.reduce((s, it) => s + (it.plan.baseNightly ?? it.plan.finalNightly) * it.qty * nights, 0)
    : toNum(room.price) * nights * qty;
  const addonsTotal = selectedAddons.reduce((s, a) => s + a.price * a.qty, 0);
  const roomAndChildSubtotal = roomsBaseSubtotal + childSurcharge;
  const subtotalNum = roomAndChildSubtotal + addonsTotal;
  const totalRate = Math.min(0.35, memberDisc + (applied || 0));
  const discountNum = totalRate ? Math.round(roomAndChildSubtotal * totalRate) : 0;
  const subtotal = toVnd(subtotalNum);
  const discount = discountNum ? toVnd(discountNum) : null;
  const total = toVnd(subtotalNum - discountNum);

  const submit = (e) => {
    e.preventDefault();
    const requiredFields = ['name', 'email', 'phone'];
    if (formData.needVat) requiredFields.push('vatCompany', 'vatTaxId', 'vatAddress');
    const nextTouched = { ...touched };
    let hasErr = false;
    requiredFields.forEach((f) => {
      nextTouched[f] = true;
      if (validateGuestField(f, formData[f], formData)) hasErr = true;
    });
    setTouched(nextTouched);
    if (hasErr) return;
    trackFunnelEvent('add_payment_info', {
      currency: 'VND',
      value: subtotalNum - discountNum,
      payment_method: payMethod
    });
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleConfirmPayment = () => {
    if (isProcessing || reservationResult) return; // Idempotency guard against duplicate clicks
    setPayError('');

    if (payMethod === 'card') {
      const digits = cardInfo.number.replace(/\s+/g, '');
      if (digits.length < 12 || !cardInfo.expiry.trim() || cardInfo.cvv.trim().length < 3) {
        setPayError('Vui lòng nhập đầy đủ thông tin thẻ hợp lệ (Số thẻ, MM/YY, CVV).');
        return;
      }
    }
    if (payMethod === 'property' && !payAtPropertyAllowed) {
      setPayError('Gói Giá Tiết Kiệm (Không hoàn hủy) yêu cầu thanh toán trực tuyến.');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      // Re-verify availability & rate before creating reservation
      const itemsToCheck = items || [{ room, qty }];
      const hasStockIssue = itemsToCheck.some((it) => {
        const available = it.room?.left ?? 1;
        return available <= 0 || it.qty > available;
      });
      if (hasStockIssue) {
        setIsProcessing(false);
        setPayError('Rất tiếc, số lượng phòng còn trống vừa thay đổi. Vui lòng quay lại chọn phòng khác.');
        return;
      }

      const pmsConfirmed = Boolean(code && !hasStockIssue);
      const createdStatus = pmsConfirmed ? 'confirmed' : 'pending';
      setReservationResult({
        status: createdStatus,
        confirmationCode: pmsConfirmed ? code : null,
        idempotencyKey,
        payMethod,
        createdAt: new Date().toISOString()
      });

      const record = {
        code: pmsConfirmed ? code : `PEND-${code}`,
        status: createdStatus,
        paymentStatus: payMethod === 'property' ? 'pay_at_property' : 'paid',
        paymentLabel:
          payMethod === 'property'
            ? 'Thanh toán tại cơ sở'
            : payMethod === 'vnpay'
              ? 'VNPay QR / Ví điện tử'
              : 'Thẻ quốc tế (OnePay)',
        cancellable: payAtPropertyAllowed,
        cancelPolicy: payAtPropertyAllowed ? 'Hoàn hủy linh hoạt trước 24h' : 'Không hoàn hủy',
        guestName: formData.name || 'Khách hàng',
        guestEmail: formData.email || '',
        guestPhone: `${formData.phoneCode}${formData.phone || ''}`,
        hotelName: room.shortName,
        areaLabel: room.areaLabel,
        roomSummary: items
          ? items.map((it) => `${it.qty}× ${it.room.name} (${it.plan.name})`).join(', ')
          : `${qty}× ${room.name}`,
        checkinText: fmtShort(range[0]),
        checkoutText: fmtShort(range[1]),
        nights,
        total,
        addons: selectedAddons.map((a) => `${a.name} (${a.qty} ${a.unitLabel})`)
      };
      saveBookingRecord(record);
      trackFunnelEvent('booking_confirmed', {
        transaction_id: record.code,
        currency: 'VND',
        value: subtotalNum - discountNum,
        payment_method: payMethod
      });

      if (user && onAddNights) {
        onAddNights(nights * qty);
      }
      try {
        sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      } catch {
        // Ignore storage errors
      }
      setIsProcessing(false);
      setStep(3);
      window.scrollTo(0, 0);
    }, 650);
  };

  const copyBookingCode = () => {
    const refCode = reservationResult?.confirmationCode || code;
    navigator.clipboard?.writeText(refCode).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    });
  };
  const applyPromo = () => {
    const c = promo.trim().toUpperCase();
    if (c === 'JOI10' || c === '10') {
      setApplied(0.1);
      setPromoMsg('Áp dụng thành công — giảm 10%');
    } else {
      setApplied(null);
      setPromoMsg('Mã không hợp lệ');
    }
  };

  const addToCalendar = () => {
    const f = (d) => `${d.getFullYear()}${dd(d.getMonth() + 1)}${dd(d.getDate())}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:Đặt phòng ${room.name} - Joi Hospitality`,
      `DTSTART;VALUE=DATE:${f(range[0])}`,
      `DTEND;VALUE=DATE:${f(range[1])}`,
      `LOCATION:${room.areaLabel}`,
      `DESCRIPTION:Mã đặt phòng ${code} · Hotline: 076 346 1843`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'dat-phong-joi-hospitality.ics';
    a.click();
  };

  return (
    <div className="checkout">
      <header className="checkoutHead">
        <button type="button" onClick={back}>← Quay lại</button>
        <a className="logo" onClick={back} style={{ cursor: 'pointer' }}>
          <img src="/assets/images/joi-logo.png" alt="Joi Hospitality" className="be-logo-img" />
        </a>
        <div className="checkoutHeadRight">
          {step < 3 && (
            <span className={`holdTimer${holdSeconds <= 120 ? ' urgent' : ''}`}>
              <Clock /> Giữ phòng {holdMin}:{holdSec}
            </span>
          )}
          <span>Thanh toán an toàn</span>
        </div>
      </header>
      <div className="steps">
        {['Thông tin khách hàng', 'Thông tin thanh toán', 'Xác nhận đặt phòng'].map((x, i) => (
          <div key={x} className={step === i + 1 ? 'current' : step > i + 1 ? 'done' : ''}>
            <b>{i + 1}</b>
            <span>{x}</span>
          </div>
        ))}
      </div>
      <main className="checkoutMain">
        <div className="checkoutContent">
          <h1>
            {step === 1
              ? 'Hoàn tất đặt phòng của bạn'
              : step === 2
                ? 'Thông tin thanh toán'
                : 'Đặt phòng thành công!'}
          </h1>
          <p>
            {step < 3
              ? 'Kiểm tra kỹ mọi thứ đã ổn chưa? Tuyệt vời! Tiến hành bảo đảm chỗ ở của bạn cùng Joi Hospitality.'
              : ''}
          </p>
          {step === 1 ? (
            <>
              <div className="addonsBox">
                <div className="addonsHead">
                  <div>
                    <span className="eyebrow">DỊCH VỤ BỔ SUNG · VŨNG TÀU</span>
                    <h2>Nâng tầm kỳ nghỉ của bạn</h2>
                  </div>
                  <button
                    type="button"
                    className="addonsSkipBtn"
                    onClick={() => guestFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  >
                    Bỏ qua, điền thông tin →
                  </button>
                </div>
                <div className="addonsList">
                  {availableAddons.map((addon) => {
                    const picked = selectedAddons.find((a) => a.id === addon.id);
                    const addonQty = picked?.qty || 0;
                    return (
                      <div className={`addonCard${addonQty > 0 ? ' added' : ''}`} key={addon.id}>
                        <Pic src={addon.img} className="addonThumb" />
                        <div className="addonInfo">
                          <div className="addonTitleRow">
                            <strong>{addon.name}</strong>
                            <span className="addonTag">{addon.tag}</span>
                          </div>
                          <p>{addon.desc}</p>
                        </div>
                        <div className="addonPriceCol">
                          <b>{toVnd(addon.price)} VNĐ</b>
                          <small>/ {addon.unitLabel}</small>
                        </div>
                        <div className="addonAction">
                          {addonQty === 0 ? (
                            <button
                              type="button"
                              className="addonAddBtn"
                              onClick={() => updateAddon(addon, 1)}
                            >
                              + Thêm
                            </button>
                          ) : (
                            <div className="qtyStepper rpStepper">
                              <button type="button" onClick={() => updateAddon(addon, -1)}>
                                <Minus />
                              </button>
                              <b>{addonQty}</b>
                              <button type="button" onClick={() => updateAddon(addon, 1)}>
                                <Plus />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form className="guestForm" ref={guestFormRef} onSubmit={submit} noValidate>
                <div className="guestFormTop">
                  <div>
                    <h2>Thông tin liên hệ (Guest Checkout)</h2>
                    <p>Đặt phòng nhanh không cần đăng ký tài khoản. Dữ liệu được tự động lưu tạm trong phiên.</p>
                  </div>
                  {!user && <span className="guestBadge">Đặt nhanh không cần tài khoản</span>}
                </div>

                <label className="wide">
                  Họ và tên *
                  <input
                    name="name"
                    required
                    placeholder="Nhập họ và tên"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    className={fieldError('name') ? 'invalid' : ''}
                  />
                  {fieldError('name') ? (
                    <small className="fieldError">{fieldError('name')}</small>
                  ) : (
                    <small>Họ tên đầy đủ như ghi trên hộ chiếu hoặc căn cước công dân.</small>
                  )}
                </label>

                <label>
                  Địa chỉ email *
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="Nhập email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    className={fieldError('email') ? 'invalid' : ''}
                  />
                  {fieldError('email') ? (
                    <small className="fieldError">{fieldError('email')}</small>
                  ) : (
                    <small>Xác nhận đặt phòng sẽ được gửi đến email này.</small>
                  )}
                </label>

                <label>
                  Số điện thoại *
                  <div className={`phone${fieldError('phone') ? ' invalid' : ''}`}>
                    <select
                      aria-label="Mã vùng"
                      value={formData.phoneCode}
                      onChange={(e) => updateField('phoneCode', e.target.value)}
                    >
                      {PHONE_CODES.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                    <input
                      name="phone"
                      required
                      placeholder="076 346 1843"
                      value={formData.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                    />
                  </div>
                  {fieldError('phone') ? (
                    <small className="fieldError">{fieldError('phone')}</small>
                  ) : (
                    <small>Liên hệ khi nhận phòng hoặc thay đổi lịch trình.</small>
                  )}
                </label>

                <label>
                  Quốc tịch
                  <select
                    name="nationality"
                    value={formData.nationality}
                    onChange={(e) => updateField('nationality', e.target.value)}
                  >
                    {NATIONALITIES.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Giờ đến dự kiến
                  <select
                    name="arrivalTime"
                    value={formData.arrivalTime}
                    onChange={(e) => updateField('arrivalTime', e.target.value)}
                  >
                    {['Trước 14:00 (hỗ trợ nếu trống)', '14:00 - 16:00', '16:00 - 18:00', '18:00 - 21:00', 'Sau 21:00'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </label>

                <div className="wide checkRow">
                  <label className="checkLabel">
                    <input
                      type="checkbox"
                      checked={formData.forOther}
                      onChange={(e) => updateField('forOther', e.target.checked)}
                    />
                    <span>Tôi đặt phòng cho người khác</span>
                  </label>
                </div>

                {formData.forOther && (
                  <>
                    <label>
                      Họ tên khách lưu trú
                      <input
                        name="otherName"
                        placeholder="Nhập tên người nhận phòng"
                        value={formData.otherName}
                        onChange={(e) => updateField('otherName', e.target.value)}
                      />
                    </label>
                    <label>
                      SĐT khách lưu trú
                      <input
                        name="otherPhone"
                        placeholder="Số điện thoại người nhận phòng"
                        value={formData.otherPhone}
                        onChange={(e) => updateField('otherPhone', e.target.value)}
                      />
                    </label>
                  </>
                )}

                <div className="wide">
                  <span className="fieldLabel">Yêu cầu đặc biệt</span>
                  <div className="specialTags">
                    {SPECIAL_TAGS.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        className={`specialTagBtn${formData.notes.includes(tag) ? ' on' : ''}`}
                        onClick={() => toggleNoteTag(tag)}
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>
                  <textarea
                    name="notes"
                    placeholder="Ghi chú thêm về giường đôi/đơn, giờ nhận phòng..."
                    value={formData.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                  />
                </div>

                <div className="wide vatToggleBox">
                  <label className="checkLabel">
                    <input
                      type="checkbox"
                      checked={formData.needVat}
                      onChange={(e) => updateField('needVat', e.target.checked)}
                    />
                    <FileText />
                    <span>Yêu cầu xuất hóa đơn VAT (Hóa đơn đỏ)</span>
                  </label>

                  {formData.needVat && (
                    <div className="vatFields">
                      <label>
                        Tên công ty / Đơn vị *
                        <input
                          name="vatCompany"
                          placeholder="VD: Công ty TNHH Joi Hospitality"
                          value={formData.vatCompany}
                          onChange={(e) => updateField('vatCompany', e.target.value)}
                          onBlur={() => setTouched((t) => ({ ...t, vatCompany: true }))}
                          className={fieldError('vatCompany') ? 'invalid' : ''}
                        />
                        {fieldError('vatCompany') && <small className="fieldError">{fieldError('vatCompany')}</small>}
                      </label>
                      <label>
                        Mã số thuế *
                        <input
                          name="vatTaxId"
                          placeholder="10 hoặc 13 chữ số"
                          value={formData.vatTaxId}
                          onChange={(e) => updateField('vatTaxId', e.target.value)}
                          onBlur={() => setTouched((t) => ({ ...t, vatTaxId: true }))}
                          className={fieldError('vatTaxId') ? 'invalid' : ''}
                        />
                        {fieldError('vatTaxId') && <small className="fieldError">{fieldError('vatTaxId')}</small>}
                      </label>
                      <label className="wide">
                        Địa chỉ xuất hóa đơn *
                        <input
                          name="vatAddress"
                          placeholder="Địa chỉ đăng ký kinh doanh"
                          value={formData.vatAddress}
                          onChange={(e) => updateField('vatAddress', e.target.value)}
                          onBlur={() => setTouched((t) => ({ ...t, vatAddress: true }))}
                          className={fieldError('vatAddress') ? 'invalid' : ''}
                        />
                        {fieldError('vatAddress') && <small className="fieldError">{fieldError('vatAddress')}</small>}
                      </label>
                    </div>
                  )}
                </div>

                <button type="submit" className="continue">Tiếp tục thanh toán</button>
              </form>
            </>
          ) : step === 2 ? (
            <div className="paymentBox">
              <div className="payHeadRow">
                <div>
                  <h2>Chọn phương thức thanh toán</h2>
                  <p className="paySub">Phương thức khả dụng được lọc theo điều kiện gói giá bạn đã chọn.</p>
                </div>
                <span className="sslBadge">
                  <Lock /> Bảo mật SSL 256-bit
                </span>
              </div>

              <div className="payMethodList">
                <label className={`payMethodCard${payMethod === 'card' ? ' selected' : ''}`}>
                  <div className="payMethodLeft">
                    <input
                      type="radio"
                      name="pay"
                      checked={payMethod === 'card'}
                      onChange={() => setPayMethod('card')}
                    />
                    <CreditCard />
                    <div>
                      <strong>Thẻ quốc tế (Visa / Mastercard / JCB)</strong>
                      <small>Xác nhận tức thì qua cổng thanh toán OnePay / Stripe</small>
                    </div>
                  </div>
                  <div className="payLogos">
                    <span>VISA</span>
                    <span>MC</span>
                    <span>JCB</span>
                  </div>
                </label>

                {payMethod === 'card' && (
                  <div className="cardFields">
                    <input
                      placeholder="Số thẻ (VD: 4111 2222 3333 4444)"
                      value={cardInfo.number}
                      onChange={(e) => setCardInfo((c) => ({ ...c, number: e.target.value }))}
                    />
                    <input
                      placeholder="MM / YY"
                      value={cardInfo.expiry}
                      onChange={(e) => setCardInfo((c) => ({ ...c, expiry: e.target.value }))}
                    />
                    <input
                      placeholder="CVV"
                      type="password"
                      maxLength={4}
                      value={cardInfo.cvv}
                      onChange={(e) => setCardInfo((c) => ({ ...c, cvv: e.target.value }))}
                    />
                  </div>
                )}

                <label className={`payMethodCard${payMethod === 'vnpay' ? ' selected' : ''}`}>
                  <div className="payMethodLeft">
                    <input
                      type="radio"
                      name="pay"
                      checked={payMethod === 'vnpay'}
                      onChange={() => setPayMethod('vnpay')}
                    />
                    <QrCode />
                    <div>
                      <strong>VNPay QR / Thẻ nội địa ATM / Ví điện tử</strong>
                      <small>Quét mã QR ngân hàng, MoMo, ZaloPay hoặc Payoo</small>
                    </div>
                  </div>
                  <div className="payLogos">
                    <span>VNPAY</span>
                    <span>MoMo</span>
                    <span>ZaloPay</span>
                  </div>
                </label>

                {payMethod === 'vnpay' && (
                  <div className="payGatewayNote">
                    <Smartphone />
                    <span>
                      Sau khi bấm xác nhận, hệ thống sẽ tạo phiên thanh toán QR an toàn qua cổng VNPay / Ví điện tử và đồng bộ mã đặt phòng từ PMS.
                    </span>
                  </div>
                )}

                <label
                  className={`payMethodCard${payMethod === 'property' ? ' selected' : ''}${
                    !payAtPropertyAllowed ? ' disabled' : ''
                  }`}
                >
                  <div className="payMethodLeft">
                    <input
                      type="radio"
                      name="pay"
                      disabled={!payAtPropertyAllowed}
                      checked={payMethod === 'property'}
                      onChange={() => payAtPropertyAllowed && setPayMethod('property')}
                    />
                    <Building2 />
                    <div>
                      <strong>Thanh toán tại cơ sở lưu trú (Pay at Property)</strong>
                      <small>
                        {payAtPropertyAllowed
                          ? 'Thanh toán bằng tiền mặt hoặc thẻ khi làm thủ tục nhận phòng.'
                          : 'Không khả dụng cho gói Giá Tiết Kiệm (Không hoàn hủy).'}
                      </small>
                    </div>
                  </div>
                  <div className="payLogos">
                    <span>Tại quầy</span>
                  </div>
                </label>
              </div>

              <div className="promoBox">
                <Tag />
                <input
                  placeholder="Mã giảm giá (thử JOI10)"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                />
                <button type="button" onClick={applyPromo}>Áp dụng</button>
              </div>
              {promoMsg && <small className={`promoMsg${applied ? ' ok' : ' err'}`}>{promoMsg}</small>}
              {payError && (
                <div className="payErrorAlert">
                  <span>{payError}</span>
                  <button type="button" onClick={() => setPayError('')}>Thử lại</button>
                </div>
              )}

              <div className="payActionRow">
                <button type="button" className="payBackBtn" onClick={() => setStep(1)} disabled={isProcessing}>
                  ← Sửa thông tin
                </button>
                <button
                  type="button"
                  className="continue"
                  disabled={isProcessing}
                  onClick={handleConfirmPayment}
                >
                  {isProcessing ? 'Đang xác thực giá & tồn phòng...' : `Xác nhận thanh toán · ${total} VNĐ`}
                </button>
              </div>
            </div>
          ) : (
            <div className="confirmBox">
              <div className={`confirmStatusBadge ${reservationResult?.status === 'pending' ? 'pending' : 'confirmed'}`}>
                <CheckCircle />
                <span>
                  {reservationResult?.status === 'pending'
                    ? 'Booking Pending Confirmation'
                    : 'Confirmed · Đã xác nhận từ PMS'}
                </span>
              </div>

              <h2>
                {reservationResult?.status === 'pending'
                  ? `Đặt phòng đang chờ đồng bộ, ${formData.name || 'bạn'}!`
                  : `Cảm ơn ${formData.name || 'bạn'}!`}
              </h2>
              <p>
                {reservationResult?.status === 'pending'
                  ? 'Thanh toán đã được ghi nhận. Hệ thống PMS đang đồng bộ mã xác nhận và sẽ gửi email trong ít phút tới.'
                  : 'Đặt phòng tại Joi Hospitality đã được xác nhận. Chi tiết đặt phòng đã được gửi đến'}{' '}
                <b>{formData.email || 'email của bạn'}</b>.
              </p>

              <div className="confirmCode">
                <div>
                  <span>Mã đặt phòng (Booking Reference)</span>
                  <b>{reservationResult?.confirmationCode || code}</b>
                </div>
                <button type="button" className="copyCodeBtn" onClick={copyBookingCode}>
                  {copiedCode ? <Check /> : <Copy />}
                  {copiedCode ? 'Đã sao chép' : 'Copy'}
                </button>
              </div>

              <div className="confirmStayCard">
                <div>
                  <small>Cơ sở lưu trú</small>
                  <strong>{room.shortName}</strong>
                  <span>{room.areaLabel}</span>
                </div>
                <div>
                  <small>Nhận / Trả phòng</small>
                  <strong>{fmtShort(range[0])} → {fmtShort(range[1])}</strong>
                  <span>{nights} đêm · {qty} phòng · {guests[1]} người lớn</span>
                </div>
                <div>
                  <small>Tổng thanh toán</small>
                  <strong>{total} VNĐ</strong>
                  <span>
                    {payMethod === 'property'
                      ? 'Thanh toán tại cơ sở lưu trú'
                      : payMethod === 'vnpay'
                        ? 'VNPay QR / Ví điện tử'
                        : 'Thẻ quốc tế (OnePay)'}
                  </span>
                </div>
              </div>

              <div className="confirmActions">
                <a
                  className="mapsDirectionBtn"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${room.shortName} ${room.areaLabel} Vung Tau`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin /> Chỉ đường Google Maps
                </a>
                <button type="button" onClick={addToCalendar}>
                  <CalendarPlus /> Thêm vào lịch
                </button>
                <button type="button" onClick={() => setShowEmailPreview(true)}>
                  <FileText /> Xem Email xác nhận (VI/EN)
                </button>
                <button type="button" onClick={() => window.print()}>
                  <Printer /> In / Lưu xác nhận
                </button>
              </div>

              <button type="button" className="continue" onClick={back}>
                Về trang đặt phòng
              </button>

              {showEmailPreview &&
                createPortal(
                  <div className="bellhop-be-root">
                    <EmailTemplateModal
                      defaultLang={lang}
                      booking={{
                        code: reservationResult?.confirmationCode || code,
                        status: reservationResult?.status || 'confirmed',
                        paymentStatus: payMethod === 'property' ? 'pay_at_property' : 'paid',
                        paymentLabel:
                          payMethod === 'property'
                            ? 'Thanh toán tại cơ sở'
                            : payMethod === 'vnpay'
                              ? 'VNPay QR / Ví điện tử'
                              : 'Thẻ quốc tế (OnePay)',
                        cancellable: payAtPropertyAllowed,
                        cancelPolicy: payAtPropertyAllowed ? 'Hoàn hủy linh hoạt trước 24h' : 'Không hoàn hủy',
                        guestName: formData.name || 'Khách hàng',
                        guestEmail: formData.email || '',
                        guestPhone: `${formData.phoneCode}${formData.phone || ''}`,
                        hotelName: room.shortName,
                        areaLabel: room.areaLabel,
                        roomSummary: items
                          ? items.map((it) => `${it.qty}× ${it.room.name} (${it.plan.name})`).join(', ')
                          : `${qty}× ${room.name}`,
                        checkinText: fmtShort(range[0]),
                        checkoutText: fmtShort(range[1]),
                        nights,
                        total
                      }}
                      close={() => setShowEmailPreview(false)}
                    />
                  </div>,
                  document.body
                )}
            </div>
          )}
        </div>
        <BookingSummary
          room={room}
          range={range}
          guests={guests}
          nights={nights}
          subtotal={subtotal}
          discount={discount}
          promoCode={applied ? 'JOI10' : null}
          addons={selectedAddons}
          childSurcharge={childSurcharge}
          total={total}
          back={back}
          hideBack={step === 3}
        />
      </main>
    </div>
  );
}

function HotelImageGrid({ open }) {
  const small = [
    '/assets/images/brand-boutique.jpg',
    '/assets/images/brand-hotel.jpg',
    '/assets/images/brand-home.jpg',
    '/assets/images/brand-partner.jpg',
    '/assets/images/exp-boutique.jpg'
  ];
  return (
    <div className="hotelMosaic" onClick={open}>
      <div className="mosaicTop">
        <Pic src="/assets/images/banner-1.jpg" />
        <Pic src="/assets/images/banner-2.jpg" />
        <Pic src="/assets/images/banner-3.jpg" />
      </div>
      <div className="mosaicStrip">
        {small.map((src, i) => (
          <Pic key={src} src={src} className={i === 4 ? 'last' : ''} />
        ))}
      </div>
      <button type="button">▧ &nbsp; Xem 6+ ảnh</button>
    </div>
  );
}

function PhotoGallery({ close }) {
  const [category, setCategory] = useState('Tất cả');
  const cats = [
    ['Tất cả', '/assets/images/banner-1.jpg', '6'],
    ['Joi Boutique', '/assets/images/brand-boutique.jpg', '2'],
    ['Joi Hotel', '/assets/images/brand-hotel.jpg', '2'],
    ['Joi Home', '/assets/images/brand-home.jpg', '1'],
    ['Joi Partner', '/assets/images/brand-partner.jpg', '1']
  ];
  const visiblePics =
    category === 'Tất cả' ? JOI_GALLERY : JOI_GALLERY.filter((p) => p.cat === category);

  return (
    <Modal close={close} cls="photoGallery gridGallery">
      <h2>Joi Hospitality Collection</h2>
      <div className="galleryCats">
        {cats.map(([c, src, n]) => (
          <button
            key={c}
            type="button"
            className={category === c ? 'active' : ''}
            onClick={() => setCategory(c)}
          >
            <Pic src={src} />
            <span>{c} ({n})</span>
          </button>
        ))}
      </div>
      <div className="fullPhotoGrid">
        {visiblePics.map((p, i) => (
          <Pic key={p.src} src={p.src} className={i === 0 ? 'tall' : ''} />
        ))}
      </div>
    </Modal>
  );
}

function PolicyItem({ q, a, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className={`policyItem${open ? ' open' : ''}`}>
      <button type="button" onClick={() => setOpen(!open)}>
        <span>{q}</span>
        <ChevronDown />
      </button>
      {open && <p>{a}</p>}
    </div>
  );
}

const parseInitialRange = (initialSearch) => {
  if (initialSearch?.checkin && initialSearch?.checkout) {
    const a = new Date(initialSearch.checkin);
    const b = new Date(initialSearch.checkout);
    if (!Number.isNaN(+a) && !Number.isNaN(+b) && b > a) {
      return [a, b];
    }
  }
  const tomorrow = new Date(ANCHOR);
  tomorrow.setDate(ANCHOR.getDate() + 1);
  const checkout = new Date(ANCHOR);
  checkout.setDate(ANCHOR.getDate() + 3);
  return [tomorrow, checkout];
};

export default function BookingEnginePage({ initialSearch, user, onAddNights, onBackHome, lang = 'vi' }) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [checkout, setCheckout] = useState(null);
  const [range, setRange] = useState(() => parseInitialRange(initialSearch));
  const [guests, setGuests] = useState(() => [
    initialSearch?.rooms || 1,
    initialSearch?.adults || initialSearch?.totalGuests || 2,
    initialSearch?.children || 0
  ]);
  const [sort, setSort] = useState('default');
  const [cart, setCart] = useState([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [promoInput, setPromoInput] = useState(() => initialSearch?.promoCode || '');
  const [appliedPromo, setAppliedPromo] = useState(() => {
    const c = (initialSearch?.promoCode || '').trim().toUpperCase();
    return c === 'JOI10' || c === '10' ? c : '';
  });
  const [promoFeedback, setPromoFeedback] = useState('');

  useEffect(() => {
    trackFunnelEvent('page_view', { page: 'booking_engine', lang });
  }, [lang]);

  useEffect(() => {
    const checkinISO = toLocalISO(range[0]);
    const checkoutISO = toLocalISO(range[1]);
    saveSearchState({
      checkin: checkinISO,
      checkout: checkoutISO,
      rooms: guests[0],
      adults: guests[1],
      children: guests[2],
      promoCode: appliedPromo
    });
    try {
      const qs = new URLSearchParams(window.location.search);
      qs.set('checkin', checkinISO);
      qs.set('checkout', checkoutISO);
      qs.set('adults', String(guests[1]));
      qs.set('children', String(guests[2]));
      qs.set('rooms', String(guests[0]));
      if (appliedPromo) qs.set('promo', appliedPromo);
      else qs.delete('promo');
      window.history.replaceState(null, '', `${window.location.pathname}?${qs.toString()}`);
    } catch {
      // Ignore history errors
    }
    trackFunnelEvent('search_availability', {
      checkin: checkinISO,
      checkout: checkoutISO,
      adults: guests[1],
      children: guests[2]
    });
    setIsLoadingRooms(true);
    const t = setTimeout(() => setIsLoadingRooms(false), 260);
    return () => clearTimeout(t);
  }, [range, guests, appliedPromo]);

  const nights = nightsBetween(range[0], range[1]);
  const promoRate = appliedPromo === 'JOI10' || appliedPromo === '10' ? 0.1 : 0;
  const childAges = initialSearch?.childAges || [];
  const childSurcharge = calculateChildSurcharge(childAges, nights);

  const handleApplySidebarPromo = () => {
    const c = promoInput.trim().toUpperCase();
    if (!c) {
      setAppliedPromo('');
      setPromoFeedback('');
      return;
    }
    if (c === 'JOI10' || c === '10') {
      setAppliedPromo(c);
      setPromoFeedback('Đã áp dụng mã giảm 10%');
    } else {
      setAppliedPromo('');
      setPromoFeedback('Mã không hợp lệ (thử JOI10)');
    }
  };

  const updateCart = (roomObj, planObj, delta) => {
    const key = `${roomObj.id}__${planObj.id}`;
    if (delta > 0) {
      trackFunnelEvent('select_room_rate', {
        room_id: roomObj.id,
        room_name: roomObj.name,
        rate_plan: planObj.id,
        price: planObj.finalNightly
      });
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (!existing) {
        if (delta <= 0) return prev;
        return [...prev, { key, room: roomObj, plan: planObj, qty: delta }];
      }
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) return prev.filter((c) => c.key !== key);
      return prev.map((c) => (c.key === key ? { ...c, qty: nextQty } : c));
    });
  };

  const shiftDatesTwoDays = () => {
    setRange(([s, e]) => [addDays(s, 2), addDays(e, 2)]);
  };

  const cartTotalRooms = cart.reduce((s, c) => s + c.qty, 0);
  const cartRoomsAmount = cart.reduce(
    (s, c) => s + Math.round((c.plan.baseNightly ?? c.plan.finalNightly) * (1 - promoRate)) * c.qty * nights,
    0
  );
  const cartTotalAmount = cartRoomsAmount + (cart.length > 0 ? childSurcharge : 0);

  const jumpToRoom = (roomId) => {
    const el = document.getElementById(`room-${roomId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const goTo = (k) => {
    const el = document.getElementById(k);
    if (!el) return;
    const a = document.createElement('a');
    a.href = `#${k}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const orderedRooms = React.useMemo(() => {
    const sorted = sortRooms(rooms, sort);
    if (sort !== 'default') return sorted;
    const cat = initialSearch?.category;
    const dest = initialSearch?.destination;
    if ((!cat || cat === 'all') && (!dest || dest === 'all')) return sorted;
    return [...sorted].sort((a, b) => {
      const aMatch = (cat && cat !== 'all' && a.category === cat) || (dest && dest !== 'all' && (a.areaKey === dest || a.cityKey === dest));
      const bMatch = (cat && cat !== 'all' && b.category === cat) || (dest && dest !== 'all' && (b.areaKey === dest || b.cityKey === dest));
      return Number(bMatch) - Number(aMatch);
    });
  }, [sort, initialSearch]);

  return (
    <div className="bellhop-be-root">
      {checkout ? (
        <Checkout
          room={checkout}
          range={range}
          guests={guests}
          user={user}
          onAddNights={onAddNights}
          initialPromo={appliedPromo}
          childAges={childAges}
          lang={lang}
          back={() => setCheckout(null)}
        />
      ) : (
        <>
          <header className="siteHeader">
            <div className="brandWrap">
              {onBackHome && (
                <button type="button" className="backHomeBtn" onClick={onBackHome}>
                  ← Trang chủ
                </button>
              )}
              <a className="logo" onClick={onBackHome} style={{ cursor: 'pointer' }}>
                <img src="/assets/images/joi-logo.png" alt="Joi Hospitality" className="be-logo-img" />
              </a>
              <p></p>
            </div>
            <nav className="topNav">
              {[
                ['about', 'Giới thiệu'],
                ['rooms', 'Phòng'],
                ['policies', 'Chính sách'],
                ['location', 'Vị trí']
              ].map(([k, v]) => (
                <a
                  href={`#${k}`}
                  key={k}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(k);
                  }}
                >
                  {v}
                </a>
              ))}
              <button
                type="button"
                className="navManageBtn"
                onClick={() => setManageOpen(true)}
              >
                Tra cứu đặt phòng
              </button>
            </nav>
            <div className="siteHeaderActions">
              <button
                type="button"
                className="headerManageBtn"
                onClick={() => setManageOpen(true)}
              >
                Tra cứu
              </button>
              <button type="button" className="headerCta" onClick={() => goTo('rooms')}>
                Đặt ngay
              </button>
            </div>
          </header>

          <SearchBar range={range} setRange={setRange} guests={guests} setGuests={setGuests} />

          <main className="bookingPage">
            <section id="about" className="about hotelIntro">
              <HotelImageGrid open={() => setGalleryOpen(true)} />
              <div className="introCopy">
                <span className="eyebrow">JOI HOSPITALITY COLLECTION · VŨNG TÀU</span>
                <h2>Joi Hospitality Collection</h2>
                <div className="stars">★ ★ ★ ★ ★</div>
                <p className="hotelAddress">
                  <MapPin />
                  Bãi Trước, Bãi Sau &amp; Trung Tâm, TP. Vũng Tàu ·{' '}
                  <button type="button" className="linkBtn" onClick={() => goTo('location')}>
                    Xem trên bản đồ
                  </button>
                </p>
                <b className="bestPrice">✦ Giá tốt nhất trên website chính thức</b>
                <p>Joi Hospitality — “Chúng tôi tin rằng trải nghiệm lưu trú tốt bắt đầu từ cảm xúc”.</p>
                <p>
                  <b>📍 Hệ sinh thái lưu trú Joi</b>
                  <br />
                  Kết nối các dòng thương hiệu Joi Boutique, Joi Hotel, Joi Home và Joi Partner tại TP. Vũng Tàu.
                  <br />
                  Không gian tinh tế, vị trí thuận tiện và đội ngũ tận tâm 24/7.
                  {more && (
                    <>
                      {' '}
                      Mạng lưới 07 điểm đến với hơn 350 phòng nghỉ, từ suite hướng biển hoàng hôn Bãi Trước, phòng chiếu phim riêng tư Bãi Sau đến biệt thự vườn và khách sạn trung tâm.
                    </>
                  )}
                </p>
                <button type="button" className="readMore" onClick={() => setMore(!more)}>
                  {more ? 'Thu gọn' : 'Xem thêm'}
                </button>
              </div>
              <div className="amenities">
                <h3>Tiện nghi nổi bật</h3>
                <div>
                  {[
                    [MapPin, 'Trung tâm & Ven biển'],
                    [Utensils, 'Bếp & Minibar riêng'],
                    [Wifi, 'Wifi tốc độ cao'],
                    [ShieldCheck, 'An ninh & Lễ tân 24/7'],
                    [Dumbbell, 'Bãi đỗ xe miễn phí'],
                    [Bath, 'Bồn tắm & Hồ bơi']
                  ].map(([Icon, text]) => (
                    <span key={text}>
                      <Icon />
                      {text}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section id="rooms" className="booking">
              <div className="roomsHead">
                <div>
                  <span className="eyebrow">TÌM KHÔNG GIAN CỦA BẠN</span>
                  <h2>Lựa chọn phòng</h2>
                </div>
                <div className="sortBar">
                  <ArrowUpDown />
                  <label>Sắp xếp</label>
                  {[
                    ['default', 'Mặc định'],
                    ['asc', 'Giá thấp → cao'],
                    ['desc', 'Giá cao → thấp']
                  ].map(([k, v]) => (
                    <button
                      key={k}
                      type="button"
                      className={sort === k ? 'active' : ''}
                      onClick={() => setSort(k)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bookingRoomsLayout">
                <div className="bookingRoomsCol">
                  {isLoadingRooms ? (
                    [0, 1].map((sk) => (
                      <div className="roomSkeleton" key={sk} aria-hidden="true">
                        <div className="skImg" />
                        <div className="skLines">
                          <div className="skLine w60" />
                          <div className="skLine w90" />
                          <div className="skLine w40" />
                        </div>
                      </div>
                    ))
                  ) : (
                    orderedRooms.map((r, idx) => {
                    const guestCount = guests[1] + guests[2];
                    const nearbyAlt = orderedRooms.find(
                      (cand) =>
                        cand.id !== r.id &&
                        cand.price &&
                        cand.left > 0 &&
                        cand.cap >= guestCount &&
                        (cand.areaKey === r.areaKey || cand.cityKey === r.cityKey)
                    ) || orderedRooms.find((cand) => cand.id !== r.id && cand.price && cand.left > 0 && cand.cap >= guestCount);
                    return (
                      <Reveal key={r.id} delay={Math.min(idx, 2) * 50}>
                        <Room
                          r={r}
                          guests={guests}
                          nights={nights}
                          promoRate={promoRate}
                          cart={cart}
                          onUpdateCart={updateCart}
                          onShiftDates={shiftDatesTwoDays}
                          nearbyAlt={nearbyAlt}
                          onJumpToRoom={jumpToRoom}
                          onQuickBook={(roomObj, planObj) => {
                            setCheckout({
                              ...roomObj,
                              qty: 1,
                              price: toVnd(planObj.finalNightly),
                              items: [{ key: `${roomObj.id}__${planObj.id}`, room: roomObj, plan: planObj, qty: 1 }]
                            });
                            window.scrollTo(0, 0);
                          }}
                        />
                      </Reveal>
                    );
                  })
                  )}
                </div>

                <aside className="bookingSummarySidebar" aria-label="Tóm tắt đặt phòng">
                  <div className="bssHead">
                    <span className="eyebrow">BOOKING SUMMARY</span>
                    <h3>Tóm tắt đặt phòng</h3>
                    <p>{fmtShort(range[0])} → {fmtShort(range[1])} ({nights} đêm)</p>
                    <p>{guests[1]} người lớn{guests[2] ? ` · ${guests[2]} trẻ em` : ''}</p>
                  </div>

                  {cart.length === 0 ? (
                    <div className="bssEmpty">
                      Chọn một hoặc nhiều hạng phòng / gói giá bên trái để thêm vào giỏ đặt phòng.
                    </div>
                  ) : (
                    <>
                      <div className="bssList">
                        {cart.map((item) => {
                          const effectiveNightly = Math.round((item.plan.baseNightly ?? item.plan.finalNightly) * (1 - promoRate));
                          return (
                            <div className="bssItem" key={item.key}>
                              <div>
                                <strong>({item.qty}×) {item.room.name}</strong>
                                <span>{item.plan.name}</span>
                                <em>{toVnd(effectiveNightly * item.qty * nights)} VNĐ</em>
                              </div>
                              <button
                                type="button"
                                className="bssRemove"
                                aria-label="Xóa"
                                onClick={() => updateCart(item.room, item.plan, -item.qty)}
                              >
                                <X />
                              </button>
                            </div>
                          );
                        })}
                        {childSurcharge > 0 && (
                          <div className="bssItem">
                            <div>
                              <strong>Phụ thu trẻ em</strong>
                              <span>{nights} đêm</span>
                              <em>{toVnd(childSurcharge)} VNĐ</em>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="bssPromo">
                        <input
                          type="text"
                          placeholder="Mã ưu đãi (VD: JOI10)"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                        />
                        <button type="button" onClick={handleApplySidebarPromo}>Áp dụng</button>
                      </div>
                      {promoFeedback && (
                        <small className={`bssPromoMsg${appliedPromo ? ' ok' : ' err'}`}>{promoFeedback}</small>
                      )}

                      <div className="bssTotal">
                        <span>
                          <b>Tổng cộng ({cartTotalRooms} phòng)</b>
                          <small>Đã gồm thuế &amp; phí</small>
                        </span>
                        <strong>{toVnd(cartTotalAmount)} VNĐ</strong>
                      </div>

                      <button
                        type="button"
                        className="bssCheckoutBtn"
                        onClick={() => {
                          trackFunnelEvent('begin_checkout', {
                            currency: 'VND',
                            value: cartTotalAmount,
                            rooms: cartTotalRooms
                          });
                          setCheckout({
                            ...cart[0].room,
                            qty: cartTotalRooms,
                            items: cart
                          });
                          window.scrollTo(0, 0);
                        }}
                      >
                        Tiếp tục đặt phòng →
                      </button>
                    </>
                  )}
                </aside>
              </div>
            </section>

            {cart.length > 0 && (
              <div className="beMobileCartBar">
                <div>
                  <span>{cartTotalRooms} phòng · {nights} đêm</span>
                  <strong>{toVnd(cartTotalAmount)} VNĐ</strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckout({
                      ...cart[0].room,
                      qty: cartTotalRooms,
                      items: cart
                    });
                    window.scrollTo(0, 0);
                  }}
                >
                  Tiếp tục đặt →
                </button>
              </div>
            )}

            <Reveal>
              <section id="location" className="location">
              <div>
                <span className="eyebrow">KHÁM PHÁ ĐIỂM ĐẾN</span>
                <h2>
                  Mọi trải nghiệm
                  <br />
                  chỉ cách vài bước chân
                </h2>
                <p>
                  Từ hệ thống Joi Hospitality tại Vũng Tàu, bạn dễ dàng chạm đến những điểm hẹn nổi tiếng nhất phố biển.
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Vung+Tau"
                  target="_blank"
                  rel="noreferrer"
                >
                  Xem thêm trên Google Maps <ChevronRight />
                </a>
                <iframe
                  className="mapEmbed"
                  title="Bản đồ vị trí Joi Hospitality"
                  loading="lazy"
                  src="https://maps.google.com/maps?q=Bai+Truoc+Vung+Tau&output=embed"
                />
              </div>
              <div className="places">
                {[
                  ['Bãi Trước Vũng Tàu', '0.2 km'],
                  ['Bến tàu Cánh Ngầm', '0.6 km'],
                  ['Ngọn Hải Đăng Vũng Tàu', '0.8 km'],
                  ['Bãi Sau (Thùy Vân)', '1.2 km'],
                  ['Tượng Chúa Kitô Vua', '1.8 km']
                ].map(([a, b], i) => (
                  <div key={a}>
                    <b>0{i + 1}</b>
                    <span>{a}</span>
                    <em>{b}</em>
                  </div>
                ))}
              </div>
            </section>
            </Reveal>

            <Reveal>
            <section id="policies" className="policies">
              <span className="eyebrow">CẦN BIẾT TRƯỚC KHI ĐẶT</span>
              <h2>Chính sách đặt phòng</h2>
              <div className="policyList">
                {[
                  [
                    'Nhận phòng & trả phòng',
                    'Nhận phòng từ 14:00, trả phòng trước 12:00. Hỗ trợ nhận phòng sớm hoặc trả phòng muộn tùy theo tình trạng phòng trống, vui lòng liên hệ trước.'
                  ],
                  [
                    'Chính sách hủy phòng',
                    'Miễn phí hủy hoặc đổi ngày trước 24 giờ so với thời gian nhận phòng. Hủy muộn hơn sẽ tính phí tương đương 1 đêm đầu tiên.'
                  ],
                  [
                    'Bãi đỗ xe & An ninh 24/7',
                    'Tất cả các chi nhánh thuộc hệ thống Joi Boutique, Joi Hotel và Joi Home đều có bãi đỗ xe máy và ô tô miễn phí ngay khuôn viên hoặc bãi liên kết, có bảo vệ trực 24/7.'
                  ],
                  [
                    'Phương thức thanh toán',
                    'Chấp nhận thẻ tín dụng, thẻ ghi nợ, chuyển khoản hoặc thanh toán trực tiếp tại khách sạn khi nhận phòng.'
                  ],
                  [
                    'Hỗ trợ & Doanh nghiệp',
                    'Hỗ trợ xuất hóa đơn VAT, ưu đãi hợp đồng doanh nghiệp và đặt phòng đoàn. Liên hệ hotline 076 346 1843 hoặc email salesb2b.joihospitality@gmail.com.'
                  ]
                ].map(([q, a], i) => (
                  <PolicyItem key={q} q={q} a={a} defaultOpen={i === 0} />
                ))}
              </div>
            </section>
            </Reveal>
          </main>

          <footer>
            <div className="footerCard">
              <a className="logo light" onClick={onBackHome}>
                JOI<span>HOSPITALITY</span>
              </a>
              <p>Chúng tôi tin rằng trải nghiệm lưu trú tốt bắt đầu từ cảm xúc.</p>
              <button
                type="button"
                className="shareBtn"
                onClick={() =>
                  navigator.share
                    ? navigator.share({ title: 'Joi Hospitality Collection', url: window.location.href })
                    : navigator.clipboard
                        .writeText(window.location.href)
                        .then(() => alert('Đã sao chép liên kết!'))
                }
              >
                <Share2 /> Chia sẻ trang này
              </button>
            </div>
            <div className="footerLinks">
              <div>
                <h4>Khám phá</h4>
                <a
                  href="#rooms"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo('rooms');
                  }}
                >
                  Phòng nổi bật
                </a>
                <a
                  href="#policies"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo('policies');
                  }}
                >
                  Chính sách đặt phòng
                </a>
                {onBackHome && (
                  <a
                    href="#home"
                    onClick={(e) => {
                      e.preventDefault();
                      onBackHome();
                    }}
                  >
                    Trang chủ Joi
                  </a>
                )}
              </div>
              <div>
                <h4>Liên hệ</h4>
                <span>Hotline: 076 346 1843</span>
                <span>Info.joihospitality@gmail.com</span>
                <span>salesb2b.joihospitality@gmail.com</span>
              </div>
            </div>
          </footer>

          {galleryOpen &&
            createPortal(
              <div className="bellhop-be-root">
                <PhotoGallery close={() => setGalleryOpen(false)} />
              </div>,
              document.body
            )}
          {manageOpen &&
            createPortal(
              <div className="bellhop-be-root">
                <ManageBookingModal close={() => setManageOpen(false)} />
              </div>,
              document.body
            )}
        </>
      )}
      <FloatingSupportWidget />
    </div>
  );
}

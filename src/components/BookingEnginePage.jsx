import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin, Wifi, Utensils, ShieldCheck, Dumbbell, BedDouble, Users, Maximize,
  Monitor, Bath, Sun, Plus, Minus, ChevronRight, X, Share2, CheckCircle,
  Heart, ArrowUpDown, ChevronDown, Printer, CalendarPlus, Tag, CreditCard
} from 'lucide-react';
import { DESTINATION_LISTINGS, getMemberTier } from '../data/joiData';
import Reveal from './Reveal';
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

function Room({ r, onBook, guests }) {
  const [detail, setDetail] = useState(false);
  const [fav, setFav] = useState(false);
  const [qty, setQty] = useState(1);
  const guestCount = guests[1] + guests[2];
  const over = guestCount > r.cap;
  const soldOut = !r.price || r.left === 0;
  const scarcity = r.left <= 1 ? 'Phòng cuối' : `Còn ${r.left} phòng`;
  return (
    <>
      <article className="room">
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
            {!soldOut && !over && (
              <div className="policyBlock">
                <b>Giá linh hoạt</b>
                <span><CreditCard /> Thanh toán trực tuyến hoặc tại quầy lễ tân khi nhận phòng.</span>
                <span>
                  <X /> Miễn phí hủy nếu hủy trước 24 giờ so với giờ nhận phòng. Hủy muộn hơn sẽ tính phí tương đương 1 đêm đầu tiên.
                </span>
              </div>
            )}
          </div>
          <div className="rate">
            {soldOut ? (
              <button type="button" className="sold">Hết phòng</button>
            ) : over ? (
              <div className="capWarn">
                <span>Vượt quá {r.cap} khách</span>
                <em>Giảm số khách hoặc chọn phòng khác</em>
              </div>
            ) : (
              <>
                <small>Chỉ từ</small>
                <strong>{r.price}</strong>
                <span>VNĐ / đêm</span>
                <em className="roomsLeft">{scarcity}</em>
                <div className="qtyStepper">
                  <button type="button" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}>
                    <Minus />
                  </button>
                  <b>{qty}</b>
                  <button type="button" disabled={qty >= r.left} onClick={() => setQty((q) => q + 1)}>
                    <Plus />
                  </button>
                </div>
                <div className="rateActions">
                  <button type="button" className="selectBtn" onClick={() => setDetail(true)}>
                    Xem chi tiết
                  </button>
                  <button type="button" className="bookBtn" onClick={() => onBook(r, qty)}>
                    Đặt phòng
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </article>
      {detail && (
        <RoomDetail
          r={r}
          close={() => setDetail(false)}
          onBook={(room) => onBook(room, 1)}
          guestCount={guestCount}
        />
      )}
    </>
  );
}

function BookingSummary({ room, range, guests, nights, subtotal, discount, promoCode, total, back }) {
  const qty = room.qty || 1;
  const scarcity = room.left <= 1 ? 'Phòng cuối' : `Còn ${room.left} phòng`;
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
          <b>({qty}x) {room.name}</b>
          <em>{scarcity}</em>
        </span>
        <button type="button" onClick={back}>Thay đổi</button>
      </div>
      <div className="total">
        <span>
          <b>Tổng tiền</b>
          <small>{qty} phòng, {nights} đêm</small>
        </span>
        <strong>{total} VNĐ</strong>
      </div>
      <div className="line">
        <b>Phòng</b>
        <span>{room.name} × {qty} phòng × {nights} đêm</span>
        <em>{subtotal} VNĐ</em>
      </div>
      {discount && (
        <div className="line discountLine">
          <span><Tag /> Mã {promoCode}</span>
          <em>-{discount} VNĐ</em>
        </div>
      )}
    </aside>
  );
}

function Checkout({ room, range, guests, user, onAddNights, back }) {
  const [forMe, setForMe] = useState(true);
  const [step, setStep] = useState(1);
  const [guest, setGuest] = useState({ name: user?.name || '', email: user?.email || '' });
  const [code] = useState(() => `JOI${Math.floor(100000 + Math.random() * 900000)}`);
  const [promo, setPromo] = useState('');
  const [applied, setApplied] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');

  const tierInfo = user ? getMemberTier(user.nightsStayed || 0) : null;
  const memberDisc = tierInfo ? tierInfo.current.discount : 0;
  const nights = nightsBetween(range[0], range[1]);
  const qty = room.qty || 1;
  const subtotalNum = toNum(room.price) * nights * qty;
  const totalRate = Math.min(0.35, memberDisc + (applied || 0));
  const discountNum = totalRate ? Math.round(subtotalNum * totalRate) : 0;
  const subtotal = toVnd(subtotalNum);
  const discount = discountNum ? toVnd(discountNum) : null;
  const total = toVnd(subtotalNum - discountNum);

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    setGuest({ name: f.get('name'), email: f.get('email') });
    setStep(2);
    window.scrollTo(0, 0);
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
        <span>Thanh toán an toàn</span>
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
            <form className="guestForm" onSubmit={submit}>
              <div className="bookingFor">
                <b>Tôi đang đặt phòng cho</b>
                <button type="button" className={forMe ? 'active' : ''} onClick={() => setForMe(true)}>
                  Bản thân
                </button>
                <button type="button" className={!forMe ? 'active' : ''} onClick={() => setForMe(false)}>
                  Người khác
                </button>
              </div>
              <hr />
              <h2>Thông tin liên hệ</h2>
              <p>Vui lòng điền đầy đủ các trường thông tin để nhận xác nhận đặt phòng qua email.</p>
              <label className="wide">
                Họ và tên *
                <input name="name" required placeholder="Nhập họ và tên" />
                <small>Họ tên đầy đủ như ghi trên hộ chiếu hoặc căn cước công dân.</small>
              </label>
              <label>
                Địa chỉ email *
                <input name="email" type="email" required placeholder="Nhập email" />
                <small>Thông tin đặt phòng sẽ được gửi đến email này.</small>
              </label>
              <label>
                Số điện thoại *
                <div className="phone">
                  <span>+84⌄</span>
                  <input name="phone" required placeholder="000 000 000" />
                </div>
                <small>Ví dụ: 076 346 1843</small>
              </label>
              <label className="wide">
                Yêu cầu đặc biệt
                <textarea name="notes" placeholder="Thời gian đến, yêu cầu về phòng..." />
              </label>
              <button type="submit" className="continue">Tiếp tục thanh toán</button>
            </form>
          ) : step === 2 ? (
            <div className="paymentBox">
              <h2>Chọn phương thức thanh toán</h2>
              <label>
                <input type="radio" defaultChecked name="pay" /> Thẻ tín dụng / thẻ ghi nợ
              </label>
              <label>
                <input type="radio" name="pay" /> Thanh toán tại khách sạn
              </label>
              <div className="cardFields">
                <input placeholder="Số thẻ" />
                <input placeholder="MM / YY" />
                <input placeholder="CVV" />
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
              <button
                type="button"
                className="continue"
                onClick={() => {
                  if (user && onAddNights) {
                    onAddNights(nights * qty);
                  }
                  setStep(3);
                }}
              >
                Xác nhận thanh toán
              </button>
            </div>
          ) : (
            <div className="confirmBox">
              <CheckCircle />
              <h2>Cảm ơn {guest.name || 'bạn'}!</h2>
              <p>
                Đặt phòng tại Joi Hospitality đã được xác nhận. Chi tiết đã được gửi đến{' '}
                <b>{guest.email || 'email của bạn'}</b>.
              </p>
              <div className="confirmCode">
                <span>Mã đặt phòng</span>
                <b>{code}</b>
              </div>
              <div className="confirmActions">
                <button type="button" onClick={addToCalendar}>
                  <CalendarPlus /> Thêm vào lịch
                </button>
                <button type="button" onClick={() => window.print()}>
                  <Printer /> In xác nhận
                </button>
              </div>
              <button type="button" className="continue" onClick={back}>
                Về trang đặt phòng
              </button>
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
          total={total}
          back={back}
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

export default function BookingEnginePage({ initialSearch, user, onAddNights, onBackHome }) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [checkout, setCheckout] = useState(null);
  const [range, setRange] = useState(() => parseInitialRange(initialSearch));
  const [guests, setGuests] = useState(() => [
    initialSearch?.rooms || 1,
    initialSearch?.totalGuests || 2,
    0
  ]);
  const [sort, setSort] = useState('default');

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
            </nav>
            <button type="button" className="headerCta" onClick={() => goTo('rooms')}>
              Đặt ngay
            </button>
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
              {orderedRooms.map((r, idx) => (
                <Reveal key={r.id} delay={Math.min(idx, 2) * 50}>
                  <Room
                    r={r}
                    guests={guests}
                    onBook={(room, qty) => {
                      setCheckout({ ...room, qty });
                      window.scrollTo(0, 0);
                    }}
                  />
                </Reveal>
              ))}
            </section>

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

          {galleryOpen && <PhotoGallery close={() => setGalleryOpen(false)} />}
        </>
      )}
    </div>
  );
}

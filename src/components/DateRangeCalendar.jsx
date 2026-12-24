import { useMemo, useState } from 'react';
import { I18N } from '../data/joiData';

const pad = (n) => String(n).padStart(2, '0');

export const toISO = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseISO = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// Deterministic nightly price in VND based on day of week & date
export const getNightlyPrice = (date) => {
  const dow = date.getDay(); // 0 Sun, 5 Fri, 6 Sat
  const day = date.getDate();
  if (dow === 5 || dow === 6) return 3450000; // Weekend rate
  if (dow === 0) return 3150000; // Sunday rate
  if (day % 7 === 0) return 2650000; // Mid-week special
  return 2850000; // Standard weekday rate
};

const formatCompactPrice = (amount) => {
  const millions = amount / 1000000;
  return `${millions.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}tr`;
};

const formatFullVND = (amount) =>
  `${amount.toLocaleString('vi-VN')}đ`;

export default function DateRangeCalendar({
  lang,
  checkin,
  checkout,
  onSelectRange,
  onClose
}) {
  const t = I18N[lang];
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const initialDate = parseISO(checkin);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [pickingEnd, setPickingEnd] = useState(false);

  const buildCells = (year, month) => {
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      cells.push({
        day: d,
        iso: toISO(dateObj),
        dateObj,
        isPast: dateObj < today,
        price: getNightlyPrice(dateObj)
      });
    }
    return cells;
  };

  const rightMonth = viewMonth === 11 ? 0 : viewMonth + 1;
  const rightYear = viewMonth === 11 ? viewYear + 1 : viewYear;

  const monthsToRender = useMemo(
    () => [
      { year: viewYear, month: viewMonth, cells: buildCells(viewYear, viewMonth) },
      { year: rightYear, month: rightMonth, cells: buildCells(rightYear, rightMonth) }
    ],
    [viewYear, viewMonth, rightYear, rightMonth, today]
  );

  const handleDayClick = (cell) => {
    if (!cell || cell.isPast) return;

    if (!pickingEnd || cell.iso <= checkin) {
      const nextDay = new Date(cell.dateObj);
      nextDay.setDate(nextDay.getDate() + 1);
      onSelectRange(cell.iso, toISO(nextDay));
      setPickingEnd(true);
    } else {
      onSelectRange(checkin, cell.iso);
      setPickingEnd(false);
    }
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Calculate nights & estimated total
  const { nights, totalEst } = useMemo(() => {
    const start = parseISO(checkin);
    const end = parseISO(checkout);
    const diff = Math.max(1, Math.round((end - start) / 86400000));
    let sum = 0;
    const cursor = new Date(start);
    for (let i = 0; i < diff; i++) {
      sum += getNightlyPrice(cursor);
      cursor.setDate(cursor.getDate() + 1);
    }
    return { nights: diff, totalEst: sum };
  }, [checkin, checkout]);

  return (
    <div className="calendar-popover calendar-dual-popover" onClick={(e) => e.stopPropagation()}>
      <div className="calendar-header">
        <button type="button" className="cal-nav-btn" onClick={prevMonth} aria-label="Tháng trước">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div className="cal-month-title">
          {t.cal_months[viewMonth]} {viewYear} &mdash; {t.cal_months[rightMonth]} {rightYear}
        </div>
        <button type="button" className="cal-nav-btn" onClick={nextMonth} aria-label="Tháng sau">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="cal-dual-months">
        {monthsToRender.map((mObj, mIdx) => (
          <div key={`${mObj.year}-${mObj.month}`} className={`cal-month-pane${mIdx === 1 ? ' cal-second-month' : ''}`}>
            <div className="cal-sub-title">{t.cal_months[mObj.month]} {mObj.year}</div>
            <div className="calendar-weekdays">
              {t.cal_weekdays.map((wd) => (
                <div key={wd} className="cal-weekday">{wd}</div>
              ))}
            </div>

            <div className="calendar-grid">
              {mObj.cells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="cal-cell empty" />;
                }
                const isStart = cell.iso === checkin;
                const isEnd = cell.iso === checkout;
                const isInRange = cell.iso > checkin && cell.iso < checkout;
                const isLowRate = cell.price <= 2650000;

                const classes = [
                  'cal-cell',
                  cell.isPast ? 'disabled' : '',
                  isStart || isEnd ? 'selected' : '',
                  isInRange ? 'in-range' : '',
                  isLowRate && !cell.isPast ? 'low-rate' : ''
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    className={classes}
                    disabled={cell.isPast}
                    onClick={() => handleDayClick(cell)}
                  >
                    <span className="cal-day-num">{cell.day}</span>
                    <span className="cal-day-price">{formatCompactPrice(cell.price)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="calendar-footer">
        <div className="cal-summary">
          <span className="cal-nights">{nights} {t.cal_nights}</span>
          <span className="cal-total">
            {t.cal_est_total} <strong>{formatFullVND(totalEst)}</strong>
          </span>
        </div>
        <button type="button" className="cal-done-btn" onClick={onClose}>
          {t.cal_done}
        </button>
      </div>
    </div>
  );
}

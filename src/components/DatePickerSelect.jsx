import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { getMuhurthamDays, isSubhaMuhurthamDate } from '../data/muhurthamDates';
import './DatePickerSelect.css';

export default function DatePickerSelect({
  label = 'Date',
  value = '', // 'YYYY-MM-DD' or 'YYYY-MM-DD to YYYY-MM-DD'
  onChange,
  isOpen: controlledIsOpen,
  onToggle: controlledOnToggle,
  lang = 'en',
  placeholder,
}) {
  const containerRef = useRef(null);
  const popoverRef = useRef(null);

  // Guard ref: set true during internal interactions (month nav, mode switch, date click)
  // to prevent scroll-triggered close from layout reflow
  const internalActionRef = useRef(false);

  // Open state (controlled or uncontrolled fallback)
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const safeToggle = useCallback((nextState) => {
    if (isControlled && typeof controlledOnToggle === 'function') {
      controlledOnToggle(nextState);
    } else {
      setInternalIsOpen(prev => (typeof nextState === 'boolean' ? nextState : !prev));
    }
  }, [isControlled, controlledOnToggle]);

  // Date Filter Mode: 'all' | 'muhurtham'
  const [mode, setMode] = useState('all');

  // Parse start and end dates from external value
  const { startDate, endDate } = useMemo(() => {
    if (!value) return { startDate: null, endDate: null };
    if (value.includes(' to ')) {
      const [s, e] = value.split(' to ');
      return { startDate: s.trim(), endDate: e.trim() };
    }
    return { startDate: value.trim(), endDate: null };
  }, [value]);

  // Temporary selection state during popover interaction
  const [tempStart, setTempStart] = useState(startDate);
  const [tempEnd, setTempEnd] = useState(endDate);
  const [hoverDate, setHoverDate] = useState(null);

  // Viewport position calculation state
  const [coords, setCoords] = useState({ top: 0, left: 0, placement: 'bottom' });
  const [isMobile, setIsMobile] = useState(false);

  // Sync state on open
  useEffect(() => {
    if (isOpen) {
      setTempStart(startDate);
      setTempEnd(endDate);
      setHoverDate(null);
      if (startDate && isSubhaMuhurthamDate(startDate)) {
        setMode('muhurtham');
      }
    }
  }, [isOpen, startDate, endDate]);

  // Calculate viewport-aware popup position
  const updatePosition = useCallback(() => {
    if (!containerRef.current || !isOpen) return;

    const mobileCheck = window.innerWidth <= 768;
    setIsMobile(mobileCheck);
    if (mobileCheck) return;

    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      safeToggle(false);
      return;
    }

    const popoverWidth = 320;
    const popoverHeight = 390; // Typical single-month height
    const margin = 8;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Vertical Placement
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    let top;
    let placement = 'bottom';

    if (spaceBelow >= popoverHeight + margin || spaceBelow >= spaceAbove) {
      top = rect.bottom + margin;
      placement = 'bottom';
    } else {
      top = Math.max(margin, rect.top - popoverHeight - margin);
      placement = 'top';
    }

    // Horizontal Placement: align with right edge of field anchor, clamped to viewport
    let left = rect.right - popoverWidth;
    left = Math.max(margin, Math.min(left, viewportWidth - popoverWidth - margin));

    setCoords({ top, left, placement });
  }, [isOpen, safeToggle]);

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      const raf = requestAnimationFrame(updatePosition);
      return () => cancelAnimationFrame(raf);
    }
  }, [isOpen, updatePosition]);

  // Close on page scroll (to prevent detached floating), click-outside, and Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleScroll = (e) => {
      // Skip if an internal action (month nav, date click, mode switch) just happened
      if (internalActionRef.current) return;
      // Skip if scroll is inside the popover itself (e.g. mobile bottom sheet scrolling)
      if (popoverRef.current && popoverRef.current.contains(e.target)) return;
      safeToggle(false);
    };

    const handleResize = () => {
      updatePosition();
    };

    const handleClickOutside = (e) => {
      // Check if click is inside the anchor container
      if (containerRef.current && containerRef.current.contains(e.target)) return;
      // Check if click is inside the portal popover
      if (popoverRef.current && popoverRef.current.contains(e.target)) return;
      // Click is genuinely outside — close
      safeToggle(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        safeToggle(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, safeToggle, updatePosition]);

  // Helper: mark an internal action and auto-clear after layout settles
  const markInternalAction = useCallback(() => {
    internalActionRef.current = true;
    // Clear after 150ms — enough time for React re-render + browser layout reflow
    setTimeout(() => {
      internalActionRef.current = false;
    }, 150);
  }, []);

  // Calendar View Month / Year State
  const today = useMemo(() => new Date(), []);
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  const [viewYear, setViewYear] = useState(() => {
    if (startDate) {
      const p = startDate.split('-');
      if (p.length === 3 && !isNaN(parseInt(p[0], 10))) return parseInt(p[0], 10);
    }
    return currentYear;
  });

  const [viewMonth, setViewMonth] = useState(() => {
    if (startDate) {
      const p = startDate.split('-');
      if (p.length === 3 && !isNaN(parseInt(p[1], 10))) return parseInt(p[1], 10) - 1;
    }
    return currentMonth;
  });

  // Synchronize month view if startDate changes externally
  useEffect(() => {
    if (startDate) {
      const p = startDate.split('-');
      if (p.length === 3) {
        const y = parseInt(p[0], 10);
        const m = parseInt(p[1], 10) - 1;
        if (!isNaN(y) && !isNaN(m)) {
          setViewYear(y);
          setViewMonth(m);
        }
      }
    }
  }, [startDate]);

  // Month & Day Names
  const monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthNamesTa = [
    'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
    'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'
  ];

  const weekdaysEn = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  const weekdaysTa = ['தி', 'செ', 'பு', 'வி', 'வெ', 'ச', 'ஞா'];

  // Current Month's Subha Muhurtham days
  const currentMonthMuhurthamDays = useMemo(() => {
    return getMuhurthamDays(viewYear, viewMonth + 1);
  }, [viewYear, viewMonth]);

  // Calendar Calculation (Monday as first day)
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayRaw = new Date(viewYear, viewMonth, 1).getDay();
  const firstDayOffset = (firstDayRaw + 6) % 7; // Mon = 0, Sun = 6

  const calendarDays = useMemo(() => {
    const days = [];
    // Leading empty cells
    for (let i = 0; i < firstDayOffset; i++) {
      days.push({ dayNum: null, key: `empty-${i}` });
    }

    const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewYear, viewMonth, d);
      const isPast = dateObj < todayDateOnly;
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isMuhurtham = currentMonthMuhurthamDays.includes(d);

      // In Muhurtham mode, non-muhurtham dates are disabled
      const isFilterDisabled = mode === 'muhurtham' && !isMuhurtham;
      const isDisabled = isPast || isFilterDisabled;

      const isStart = tempStart === dateStr;
      const isEnd = tempEnd === dateStr;
      const isSingle = isStart && !tempEnd;

      let inRange = false;
      if (tempStart && tempEnd) {
        inRange = dateStr > tempStart && dateStr < tempEnd;
      } else if (tempStart && !tempEnd && hoverDate) {
        if (hoverDate > tempStart) {
          inRange = dateStr > tempStart && dateStr <= hoverDate;
        }
      }

      const isToday =
        d === today.getDate() &&
        viewMonth === today.getMonth() &&
        viewYear === today.getFullYear();

      days.push({
        dayNum: d,
        dateStr,
        key: dateStr,
        isPast,
        isDisabled,
        isMuhurtham,
        isStart,
        isEnd,
        isSingle,
        inRange,
        isToday,
      });
    }
    return days;
  }, [viewYear, viewMonth, daysInMonth, firstDayOffset, today, tempStart, tempEnd, hoverDate, currentMonthMuhurthamDays, mode]);

  // Month navigation — mark internal action to prevent scroll-close
  const handlePrevMonth = (e) => {
    e.stopPropagation();
    e.preventDefault();
    markInternalAction();
    if (viewYear === currentYear && viewMonth <= currentMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    e.preventDefault();
    markInternalAction();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  // Mode switch handler — mark internal action
  const handleModeSwitch = (newMode) => {
    markInternalAction();
    setMode(newMode);
  };

  // Date selection interaction — mark internal action
  const handleDateClick = (dateStr, e) => {
    e.stopPropagation();
    e.preventDefault();
    markInternalAction();

    if (!tempStart || (tempStart && tempEnd)) {
      // First click: start fresh selection
      setTempStart(dateStr);
      setTempEnd(null);
      setHoverDate(null);
    } else if (tempStart && !tempEnd) {
      if (dateStr < tempStart) {
        // Earlier date clicked: reset start date
        setTempStart(dateStr);
        setHoverDate(null);
      } else if (dateStr === tempStart) {
        // Same date clicked: single-day event — keep it selected (don't deselect)
        setTempEnd(null);
        setHoverDate(null);
      } else {
        // Range completed
        setTempEnd(dateStr);
        setHoverDate(null);
      }
    }
  };

  // Confirm selection
  const handleDone = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (tempStart && tempEnd) {
      onChange(`${tempStart} to ${tempEnd}`);
    } else if (tempStart) {
      onChange(tempStart);
    }
    safeToggle(false);
  };

  // Clear selection
  const handleClear = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    markInternalAction();
    setTempStart(null);
    setTempEnd(null);
    setHoverDate(null);
    onChange('');
  };

  // Format short date (e.g. "12 Oct")
  const formatShortDate = (dStr) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length !== 3) return dStr;
    const [y, m, d] = parts;
    const mIdx = parseInt(m, 10) - 1;
    const monthShort = monthNamesEn[mIdx] ? monthNamesEn[mIdx].substring(0, 3) : '';
    return `${parseInt(d, 10)} ${monthShort}`;
  };

  // Event days count
  const eventDaysCount = useMemo(() => {
    const activeS = tempStart || startDate;
    const activeE = tempEnd || endDate;
    if (!activeS) return 0;
    if (!activeE) return 1;
    const s = new Date(activeS);
    const e = new Date(activeE);
    const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 1;
  }, [tempStart, tempEnd, startDate, endDate]);

  const isCurrentSelectionMuhurtham = useMemo(() => {
    const activeS = tempStart || startDate;
    return activeS ? isSubhaMuhurthamDate(activeS) : false;
  }, [tempStart, startDate]);

  // Concise Display in Search Bar
  const getFormattedDisplay = () => {
    if (!value) {
      return placeholder || (lang === 'ta' ? 'தேதியைத் தேர்வு செய்க' : 'Select Date');
    }

    const isMuh = startDate ? isSubhaMuhurthamDate(startDate) : false;
    const prefix = isMuh ? '✦ Subha Muhurtham · ' : '';

    if (value.includes(' to ')) {
      const [s, e] = value.split(' to ');
      return `${prefix}${formatShortDate(s)} – ${formatShortDate(e)}`;
    }

    return `${prefix}${formatShortDate(value)}`;
  };

  // Unified Single Popover Component JSX — all events use onMouseDown to catch before
  // the document mousedown outside-click handler fires
  const popoverMarkup = (
    <>
      {/* Mobile background overlay */}
      {isMobile && (
        <div
          className="mm-date-picker-backdrop"
          onMouseDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
            safeToggle(false);
          }}
        />
      )}

      {/* Single Coherent Container */}
      <div
        ref={popoverRef}
        role="dialog"
        aria-label="Date Range Picker"
        className={`mm-date-picker ${isMobile ? 'mm-date-picker--mobile' : ''} ${coords.placement === 'top' ? 'mm-date-picker--upward' : ''} ${mode === 'muhurtham' ? 'mm-date-picker--muhurtham-mode' : ''}`}
        style={!isMobile ? { top: `${coords.top}px`, left: `${coords.left}px` } : undefined}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile handle indicator */}
        {isMobile && <div className="mm-date-picker__drag-handle" />}

        {/* 1. Date Mode Segmented Control: All Dates | ✦ Subha Muhurtham */}
        <div className="mm-date-picker__mode">
          <button
            type="button"
            className={`mm-date-picker__mode-btn ${mode === 'all' ? 'active' : ''}`}
            onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
            onClick={() => handleModeSwitch('all')}
          >
            {lang === 'ta' ? 'அனைத்து தேதிகள்' : 'All Dates'}
          </button>
          <button
            type="button"
            className={`mm-date-picker__mode-btn mm-date-picker__mode-btn--muhurtham ${mode === 'muhurtham' ? 'active' : ''}`}
            onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
            onClick={() => handleModeSwitch('muhurtham')}
          >
            <span className="mm-date-picker__gold-star">✦</span>
            <span>{lang === 'ta' ? 'சுப முகூர்த்தம்' : 'Subha Muhurtham'}</span>
          </button>
        </div>

        {/* 2. Header & Month Navigation */}
        <div className="mm-date-picker__header">
          <button
            type="button"
            className="mm-date-picker__nav-btn"
            onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
            onClick={handlePrevMonth}
            disabled={viewYear === currentYear && viewMonth <= currentMonth}
            aria-label="Previous month"
          >
            <i className="fas fa-chevron-left" />
          </button>

          <span className="mm-date-picker__title">
            {lang === 'ta' ? monthNamesTa[viewMonth] : monthNamesEn[viewMonth]} {viewYear}
          </span>

          <button
            type="button"
            className="mm-date-picker__nav-btn"
            onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
            onClick={handleNextMonth}
            aria-label="Next month"
          >
            <i className="fas fa-chevron-right" />
          </button>
        </div>

        {/* Notice when current month has no Muhurtham dates in Muhurtham mode */}
        {mode === 'muhurtham' && currentMonthMuhurthamDays.length === 0 && (
          <div className="mm-date-picker__notice">
            <span>{lang === 'ta' ? 'இம்மாதத்தில் முகூர்த்த தேதிகள் இல்லை.' : 'No Subha Muhurtham dates this month.'}</span>
            <button
              type="button"
              className="mm-date-picker__notice-link"
              onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
              onClick={handleNextMonth}
            >
              {lang === 'ta' ? 'அடுத்த மாதம் →' : 'Next Month →'}
            </button>
          </div>
        )}

        {/* Muhurtham count indicator when in Muhurtham mode */}
        {mode === 'muhurtham' && currentMonthMuhurthamDays.length > 0 && (
          <div className="mm-date-picker__muhurtham-count">
            <span className="mm-date-picker__gold-star">✦</span>
            <span>
              {currentMonthMuhurthamDays.length} {lang === 'ta' ? 'சுப முகூர்த்த நாட்கள்' : 'Subha Muhurtham dates this month'}
            </span>
          </div>
        )}

        {/* 3. Weekday Labels (MO TU WE TH FR SA SU) */}
        <div className="mm-date-picker__weekdays">
          {(lang === 'ta' ? weekdaysTa : weekdaysEn).map((day, idx) => (
            <span key={idx} className="mm-date-picker__weekday">{day}</span>
          ))}
        </div>

        {/* 4. Complete Unified Date Grid */}
        <div
          className="mm-date-picker__grid"
          onMouseLeave={() => setHoverDate(null)}
        >
          {calendarDays.map((cDay) => {
            if (!cDay.dayNum) {
              return <div key={cDay.key} className="mm-date-picker__cell mm-date-picker__cell--empty" />;
            }

            let cellClass = 'mm-date-picker__cell';
            if (cDay.isDisabled) cellClass += ' mm-date-picker__cell--disabled';
            if (cDay.isPast) cellClass += ' mm-date-picker__cell--past';
            if (cDay.isSingle) cellClass += ' mm-date-picker__cell--single';
            if (cDay.isStart) cellClass += ' mm-date-picker__cell--start';
            if (cDay.isEnd) cellClass += ' mm-date-picker__cell--end';
            if (cDay.inRange) cellClass += ' mm-date-picker__cell--in-range';
            if (cDay.isToday) cellClass += ' mm-date-picker__cell--today';
            if (cDay.isMuhurtham) cellClass += ' mm-date-picker__cell--muhurtham';

            return (
              <button
                key={cDay.key}
                type="button"
                className={cellClass}
                disabled={cDay.isDisabled}
                onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
                onMouseEnter={() => {
                  if (tempStart && !tempEnd && !cDay.isDisabled) {
                    setHoverDate(cDay.dateStr);
                  }
                }}
                onClick={(e) => handleDateClick(cDay.dateStr, e)}
                title={cDay.isMuhurtham ? (lang === 'ta' ? 'சுப முகூர்த்த நாள்' : 'Subha Muhurtham Date') : ''}
              >
                <span className="mm-date-picker__day-num">{cDay.dayNum}</span>
                {cDay.isMuhurtham && <span className="mm-date-picker__muhurtham-dot">✦</span>}
                {cDay.isToday && !cDay.isMuhurtham && <span className="mm-date-picker__today-dot" />}
              </button>
            );
          })}
        </div>

        {/* 5. Selection Summary */}
        <div className="mm-date-picker__summary">
          {isCurrentSelectionMuhurtham && (
            <span className="mm-date-picker__muhurtham-badge">✦ Subha Muhurtham</span>
          )}

          {tempStart && tempEnd ? (
            <div className="mm-date-picker__summary-row">
              <span className="mm-date-picker__summary-dates">{formatShortDate(tempStart)} – {formatShortDate(tempEnd)}</span>
              <span className="mm-date-picker__summary-count">
                ({eventDaysCount} {lang === 'ta' ? 'நாட்கள்' : (eventDaysCount === 1 ? 'Event Day' : 'Event Days')})
              </span>
            </div>
          ) : tempStart ? (
            <div className="mm-date-picker__summary-row">
              <span className="mm-date-picker__summary-dates">{formatShortDate(tempStart)}</span>
              <span className="mm-date-picker__summary-hint">{lang === 'ta' ? 'முடிவு தேதியைத் தேர்வு செய்க' : 'Select end date (or click Done)'}</span>
            </div>
          ) : (
            <div className="mm-date-picker__summary-row">
              <span className="mm-date-picker__summary-hint">{lang === 'ta' ? 'தேதியைத் தேர்ந்தெடுக்கவும்' : 'Select event date'}</span>
            </div>
          )}
        </div>

        {/* 6. Footer Actions: Clear & Done */}
        <div className="mm-date-picker__footer">
          {(tempStart || value) && (
            <button
              type="button"
              className="mm-date-picker__btn mm-date-picker__btn--clear"
              onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
              onClick={handleClear}
            >
              {lang === 'ta' ? 'நீக்கு' : 'Clear'}
            </button>
          )}

          <button
            type="button"
            className="mm-date-picker__btn mm-date-picker__btn--done"
            disabled={!tempStart && !value}
            onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
            onClick={handleDone}
          >
            {lang === 'ta' ? 'முடிந்தது' : 'Done'}
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      aria-label={label}
      className={`search-field date-select-container ${isOpen ? 'active-field' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        safeToggle();
      }}
      onKeyDown={(e) => {
        if (!isOpen && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
          e.preventDefault();
          safeToggle(true);
        } else if (isOpen && e.key === 'Escape') {
          e.preventDefault();
          safeToggle(false);
        }
      }}
    >
      <div className="field-label-row">
        <i className="far fa-calendar-alt date-icon-accent" />
        <span>{label}</span>
        {value && <span className="active-dot">•</span>}
      </div>

      <div className="field-value-row">
        <span className="field-value">{getFormattedDisplay()}</span>
        <i className={`fas fa-chevron-down caret-icon ${isOpen ? 'rotated' : ''}`} />
      </div>

      {/* Render Single Coherent Card via Top-Level Portal */}
      {isOpen && typeof document !== 'undefined' && createPortal(popoverMarkup, document.body)}
    </div>
  );
}

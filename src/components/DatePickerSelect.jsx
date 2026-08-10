import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './DatePickerSelect.css';

// Auspicious Subha Muhurtham Days (Day numbers of the month)
const AUSPICIOUS_DAYS = [4, 7, 10, 14, 18, 20, 23, 27, 28, 30];

export default function DatePickerSelect({
  label = 'Select Date',
  value, // YYYY-MM-DD string
  onChange,
  isOpen: controlledIsOpen,
  onToggle: controlledOnToggle,
  lang = 'en',
  placeholder = 'Select Date',
}) {
  const containerRef = useRef(null);

  // Uncontrolled state fallback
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

  // Close when clicking outside container
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        safeToggle(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, safeToggle]);

  // Parse initial selected date or default to today
  const today = useMemo(() => new Date(), []);
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed

  // Currently displayed month in calendar view
  const [viewYear, setViewYear] = useState(() => {
    if (value) {
      const parts = value.split('-');
      if (parts.length === 3 && !isNaN(parseInt(parts[0], 10))) return parseInt(parts[0], 10);
    }
    return currentYear;
  });

  const [viewMonth, setViewMonth] = useState(() => {
    if (value) {
      const parts = value.split('-');
      if (parts.length === 3 && !isNaN(parseInt(parts[1], 10))) return parseInt(parts[1], 10) - 1;
    }
    return currentMonth;
  });

  // Keep view synchronized if value changes
  useEffect(() => {
    if (value) {
      const parts = value.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        if (!isNaN(y) && !isNaN(m)) {
          setViewYear(y);
          setViewMonth(m);
        }
      }
    }
  }, [value]);

  // Month names
  const monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthNamesTa = [
    'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
    'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'
  ];

  const daysOfWeekEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysOfWeekTa = ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'];

  // Calendar Grid Calculation
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun

  const calendarDays = useMemo(() => {
    const days = [];
    // Empty padding cells for start of month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ dayNum: null });
    }
    // Days of the month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewYear, viewMonth, d);
      const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = value === dateStr;
      const isToday =
        d === today.getDate() &&
        viewMonth === today.getMonth() &&
        viewYear === today.getFullYear();
      const isAuspicious = AUSPICIOUS_DAYS.includes(d);

      days.push({
        dayNum: d,
        dateStr,
        isPast,
        isSelected,
        isToday,
        isAuspicious,
      });
    }
    return days;
  }, [viewYear, viewMonth, daysInMonth, firstDayOfWeek, today, value]);

  // Month navigation
  const handlePrevMonth = (e) => {
    e.stopPropagation();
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
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  // Quick Preset Handlers
  const handlePresetToday = (e) => {
    e.stopPropagation();
    const dStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    onChange(dStr);
    safeToggle(false);
  };

  const handlePresetTomorrow = (e) => {
    e.stopPropagation();
    const tmw = new Date(today);
    tmw.setDate(tmw.getDate() + 1);
    const dStr = `${tmw.getFullYear()}-${String(tmw.getMonth() + 1).padStart(2, '0')}-${String(tmw.getDate()).padStart(2, '0')}`;
    onChange(dStr);
    safeToggle(false);
  };

  const handlePresetWeekend = (e) => {
    e.stopPropagation();
    const nextSat = new Date(today);
    const day = today.getDay();
    const diff = (6 - day + 7) % 7 || 7;
    nextSat.setDate(nextSat.getDate() + diff);
    const dStr = `${nextSat.getFullYear()}-${String(nextSat.getMonth() + 1).padStart(2, '0')}-${String(nextSat.getDate()).padStart(2, '0')}`;
    onChange(dStr);
    safeToggle(false);
  };

  const handlePresetMuhurtham = (e) => {
    e.stopPropagation();
    const curDay = today.getDate();
    const nextAusp = AUSPICIOUS_DAYS.find(d => d >= curDay) || AUSPICIOUS_DAYS[0];
    let targetYear = viewYear;
    let targetMonth = viewMonth;
    if (nextAusp < curDay) {
      targetMonth = (viewMonth + 1) % 12;
      if (targetMonth === 0) targetYear += 1;
    }
    const dStr = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(nextAusp).padStart(2, '0')}`;
    onChange(dStr);
    safeToggle(false);
  };

  const handleClearDate = (e) => {
    e.stopPropagation();
    onChange('');
  };

  // Formatted Label Display
  const getFormattedDisplay = () => {
    if (!value) return placeholder || (lang === 'ta' ? 'தேதியைத் தேர்ந்தெடுக்கவும்' : 'Select Date');
    const parts = value.split('-');
    if (parts.length !== 3) return value;
    const [y, m, d] = parts;
    const mNum = parseInt(m, 10) - 1;
    const dateObj = new Date(parseInt(y, 10), mNum, parseInt(d, 10));
    if (isNaN(dateObj.getTime())) return value;
    const dayName = daysOfWeekEn[dateObj.getDay()];
    const monthShort = monthNamesEn[mNum] ? monthNamesEn[mNum].substring(0, 3) : '';
    return `${dayName}, ${parseInt(d, 10)} ${monthShort} ${y}`;
  };

  // Check if selected date is auspicious
  const isSelectedAuspicious = useMemo(() => {
    if (!value) return false;
    const parts = value.split('-');
    if (parts.length === 3) {
      return AUSPICIOUS_DAYS.includes(parseInt(parts[2], 10));
    }
    return false;
  }, [value]);

  return (
    <div
      ref={containerRef}
      className={`search-field date-select-container ${isOpen ? 'active-field' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        safeToggle();
      }}
    >
      <div className="field-label-row">
        <i className="far fa-calendar-alt date-icon-accent" />
        <span>{label}</span>
        {value && <span className="active-dot">•</span>}
      </div>

      <div className="field-value-row">
        <div className="date-value-wrap">
          <span className="field-value">{getFormattedDisplay()}</span>
          {isSelectedAuspicious && (
            <span className="muhurtham-badge-inline" title="Subha Muhurtham Date">
              ✦ Subha Muhurtham
            </span>
          )}
        </div>

        <div className="date-controls-right">
          {value && (
            <button
              className="btn-clear-date"
              onClick={handleClearDate}
              title="Clear Date"
            >
              <i className="fas fa-times" />
            </button>
          )}
          <i className={`fas fa-chevron-down caret-icon ${isOpen ? 'rotated' : ''}`} />
        </div>
      </div>

      {/* LUXURY CALENDAR POPOVER */}
      {isOpen && (
        <div className="luxury-calendar-popover" onClick={(e) => e.stopPropagation()}>
          {/* Preset Quick Actions */}
          <div className="calendar-presets-bar">
            <button className="preset-chip" onClick={handlePresetToday}>
              {lang === 'ta' ? 'இன்று' : 'Today'}
            </button>
            <button className="preset-chip" onClick={handlePresetTomorrow}>
              {lang === 'ta' ? 'நாளை' : 'Tomorrow'}
            </button>
            <button className="preset-chip" onClick={handlePresetWeekend}>
              {lang === 'ta' ? 'இந்த வாரம்' : 'Weekend'}
            </button>
            <button className="preset-chip muhurtham-preset" onClick={handlePresetMuhurtham}>
              ✦ {lang === 'ta' ? 'சுப முகூர்த்தம்' : 'Muhurtham'}
            </button>
          </div>

          {/* Month Header Navigation */}
          <div className="calendar-header-nav">
            <button
              className="btn-nav-month"
              onClick={handlePrevMonth}
              disabled={viewYear === currentYear && viewMonth <= currentMonth}
            >
              <i className="fas fa-chevron-left" />
            </button>
            <span className="month-title-label">
              {lang === 'ta' ? monthNamesTa[viewMonth] : monthNamesEn[viewMonth]} {viewYear}
            </span>
            <button className="btn-nav-month" onClick={handleNextMonth}>
              <i className="fas fa-chevron-right" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="calendar-weekdays-grid">
            {(lang === 'ta' ? daysOfWeekTa : daysOfWeekEn).map((day, idx) => (
              <span key={idx} className="weekday-col">{day}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="calendar-days-grid">
            {calendarDays.map((cDay, idx) => {
              if (!cDay.dayNum) {
                return <span key={idx} className="calendar-day-cell empty-cell" />;
              }

              return (
                <button
                  key={idx}
                  className={`calendar-day-cell ${cDay.isPast ? 'disabled-past' : ''} ${cDay.isSelected ? 'selected-day' : ''} ${cDay.isToday ? 'today-day' : ''} ${cDay.isAuspicious ? 'auspicious-day' : ''}`}
                  disabled={cDay.isPast}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(cDay.dateStr);
                    safeToggle(false);
                  }}
                  title={cDay.isAuspicious ? 'Subha Muhurtham Date' : ''}
                >
                  <span className="day-number">{cDay.dayNum}</span>
                  {cDay.isAuspicious && <span className="auspicious-star">✦</span>}
                </button>
              );
            })}
          </div>

          {/* Popover Footer Info */}
          <div className="calendar-footer-bar">
            <span className="footer-legend">
              <span className="legend-dot auspicious-dot">✦</span>
              <span>{lang === 'ta' ? 'சுப முகூர்த்த நாள்' : 'Auspicious Muhurtham Day'}</span>
            </span>
            {value && (
              <button
                className="btn-apply-date"
                onClick={(e) => {
                  e.stopPropagation();
                  safeToggle(false);
                }}
              >
                {lang === 'ta' ? 'உறுதி செய்' : 'Apply'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

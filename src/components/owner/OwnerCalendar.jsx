import React, { useState, useMemo } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerCalendar({ onOpenBookingDetails, onOpenBlockDates }) {
  const { bookings, calendarBlocks, removeCalendarBlock } = useVenue();

  // Current selected month view (defaults to today's actual year/month)
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth()); // 0-indexed
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'day'
  const [selectedDayDetails, setSelectedDayDetails] = useState(null);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Calendar Grid Calculation
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

  const daysArray = useMemo(() => {
    const formatYMD = (dt) => {
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const arr = [];
    // Previous month filler days
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      arr.push({
        day: dayNum,
        isOtherMonth: true,
        dateStr: formatYMD(new Date(currentYear, currentMonth - 1, dayNum))
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      arr.push({
        day: d,
        isOtherMonth: false,
        dateStr
      });
    }

    // Next month filler
    const totalCells = arr.length <= 35 ? 35 : 42;
    const remaining = totalCells - arr.length;
    for (let n = 1; n <= remaining; n++) {
      arr.push({
        day: n,
        isOtherMonth: true,
        dateStr: formatYMD(new Date(currentYear, currentMonth + 1, n))
      });
    }

    return arr;
  }, [currentYear, currentMonth, daysInMonth, firstDayOfWeek]);

  // Match Bookings & Blocks for a Date (excludes rejected/cancelled bookings)
  const getDateEvents = (dateStr) => {
    const matchedBookings = bookings.filter(b => {
      if (!b.startDate || b.status === 'Cancelled') return false;
      const start = b.startDate;
      const end = b.endDate || b.startDate;
      return dateStr >= start && dateStr <= end;
    });

    // Check calendar blocks
    const matchedBlocks = calendarBlocks.filter(blk => {
      return dateStr >= blk.startDate && dateStr <= blk.endDate;
    });

    return { bookings: matchedBookings, blocks: matchedBlocks };
  };

  const handleCellClick = (cell) => {
    const events = getDateEvents(cell.dateStr);
    setSelectedDayDetails({
      dateStr: cell.dateStr,
      day: cell.day,
      ...events
    });
  };

  return (
    <div className="owner-calendar-view">
      {/* Calendar Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Availability & Booking Calendar</h1>
          <p className="welcome-greeting-sub">
            Real-time schedule of weddings, receptions, maintenance, and available dates.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-owner-secondary" onClick={onOpenBlockDates}>
            <i className="fas fa-ban" style={{ color: '#D9383A' }} />
            <span>Block Date Range</span>
          </button>
        </div>
      </div>

      {/* Calendar Navigation Bar */}
      <div className="panel-card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div className="calendar-controls-bar">
          <div className="calendar-month-nav">
            <button className="btn-owner-secondary btn-sm" onClick={handlePrevMonth}>
              <i className="fas fa-chevron-left" />
            </button>
            <h2 className="calendar-month-title">
              {monthNames[currentMonth]} {currentYear}
            </h2>
            <button className="btn-owner-secondary btn-sm" onClick={handleNextMonth}>
              <i className="fas fa-chevron-right" />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Status Legend */}
            <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem', color: '#4A5568' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#ECFDF5', border: '1px solid #A7F3D0' }} />
                <span>Confirmed</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#FFFBEB', border: '1px solid #FDE68A' }} />
                <span>Pending Request</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#F3F4F6', border: '1px solid #D1D5DB' }} />
                <span>Blocked / Maintenance</span>
              </span>
            </div>

            {/* Mode Switcher */}
            <div className="calendar-view-mode-tabs">
              <button
                className={`calendar-tab-btn ${viewMode === 'month' ? 'active' : ''}`}
                onClick={() => setViewMode('month')}
              >
                Month
              </button>
              <button
                className={`calendar-tab-btn ${viewMode === 'week' ? 'active' : ''}`}
                onClick={() => setViewMode('week')}
              >
                Week
              </button>
              <button
                className={`calendar-tab-btn ${viewMode === 'day' ? 'active' : ''}`}
                onClick={() => setViewMode('day')}
              >
                Day
              </button>
            </div>
          </div>
        </div>

        {/* ── 14, 15. MONTH CALENDAR GRID ── */}
        <div className="calendar-grid-month">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="calendar-day-head">{d}</div>
          ))}

          {daysArray.map((cell, idx) => {
            const { bookings: dayBookings, blocks: dayBlocks } = getDateEvents(cell.dateStr);
            const hasConfirmed = dayBookings.some(b => b.status === 'Confirmed' || b.status === 'Fully Paid');
            const hasPending = dayBookings.some(b => b.status === 'New Request' || b.status === 'Under Review');
            const isBlocked = dayBlocks.length > 0;
            const isToday = cell.dateStr === '2026-08-20';

            return (
              <div
                key={idx}
                className={`calendar-day-cell ${cell.isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
                onClick={() => handleCellClick(cell)}
              >
                <div className="day-number-row">
                  <span className="day-num">{cell.day}</span>
                  {hasConfirmed ? (
                    <span className="day-status-pill-small" style={{ background: '#E6F4EA', color: '#1B5E20' }}>Booked</span>
                  ) : hasPending ? (
                    <span className="day-status-pill-small" style={{ background: '#FFF3E0', color: '#B45309' }}>Pending</span>
                  ) : isBlocked ? (
                    <span className="day-status-pill-small" style={{ background: '#F1F3F4', color: '#5F6368' }}>Blocked</span>
                  ) : !cell.isOtherMonth ? (
                    <span className="day-status-pill-small" style={{ color: '#0F5340', opacity: 0.6 }}>Open</span>
                  ) : null}
                </div>

                {/* Event Tags */}
                {dayBookings.slice(0, 2).map(b => (
                  <div
                    key={b.id}
                    className={`event-chip-in-cell ${b.status === 'New Request' || b.status === 'Under Review' ? 'pending' : ''}`}
                    title={`${b.customerName} - ${b.eventType}`}
                  >
                    {b.customerName} ({b.eventType})
                  </div>
                ))}

                {dayBlocks.map(blk => (
                  <div key={blk.id} className="event-chip-in-cell blocked" title={blk.reason}>
                    <i className="fas fa-lock" style={{ fontSize: '0.65rem', marginRight: 2 }} />
                    {blk.reason}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Date Details Drawer Modal */}
      {selectedDayDetails && (
        <div className="owner-modal-overlay">
          <div className="owner-modal-card" style={{ maxWidth: 540 }}>
            <div className="owner-modal-header">
              <h3>Date Schedule: {selectedDayDetails.dateStr}</h3>
              <button className="owner-modal-close" onClick={() => setSelectedDayDetails(null)}>✕</button>
            </div>
            <div className="owner-modal-body">
              {/* If Bookings on this date */}
              {selectedDayDetails.bookings.length > 0 ? (
                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: '0.9rem', color: '#111827', marginBottom: 10, fontWeight: 700 }}>
                    Reservations on this date:
                  </h4>
                  {selectedDayDetails.bookings.map(b => (
                    <div
                      key={b.id}
                      style={{
                        padding: '12px 14px',
                        background: '#FAF7F2',
                        border: '1px solid #EAE6DE',
                        borderRadius: 6,
                        marginBottom: 10
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong>{b.customerName}</strong>
                        <span className="status-pill confirmed">{b.status}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#5A6A78', marginBottom: 6 }}>
                        {b.eventType} • {b.guests} Guests • {b.roomsRequired || 4} Rooms
                      </div>
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => {
                          setSelectedDayDetails(null);
                          onOpenBookingDetails(b);
                        }}
                      >
                        <i className="fas fa-external-link-alt" /> Open Booking Details
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* If Blocked on this date */}
              {selectedDayDetails.blocks.length > 0 ? (
                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: '0.9rem', color: '#111827', marginBottom: 10, fontWeight: 700 }}>
                    Manual Date Blocks:
                  </h4>
                  {selectedDayDetails.blocks.map(blk => (
                    <div
                      key={blk.id}
                      style={{
                        padding: '12px 14px',
                        background: '#FFF5F5',
                        border: '1px solid #FED7D7',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <strong>{blk.reason}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#718096' }}>
                          Span: {blk.startDate} to {blk.endDate}
                        </div>
                      </div>
                      <button
                        className="btn-owner-danger btn-sm"
                        onClick={() => {
                          removeCalendarBlock(blk.id);
                          setSelectedDayDetails(null);
                        }}
                      >
                        Unblock
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {selectedDayDetails.bookings.length === 0 && selectedDayDetails.blocks.length === 0 && (
                <div style={{ textAlign: 'center', padding: '30px 10px', color: '#718096' }}>
                  <i className="fas fa-check-circle" style={{ fontSize: '2rem', color: '#10B981', display: 'block', marginBottom: 8 }} />
                  <p>This date is currently <strong>100% Available</strong> for customer bookings.</p>
                </div>
              )}
            </div>
            <div className="owner-modal-footer">
              <button className="btn-owner-secondary" onClick={() => setSelectedDayDetails(null)}>
                Close
              </button>
              <button
                className="btn-owner-primary"
                onClick={() => {
                  const d = selectedDayDetails.dateStr;
                  setSelectedDayDetails(null);
                  onOpenBlockDates(d);
                }}
              >
                <i className="fas fa-ban" /> Block This Date
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

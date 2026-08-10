import { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import DatePickerSelect from './DatePickerSelect';
import './EventConfiguratorModal.css';

// Helper to get formatted YYYY-MM-DD string
const getTodayStr = (offsetDays = 0) => {
  const d = new Date();
  if (offsetDays !== 0) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export default function EventConfiguratorModal({ isOpen, mahal, initialDate, initialEventType, initialGuests, initialStep = 1, onClose, onSaveBooking }) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(initialStep);

  useEffect(() => {
    if (isOpen && initialStep) {
      setCurrentStep(initialStep);
    }
  }, [isOpen, initialStep]);

  // Config object fallback
  const config = useMemo(() => mahal?.config || {
    hallRentalPerDay: mahal?.priceNum || 150000,
    includedRoomsCount: 4,
    extraRoomPricePerNight: 2500,
    roomCategories: [{ id: 'std', name: 'Standard AC Room', pricePerNight: 2500, isAvailable: true }],
    catering: { inHouseAvailable: true, outsideAllowed: true, outsideFee: 5000, vegOnly: false, packages: [{ id: 'std', name: 'Standard Veg Feast', pricePerPerson: 450 }] },
    decoration: { inHouseAvailable: true, outsideAllowed: true, outsideFee: 5000, packages: [{ id: 'std', name: 'Basic Mandapam Decor', price: 18000 }] },
    music: { inHouseAvailable: true, outsideAllowed: true, outsideFee: 0, inHousePrice: 15000, inHousePackageName: 'Traditional Nadaswaram' },
    advanceDepositPercent: 25,
    taxPercent: 18
  }, [mahal]);

  // Step 1: Events
  const [selectedEvents, setSelectedEvents] = useState(['Wedding']);

  // Step 2: Multi-Day Dates & Schedule
  const defaultDateStr = useMemo(() => initialDate || getTodayStr(14), [initialDate]);
  const [startDate, setStartDate] = useState(defaultDateStr);
  const [endDate, setEndDate] = useState(defaultDateStr);
  const [dailySchedules, setDailySchedules] = useState([]);

  // Step 3: Guests & Rooms
  const [guests, setGuests] = useState(initialGuests || 500);
  const [checkInDate, setCheckInDate] = useState(defaultDateStr);
  const [checkOutDate, setCheckOutDate] = useState(getTodayStr(16));
  const [selectedExtraRooms, setSelectedExtraRooms] = useState(0);

  // Step 4: Catering
  const [cateringChoice, setCateringChoice] = useState('in_house'); // 'in_house' | 'outside' | 'none'
  const [selectedCateringPkgId, setSelectedCateringPkgId] = useState(config.catering.packages[0]?.id || '');

  // Step 5: Decoration
  const [decorChoice, setDecorChoice] = useState('in_house'); // 'in_house' | 'outside' | 'none'
  const [selectedDecorPkgId, setSelectedDecorPkgId] = useState(config.decoration.packages[0]?.id || '');

  // Step 6: Music
  const [musicChoice, setMusicChoice] = useState('in_house'); // 'in_house' | 'outside' | 'none'

  // Step 7: Comparison View
  const [showComparison, setShowComparison] = useState(false);

  // Step 8: User Details & Confirmation
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync initial props when opened
  useEffect(() => {
    if (initialDate) {
      setStartDate(initialDate);
      setEndDate(initialDate);
      setCheckInDate(initialDate);
      setCheckOutDate(initialDate);
    } else {
      const today14 = getTodayStr(14);
      setStartDate(today14);
      setEndDate(today14);
      setCheckInDate(today14);
      setCheckOutDate(getTodayStr(15));
    }
    if (initialEventType) {
      setSelectedEvents([initialEventType]);
    }
  }, [initialDate, initialEventType, isOpen]);

  // Automatic Event Days Calculation (Includes start and end date inclusive)
  const eventDaysCount = useMemo(() => {
    if (!startDate || !endDate) return 1;
    const parts1 = startDate.split('-').map(Number);
    const parts2 = endDate.split('-').map(Number);
    if (parts1.length !== 3 || parts2.length !== 3) return 1;

    const start = new Date(parts1[0], parts1[1] - 1, parts1[2]);
    const end = new Date(parts2[0], parts2[1] - 1, parts2[2]);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    if (end < start) return 1;

    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays < 1 ? 1 : diffDays;
  }, [startDate, endDate]);

  // Automatic Room Nights Calculation (Check-out minus Check-in)
  const roomNightsCount = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 1;
    const parts1 = checkInDate.split('-').map(Number);
    const parts2 = checkOutDate.split('-').map(Number);
    if (parts1.length !== 3 || parts2.length !== 3) return 1;

    const start = new Date(parts1[0], parts1[1] - 1, parts1[2]);
    const end = new Date(parts2[0], parts2[1] - 1, parts2[2]);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    if (end <= start) return 1;

    const diffTime = end.getTime() - start.getTime();
    const diffNights = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffNights < 1 ? 1 : diffNights;
  }, [checkInDate, checkOutDate]);

  // Generate Daily Schedule Timeline
  useEffect(() => {
    if (!startDate) return;
    const parts = startDate.split('-').map(Number);
    if (parts.length !== 3) return;

    const list = [];
    for (let i = 0; i < eventDaysCount; i++) {
      const curDate = new Date(parts[0], parts[1] - 1, parts[2] + i);
      const dateStr = `${curDate.getFullYear()}-${String(curDate.getMonth() + 1).padStart(2, '0')}-${String(curDate.getDate()).padStart(2, '0')}`;
      const eventName = selectedEvents[i % selectedEvents.length] || selectedEvents[0] || 'Event';
      list.push({
        dayNum: i + 1,
        date: dateStr,
        eventName: eventName,
        startTime: i === 0 ? '10:00 AM' : '05:00 PM',
        endTime: i === 0 ? '04:00 PM' : '10:00 PM'
      });
    }
    setDailySchedules(list);
  }, [startDate, eventDaysCount, selectedEvents]);

  // Handle Start Date Change
  const handleStartDateChange = (newDate) => {
    setStartDate(newDate);
    if (!endDate || new Date(newDate) > new Date(endDate)) {
      setEndDate(newDate);
    }
    setCheckInDate(newDate);
  };

  // Handle End Date Change
  const handleEndDateChange = (newDate) => {
    if (startDate && new Date(newDate) < new Date(startDate)) {
      setEndDate(startDate);
    } else {
      setEndDate(newDate);
    }
  };

  // Toggle Event Selection
  const toggleEvent = (evt) => {
    if (selectedEvents.includes(evt)) {
      if (selectedEvents.length > 1) {
        setSelectedEvents(selectedEvents.filter(e => e !== evt));
      }
    } else {
      setSelectedEvents([...selectedEvents, evt]);
    }
  };

  // Cost Calculations
  const calcResults = useMemo(() => {
    const hallCost = config.hallRentalPerDay * eventDaysCount;
    const extraRoomsCost = selectedExtraRooms * config.extraRoomPricePerNight * roomNightsCount;

    let cateringCost = 0;
    if (cateringChoice === 'in_house') {
      const pkg = config.catering.packages.find(p => p.id === selectedCateringPkgId) || config.catering.packages[0];
      const pricePerPerson = pkg ? pkg.pricePerPerson : 450;
      cateringCost = pricePerPerson * guests;
    } else if (cateringChoice === 'outside') {
      cateringCost = config.catering.outsideFee || 0;
    }

    let decorCost = 0;
    if (decorChoice === 'in_house') {
      const pkg = config.decoration.packages.find(p => p.id === selectedDecorPkgId) || config.decoration.packages[0];
      decorCost = pkg ? pkg.price : 18000;
    } else if (decorChoice === 'outside') {
      decorCost = config.decoration.outsideFee || 0;
    }

    let musicCost = 0;
    if (musicChoice === 'in_house') {
      musicCost = config.music.inHousePrice || 15000;
    } else if (musicChoice === 'outside') {
      musicCost = config.music.outsideFee || 0;
    }

    const subtotal = hallCost + extraRoomsCost + cateringCost + decorCost + musicCost;
    const tax = Math.round((subtotal * (config.taxPercent || 18)) / 100);
    const total = subtotal + tax;
    const advance = Math.round((total * (config.advanceDepositPercent || 25)) / 100);
    const remaining = total - advance;

    return {
      hallCost,
      extraRoomsCost,
      cateringCost,
      decorCost,
      musicCost,
      subtotal,
      tax,
      total,
      advance,
      remaining
    };
  }, [config, eventDaysCount, roomNightsCount, selectedExtraRooms, cateringChoice, selectedCateringPkgId, guests, decorChoice, selectedDecorPkgId, musicChoice]);

  // Comparison Calculations
  const comparisonResults = useMemo(() => {
    const optionAHall = config.hallRentalPerDay * eventDaysCount;
    const optionAInhouseCatering = (config.catering.packages[0]?.pricePerPerson || 450) * guests;
    const optionAInhouseDecor = config.decoration.packages[0]?.price || 18000;
    const optionAInhouseMusic = config.music.inHousePrice || 15000;
    const optionATotal = optionAHall + optionAInhouseCatering + optionAInhouseDecor + optionAInhouseMusic;

    const optionBHall = config.hallRentalPerDay * eventDaysCount;
    const optionBOutsideCateringFee = config.catering.outsideFee || 0;
    const optionBOutsideDecorFee = config.decoration.outsideFee || 0;
    const optionBOutsideMusicFee = 0;
    const optionBTotal = optionBHall + optionBOutsideCateringFee + optionBOutsideDecorFee + optionBOutsideMusicFee;

    return {
      optionATotal,
      optionBTotal,
      savings: Math.max(0, optionATotal - optionBTotal)
    };
  }, [config, eventDaysCount, guests]);

  if (!isOpen || !mahal) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 800);
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setCurrentStep(1);
    onClose();
  };

  return (
    <div className="configurator-modal-overlay" onClick={handleResetAndClose}>
      <div className="configurator-modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="configurator-close-btn" onClick={handleResetAndClose} aria-label="Close modal">
          <i className="fas fa-times" />
        </button>

        {/* MODAL HEADER WITH WIZARD PROGRESS BAR */}
        <div className="configurator-modal-header">
          <div className="header-top-info">
            <span className="mahal-badge">
              <i className="fas fa-building" /> {mahal.name} ({mahal.area})
            </span>
            <h2 className="modal-headline">{t('configurator.wizardTitle')}</h2>
          </div>

          {!isSuccess && (
            <div className="wizard-steps-track">
              {[
                { step: 1, label: t('configurator.step1Title') },
                { step: 2, label: t('configurator.step2Title') },
                { step: 3, label: t('configurator.step3Title') },
                { step: 4, label: t('configurator.step4Title') },
                { step: 5, label: t('configurator.step5Title') },
                { step: 6, label: t('configurator.step6Title') },
                { step: 7, label: t('configurator.step7Title') },
              ].map((s) => (
                <button
                  key={s.step}
                  className={`step-pill-btn ${currentStep === s.step ? 'active' : currentStep > s.step ? 'completed' : ''}`}
                  onClick={() => setCurrentStep(s.step)}
                >
                  <span className="step-num">{currentStep > s.step ? '✓' : s.step}</span>
                  <span className="step-lbl">{s.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* MAIN BODY GRID: WIZARD CONTENT + LIVE COST SUMMARY PANEL */}
        {!isSuccess ? (
          <div className="configurator-body-grid">
            {/* LEFT COLUMN: STEP CONTENT */}
            <div className="wizard-step-column">
              {/* STEP 1: EVENT SELECTION */}
              {currentStep === 1 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step1Heading')}</h3>
                  <p className="step-sub">{t('configurator.step1Sub')}</p>

                  <div className="event-selection-grid">
                    {mahal.eventTypes?.map((evt) => {
                      const isSelected = selectedEvents.includes(evt);
                      return (
                        <div
                          key={evt}
                          className={`event-choice-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleEvent(evt)}
                        >
                          <div className="choice-checkbox">
                            {isSelected && <i className="fas fa-check" />}
                          </div>
                          <span className="event-name">{evt}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="selected-events-summary-bar">
                    <span>Selected Events:</span>
                    <strong>{selectedEvents.join(' + ')}</strong>
                  </div>
                </div>
              )}

              {/* STEP 2: MULTI-DAY DATES & DAILY TIMELINE SCHEDULE */}
              {currentStep === 2 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step2Heading')}</h3>
                  <p className="step-sub">{t('configurator.step2Sub')}</p>

                  <div className="date-selection-row">
                    <div className="date-field">
                      <label>{t('configurator.startDateLabel')}</label>
                      <DatePickerSelect
                        label="Event Start Date"
                        value={startDate}
                        onChange={handleStartDateChange}
                      />
                    </div>

                    <div className="date-field">
                      <label>{t('configurator.endDateLabel')}</label>
                      <DatePickerSelect
                        label="Event End Date"
                        value={endDate}
                        onChange={handleEndDateChange}
                      />
                    </div>

                    <div className="auto-calc-badge-box">
                      <span className="lbl">{t('configurator.eventDaysCalculated')}</span>
                      <strong className="val">{eventDaysCount} {eventDaysCount === 1 ? 'Day' : 'Days'}</strong>
                    </div>
                  </div>

                  {/* DAILY TIMELINE SCHEDULE */}
                  <div className="daily-schedule-timeline">
                    <h4 className="timeline-title">
                      <i className="fas fa-calendar-alt" /> {t('configurator.configureDailySchedule')} ({dailySchedules.length} Day Schedule)
                    </h4>

                    {dailySchedules.map((sch, idx) => (
                      <div key={idx} className="timeline-day-card">
                        <div className="day-badge">Day {sch.dayNum}</div>
                        <div className="day-info">
                          <input
                            type="text"
                            className="day-event-input"
                            value={sch.eventName}
                            onChange={(e) => {
                              const updated = [...dailySchedules];
                              updated[idx].eventName = e.target.value;
                              setDailySchedules(updated);
                            }}
                          />
                          <span className="day-date-str">{sch.date}</span>
                        </div>
                        <div className="day-time-inputs">
                          <select
                            value={sch.startTime}
                            onChange={(e) => {
                              const updated = [...dailySchedules];
                              updated[idx].startTime = e.target.value;
                              setDailySchedules(updated);
                            }}
                          >
                            <option value="05:00 AM">05:00 AM</option>
                            <option value="09:00 AM">09:00 AM</option>
                            <option value="10:00 AM">10:00 AM</option>
                            <option value="04:00 PM">04:00 PM</option>
                          </select>
                          <span>to</span>
                          <select
                            value={sch.endTime}
                            onChange={(e) => {
                              const updated = [...dailySchedules];
                              updated[idx].endTime = e.target.value;
                              setDailySchedules(updated);
                            }}
                          >
                            <option value="02:00 PM">02:00 PM</option>
                            <option value="04:00 PM">04:00 PM</option>
                            <option value="10:00 PM">10:00 PM</option>
                            <option value="11:00 PM">11:00 PM</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: GUESTS & ROOM ACCOMMODATION */}
              {currentStep === 3 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step3Heading')}</h3>
                  <p className="step-sub">{t('configurator.step3Sub')}</p>

                  {/* Guest Count Slider */}
                  <div className="guest-slider-box">
                    <label>{t('configurator.guestCountTitle')}: <strong>{guests} Guests</strong></label>
                    <input
                      type="range"
                      min="100"
                      max={mahal.capacityNum || 2000}
                      step="50"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="guest-range-slider"
                    />
                  </div>

                  {/* Room Dates & Nights Calculation */}
                  <div className="room-dates-row">
                    <div className="date-field">
                      <label>{t('configurator.checkInDate')}</label>
                      <DatePickerSelect
                        label="Check-In Date"
                        value={checkInDate}
                        onChange={(d) => setCheckInDate(d)}
                      />
                    </div>
                    <div className="date-field">
                      <label>{t('configurator.checkOutDate')}</label>
                      <DatePickerSelect
                        label="Check-Out Date"
                        value={checkOutDate}
                        onChange={(d) => setCheckOutDate(d)}
                      />
                    </div>
                    <div className="auto-calc-badge-box nights">
                      <span className="lbl">{t('configurator.nightsCalculated')}</span>
                      <strong className="val">{roomNightsCount} {roomNightsCount === 1 ? 'Night' : 'Nights'}</strong>
                    </div>
                  </div>

                  {/* Room Allocation breakdown */}
                  <div className="room-allocation-card">
                    <div className="included-rooms-banner">
                      <i className="fas fa-check-circle" />
                      <span>{t('configurator.includedRoomsTitle')}: <strong>{config.includedRoomsCount} AC Rooms</strong> (Included free of charge)</span>
                    </div>

                    <div className="extra-rooms-selector">
                      <label>{t('configurator.extraRoomsTitle')} (₹{config.extraRoomPricePerNight.toLocaleString()} {t('configurator.extraRoomsPriceNote')}):</label>
                      <div className="counter-control-row">
                        <button
                          className="btn-counter"
                          onClick={() => setSelectedExtraRooms(Math.max(0, selectedExtraRooms - 1))}
                        >
                          -
                        </button>
                        <span className="counter-value">{selectedExtraRooms} Extra Rooms</span>
                        <button
                          className="btn-counter"
                          onClick={() => setSelectedExtraRooms(selectedExtraRooms + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Room Availability Status */}
                    <div className="room-avail-status-chip positive">
                      <i className="fas fa-calendar-check" />
                      <span>Rooms are available for your selected stay dates ({roomNightsCount} Nights).</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: CATERING OPTIONS */}
              {currentStep === 4 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step4Heading')}</h3>
                  <p className="step-sub">{t('configurator.step4Sub')}</p>

                  <div className="choice-cards-stack">
                    {/* Option 1: In-House Catering */}
                    {config.catering.inHouseAvailable && (
                      <div
                        className={`service-option-card ${cateringChoice === 'in_house' ? 'active' : ''}`}
                        onClick={() => setCateringChoice('in_house')}
                      >
                        <div className="opt-header">
                          <input type="radio" checked={cateringChoice === 'in_house'} readOnly />
                          <span className="opt-title">{t('configurator.useMahalCatering')}</span>
                        </div>

                        {cateringChoice === 'in_house' && (
                          <div className="catering-packages-list">
                            {config.catering.packages.map((pkg) => (
                              <div
                                key={pkg.id}
                                className={`pkg-choice-item ${selectedCateringPkgId === pkg.id ? 'selected' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCateringPkgId(pkg.id);
                                }}
                              >
                                <div className="pkg-left">
                                  <strong>{pkg.name}</strong>
                                  <p>{pkg.desc}</p>
                                </div>
                                <div className="pkg-price">₹{pkg.pricePerPerson} {t('configurator.perPerson')}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Option 2: Outside Catering */}
                    <div
                      className={`service-option-card ${cateringChoice === 'outside' ? 'active' : ''} ${!config.catering.outsideAllowed ? 'disabled' : ''}`}
                      onClick={() => {
                        if (config.catering.outsideAllowed) setCateringChoice('outside');
                      }}
                    >
                      <div className="opt-header">
                        <input type="radio" checked={cateringChoice === 'outside'} disabled={!config.catering.outsideAllowed} readOnly />
                        <span className="opt-title">{t('configurator.bringOwnCaterer')}</span>
                      </div>
                      {config.catering.outsideAllowed ? (
                        <p className="opt-desc">
                          {t('configurator.outsideCateringFee')}: <strong>₹{config.catering.outsideFee.toLocaleString()}</strong>
                        </p>
                      ) : (
                        <p className="opt-desc warning-text">{t('configurator.outsideCateringNotPermitted')}</p>
                      )}
                    </div>

                    {/* Option 3: No Catering Needed */}
                    <div
                      className={`service-option-card ${cateringChoice === 'none' ? 'active' : ''}`}
                      onClick={() => setCateringChoice('none')}
                    >
                      <div className="opt-header">
                        <input type="radio" checked={cateringChoice === 'none'} readOnly />
                        <span className="opt-title">{t('configurator.noCateringNeeded')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: DECORATION OPTIONS */}
              {currentStep === 5 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step5Heading')}</h3>
                  <p className="step-sub">{t('configurator.step5Sub')}</p>

                  <div className="choice-cards-stack">
                    {/* Option 1: In-House Decoration */}
                    {config.decoration.inHouseAvailable && (
                      <div
                        className={`service-option-card ${decorChoice === 'in_house' ? 'active' : ''}`}
                        onClick={() => setDecorChoice('in_house')}
                      >
                        <div className="opt-header">
                          <input type="radio" checked={decorChoice === 'in_house'} readOnly />
                          <span className="opt-title">{t('configurator.useMahalDecor')}</span>
                        </div>

                        {decorChoice === 'in_house' && (
                          <div className="decor-packages-list">
                            {config.decoration.packages.map((pkg) => (
                              <div
                                key={pkg.id}
                                className={`pkg-choice-item ${selectedDecorPkgId === pkg.id ? 'selected' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDecorPkgId(pkg.id);
                                }}
                              >
                                <div className="pkg-left">
                                  <strong>{pkg.name}</strong>
                                  <p>{pkg.desc}</p>
                                </div>
                                <div className="pkg-price">₹{pkg.price.toLocaleString()}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Option 2: Outside Decorator */}
                    <div
                      className={`service-option-card ${decorChoice === 'outside' ? 'active' : ''} ${!config.decoration.outsideAllowed ? 'disabled' : ''}`}
                      onClick={() => {
                        if (config.decoration.outsideAllowed) setDecorChoice('outside');
                      }}
                    >
                      <div className="opt-header">
                        <input type="radio" checked={decorChoice === 'outside'} disabled={!config.decoration.outsideAllowed} readOnly />
                        <span className="opt-title">{t('configurator.bringOwnDecorator')}</span>
                      </div>
                      {config.decoration.outsideAllowed ? (
                        <p className="opt-desc">
                          {t('configurator.outsideDecorFee')}: <strong>₹{config.decoration.outsideFee.toLocaleString()}</strong>
                        </p>
                      ) : (
                        <p className="opt-desc warning-text">{t('configurator.outsideDecorNotPermitted')}</p>
                      )}
                    </div>

                    {/* Option 3: No Decoration */}
                    <div
                      className={`service-option-card ${decorChoice === 'none' ? 'active' : ''}`}
                      onClick={() => setDecorChoice('none')}
                    >
                      <div className="opt-header">
                        <input type="radio" checked={decorChoice === 'none'} readOnly />
                        <span className="opt-title">{t('configurator.noDecorNeeded')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: MUSIC & ENTERTAINMENT */}
              {currentStep === 6 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step6Heading')}</h3>
                  <p className="step-sub">{t('configurator.step6Sub')}</p>

                  <div className="choice-cards-stack">
                    {/* Option 1: Mahal Orchestra */}
                    {config.music.inHouseAvailable && (
                      <div
                        className={`service-option-card ${musicChoice === 'in_house' ? 'active' : ''}`}
                        onClick={() => setMusicChoice('in_house')}
                      >
                        <div className="opt-header">
                          <input type="radio" checked={musicChoice === 'in_house'} readOnly />
                          <span className="opt-title">{t('configurator.useMahalMusic')}</span>
                        </div>
                        <p className="opt-desc">
                          {config.music.inHousePackageName} — <strong>₹{config.music.inHousePrice.toLocaleString()}</strong>
                        </p>
                      </div>
                    )}

                    {/* Option 2: Outside Music */}
                    <div
                      className={`service-option-card ${musicChoice === 'outside' ? 'active' : ''} ${!config.music.outsideAllowed ? 'disabled' : ''}`}
                      onClick={() => {
                        if (config.music.outsideAllowed) setMusicChoice('outside');
                      }}
                    >
                      <div className="opt-header">
                        <input type="radio" checked={musicChoice === 'outside'} disabled={!config.music.outsideAllowed} readOnly />
                        <span className="opt-title">{t('configurator.bringOwnMusic')}</span>
                      </div>
                    </div>

                    {/* Option 3: No Music */}
                    <div
                      className={`service-option-card ${musicChoice === 'none' ? 'active' : ''}`}
                      onClick={() => setMusicChoice('none')}
                    >
                      <div className="opt-header">
                        <input type="radio" checked={musicChoice === 'none'} readOnly />
                        <span className="opt-title">{t('configurator.noMusicNeeded')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 7: COST BREAKDOWN & PACKAGE COMPARISON */}
              {currentStep === 7 && (
                <div className="step-pane animate-fade-in">
                  <div className="step7-header-row">
                    <div>
                      <h3 className="step-heading">{t('configurator.step7Heading')}</h3>
                      <p className="step-sub">{t('configurator.step7Sub')}</p>
                    </div>
                    <button
                      className="btn-toggle-comparison"
                      onClick={() => setShowComparison(!showComparison)}
                    >
                      <i className="fas fa-balance-scale" /> {showComparison ? 'Hide Comparison' : t('configurator.compareHeading')}
                    </button>
                  </div>

                  {/* SIDE-BY-SIDE COMPARISON BOARD */}
                  {showComparison ? (
                    <div className="comparison-board-grid">
                      <div className="compare-card option-a">
                        <span className="comp-badge">{t('configurator.optionA')}</span>
                        <h4>₹{comparisonResults.optionATotal.toLocaleString()}</h4>
                        <p>Includes Mahal Catering, Floral Decor & Traditional Orchestra.</p>
                      </div>

                      <div className="compare-card option-b">
                        <span className="comp-badge">{t('configurator.optionB')}</span>
                        <h4>₹{comparisonResults.optionBTotal.toLocaleString()}</h4>
                        <p>Self-arranged catering and decorator options.</p>
                      </div>
                    </div>
                  ) : (
                    /* ITEMIZED BREAKDOWN TABLE */
                    <div className="itemized-breakdown-card">
                      <h4 className="breakdown-hdr">{t('configurator.includedServicesHeading')}</h4>
                      <div className="included-items-chips">
                        <span className="chip"><i className="fas fa-check" /> {config.includedRoomsCount} AC Guest Rooms</span>
                        <span className="chip"><i className="fas fa-check" /> Basic Wooden Stage</span>
                        <span className="chip"><i className="fas fa-check" /> 150+ Car Parking</span>
                      </div>

                      <h4 className="breakdown-hdr mt-4">{t('configurator.optionalServicesHeading')}</h4>
                      <div className="item-line">
                        <span>{t('configurator.hallRentalTotal')} ({eventDaysCount} Days)</span>
                        <strong>₹{calcResults.hallCost.toLocaleString()}</strong>
                      </div>
                      {selectedExtraRooms > 0 && (
                        <div className="item-line">
                          <span>{t('configurator.additionalRoomsTotal')} ({selectedExtraRooms} rooms × {roomNightsCount} nights)</span>
                          <strong>₹{calcResults.extraRoomsCost.toLocaleString()}</strong>
                        </div>
                      )}
                      {cateringChoice !== 'none' && (
                        <div className="item-line">
                          <span>{t('configurator.cateringTotal')} ({guests} Guests)</span>
                          <strong>₹{calcResults.cateringCost.toLocaleString()}</strong>
                        </div>
                      )}
                      {decorChoice !== 'none' && (
                        <div className="item-line">
                          <span>{t('configurator.decorTotal')}</span>
                          <strong>₹{calcResults.decorCost.toLocaleString()}</strong>
                        </div>
                      )}
                      {musicChoice !== 'none' && (
                        <div className="item-line">
                          <span>{t('configurator.musicTotal')}</span>
                          <strong>₹{calcResults.musicCost.toLocaleString()}</strong>
                        </div>
                      )}

                      <div className="summary-calc-footer">
                        <div className="calc-row">
                          <span>{t('configurator.subtotal')}:</span>
                          <span>₹{calcResults.subtotal.toLocaleString()}</span>
                        </div>
                        <div className="calc-row">
                          <span>{t('configurator.taxLabel')}:</span>
                          <span>₹{calcResults.tax.toLocaleString()}</span>
                        </div>
                        <div className="calc-row total-highlight">
                          <span>{t('configurator.estimatedTotal')}:</span>
                          <strong>₹{calcResults.total.toLocaleString()}</strong>
                        </div>
                        <div className="deposit-schedule-box">
                          <div className="dep-line">
                            <span>{t('configurator.advanceRequired')}:</span>
                            <strong className="gold">₹{calcResults.advance.toLocaleString()}</strong>
                          </div>
                          <div className="dep-line">
                            <span>{t('configurator.remainingBalance')}:</span>
                            <span>₹{calcResults.remaining.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 8: FINAL SUBMIT REQUEST */}
              {currentStep === 8 && (
                <div className="step-pane animate-fade-in">
                  <h3 className="step-heading">{t('configurator.step8Title')}</h3>
                  <p className="step-sub">{t('details.modalSub')}</p>

                  <form className="final-request-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                      <label>{t('details.fullName')} *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sundararam"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-field">
                      <label>{t('details.phoneNumber')} *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-field">
                      <label>{t('details.specialNotes')}</label>
                      <textarea
                        rows="3"
                        placeholder="Any additional requirements for venue manager..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="form-textarea"
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn-submit-booking-request"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <i className="fas fa-spinner fa-spin" /> {t('details.submitting')}
                        </>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane" /> {t('configurator.btnSubmitRequest')}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* NAVIGATION FOOTER */}
              <div className="wizard-nav-footer">
                {currentStep > 1 && (
                  <button
                    className="btn-wizard-back"
                    onClick={() => setCurrentStep(currentStep - 1)}
                  >
                    <i className="fas fa-arrow-left" /> {t('configurator.btnBack')}
                  </button>
                )}

                {currentStep < 7 ? (
                  <button
                    className="btn-wizard-next"
                    onClick={() => setCurrentStep(currentStep + 1)}
                  >
                    <span>{t('configurator.btnNext')}</span>
                    <i className="fas fa-arrow-right" />
                  </button>
                ) : currentStep === 7 ? (
                  <button
                    className="btn-wizard-next highlight-gold"
                    onClick={() => {
                      const payload = {
                        mahalId: mahal.id,
                        mahalSlug: mahal.slug,
                        selectedEvents,
                        startDate,
                        endDate,
                        checkInDate,
                        checkOutDate,
                        guests,
                        selectedExtraRooms,
                        cateringChoice,
                        selectedCateringPkgId,
                        decorChoice,
                        selectedDecorPkgId,
                        musicChoice,
                        dailySchedules
                      };
                      localStorage.setItem('madurai_mahals_pending_booking', JSON.stringify(payload));
                      if (typeof onSaveBooking === 'function') {
                        onSaveBooking(payload);
                      }
                      onClose();
                      window.history.pushState({}, '', `/booking-review?slug=${mahal.slug}`);
                      window.dispatchEvent(new Event('popstate'));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <span>Proceed to Review & Confirm</span>
                    <i className="fas fa-arrow-right" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* RIGHT COLUMN: LIVE COST SUMMARY PANEL */}
            <div className="live-summary-panel">
              <div className="panel-inner-box">
                <span className="summary-title">LIVE ESTIMATED BUDGET</span>
                <div className="summary-total-price">
                  ₹{calcResults.total.toLocaleString()}
                </div>

                <div className="summary-quick-specs">
                  <div className="spec">
                    <span>Events:</span>
                    <strong>{selectedEvents.length} ({eventDaysCount} Days)</strong>
                  </div>
                  <div className="spec">
                    <span>Stay:</span>
                    <strong>{roomNightsCount} Nights ({config.includedRoomsCount + selectedExtraRooms} Rooms)</strong>
                  </div>
                  <div className="spec">
                    <span>Guests:</span>
                    <strong>{guests} Guests</strong>
                  </div>
                </div>

                <div className="summary-micro-breakdown">
                  <div className="micro-line">
                    <span>Hall Rental:</span>
                    <span>₹{calcResults.hallCost.toLocaleString()}</span>
                  </div>
                  {calcResults.extraRoomsCost > 0 && (
                    <div className="micro-line">
                      <span>Extra Rooms:</span>
                      <span>₹{calcResults.extraRoomsCost.toLocaleString()}</span>
                    </div>
                  )}
                  {calcResults.cateringCost > 0 && (
                    <div className="micro-line">
                      <span>Catering:</span>
                      <span>₹{calcResults.cateringCost.toLocaleString()}</span>
                    </div>
                  )}
                  {calcResults.decorCost > 0 && (
                    <div className="micro-line">
                      <span>Decoration:</span>
                      <span>₹{calcResults.decorCost.toLocaleString()}</span>
                    </div>
                  )}
                  {calcResults.musicCost > 0 && (
                    <div className="micro-line">
                      <span>Music:</span>
                      <span>₹{calcResults.musicCost.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="summary-advance-highlight">
                  <span>Advance Needed:</span>
                  <strong>₹{calcResults.advance.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* SUCCESS VIEW */
          <div className="configurator-success-card">
            <div className="success-icon-circle">
              <i className="fas fa-check-circle" />
            </div>
            <h3>{t('details.successTitle')}</h3>
            <p>{t('details.successDesc')}</p>

            <div className="success-receipt-summary">
              <p><strong>Venue:</strong> {mahal.name}</p>
              <p><strong>Event Duration:</strong> {eventDaysCount} Days ({selectedEvents.join(', ')})</p>

              <p><strong>Estimated Total:</strong> ₹{calcResults.total.toLocaleString()}</p>
              <p><strong>Advance Payable:</strong> ₹{calcResults.advance.toLocaleString()}</p>
            </div>

            <button className="btn-close-success" onClick={handleResetAndClose}>
              {t('details.closeModal')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

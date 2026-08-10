import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import DatePickerSelect from './DatePickerSelect';
import './BookingInquiryModal.css';

export default function BookingInquiryModal({ isOpen, mahal, initialDate, initialEventType, initialGuests, onClose }) {
  const { t } = useLanguage();
  const [eventDate, setEventDate] = useState(initialDate || '');
  const [eventType, setEventType] = useState(initialEventType || 'Wedding');
  const [guests, setGuests] = useState(initialGuests || 500);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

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
    onClose();
  };

  return (
    <div className="inquiry-modal-overlay" onClick={handleResetAndClose}>
      <div className="inquiry-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="inquiry-close-btn" onClick={handleResetAndClose} aria-label="Close modal">
          <i className="fas fa-times" />
        </button>

        {!isSuccess ? (
          <>
            <div className="inquiry-header">
              <span className="inquiry-badge">
                <i className="fas fa-calendar-check" /> {mahal.name}
              </span>
              <h3 className="inquiry-title">{t('details.modalTitle')}</h3>
              <p className="inquiry-sub">{t('details.modalSub')}</p>
            </div>

            <form className="inquiry-form" onSubmit={handleSubmit}>
              <div className="inquiry-grid">
                {/* Date Picker */}
                <div className="inquiry-field">
                  <label>{t('details.eventDateLabel')}</label>
                  <DatePickerSelect
                    value={eventDate}
                    onChange={(d) => setEventDate(d)}
                    placeholder={t('details.selectDatePlaceholder')}
                  />
                </div>

                {/* Event Type */}
                <div className="inquiry-field">
                  <label>{t('details.eventTypeLabel')}</label>
                  <select
                    className="inquiry-select"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                  >
                    {mahal.eventTypes?.map((evt) => (
                      <option key={evt} value={evt}>{evt}</option>
                    )) || (
                      <>
                        <option value="Wedding">Wedding / Muhurtham</option>
                        <option value="Reception">Reception</option>
                        <option value="Engagement">Engagement</option>
                        <option value="Family Function">Family Function</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Guests */}
                <div className="inquiry-field">
                  <label>{t('details.guestCountLabel')}: <strong>{guests}</strong></label>
                  <input
                    type="range"
                    min="100"
                    max={mahal.capacityNum || 2000}
                    step="50"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="inquiry-range"
                  />
                </div>

                {/* Full Name */}
                <div className="inquiry-field">
                  <label>{t('details.fullName')} *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananthakrishnan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="inquiry-input"
                  />
                </div>

                {/* Phone Number */}
                <div className="inquiry-field">
                  <label>{t('details.phoneNumber')} *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="inquiry-input"
                  />
                </div>
              </div>

              {/* Special Notes */}
              <div className="inquiry-field full-width">
                <label>{t('details.specialNotes')}</label>
                <textarea
                  rows="2"
                  placeholder="e.g. Requesting vegetarian catering quote and morning slot timing."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="inquiry-textarea"
                />
              </div>

              <div className="inquiry-summary-box">
                <div className="summary-line">
                  <span>Venue:</span>
                  <strong>{mahal.name}</strong>
                </div>
                <div className="summary-line">
                  <span>Starting Rent:</span>
                  <strong>{mahal.price}</strong>
                </div>
              </div>

              <button
                type="submit"
                className="inquiry-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin" /> {t('details.submitting')}
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane" /> {t('details.submitInquiry')}
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="inquiry-success-view">
            <div className="success-icon-circle">
              <i className="fas fa-check-circle" />
            </div>
            <h4>{t('details.successTitle')}</h4>
            <p>{t('details.successDesc')}</p>

            <div className="success-details-summary">
              <p><strong>Venue:</strong> {mahal.name}</p>
              {eventDate && <p><strong>Requested Date:</strong> {eventDate}</p>}
              <p><strong>Event:</strong> {eventType} ({guests} Guests)</p>
            </div>

            <button className="inquiry-done-btn" onClick={handleResetAndClose}>
              {t('details.closeModal')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

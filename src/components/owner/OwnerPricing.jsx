import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerPricing() {
  const { currentVenue, updateConfig, updateCurrentVenue } = useVenue();

  const [pricingState, setPricingState] = useState({
    baseHallRental: currentVenue.config?.hallRentalPerDay || currentVenue.priceNum || 150000,
    weekdayRental: 140000,
    weekendRental: 160000,
    peakSeasonRental: 185000,
    offSeasonRental: 125000,
    multiDayDiscountPercent: 10,
    extraHourCharge: 5000,
    advanceDepositPercent: currentVenue.config?.advanceDepositPercent || 25,
    taxPercent: currentVenue.config?.taxPercent || 18,
    cancellationSchedule: '45+ days: 100% refund | 20-44 days: 50% refund | <20 days: No refund'
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateConfig({
      hallRentalPerDay: Number(pricingState.baseHallRental),
      advanceDepositPercent: Number(pricingState.advanceDepositPercent),
      taxPercent: Number(pricingState.taxPercent),
      seasonalPricing: {
        weekday: Number(pricingState.weekdayRental),
        weekend: Number(pricingState.weekendRental),
        peak: Number(pricingState.peakSeasonRental),
        offSeason: Number(pricingState.offSeasonRental),
        multiDayDiscountPercent: Number(pricingState.multiDayDiscountPercent),
        extraHourCharge: Number(pricingState.extraHourCharge)
      }
    });

    updateCurrentVenue({
      priceNum: Number(pricingState.baseHallRental),
      price: `₹${Number(pricingState.baseHallRental).toLocaleString()}`
    });

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="owner-pricing-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Pricing & Tariff Engine</h1>
          <p className="welcome-greeting-sub">
            Manage base hall rentals, seasonal wedding tariffs, multi-day discounts, taxes, and deposit rules.
          </p>
        </div>
      </div>

      {isSaved && (
        <div style={{ background: '#E6F4EA', border: '1px solid #A8DAB5', color: '#0D652D', padding: '12px 18px', borderRadius: 8, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-check-circle" />
          <span>Pricing rules saved successfully! All customer quote calculators will now reflect these rates.</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* Hall Rental Pricing */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-money-bill-wave" /> Hall Rental Rates by Season</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Standard Base Price / Day (₹) *</label>
                <input
                  type="number"
                  required
                  value={pricingState.baseHallRental}
                  onChange={(e) => setPricingState({ ...pricingState, baseHallRental: e.target.value })}
                  className="owner-form-input"
                />
                <span style={{ fontSize: '0.74rem', color: '#718096' }}>Default starting rate shown on venue card</span>
              </div>

              <div className="owner-form-field">
                <label>Weekday Tariff (Mon–Thu) (₹)</label>
                <input
                  type="number"
                  value={pricingState.weekdayRental}
                  onChange={(e) => setPricingState({ ...pricingState, weekdayRental: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Weekend Tariff (Fri–Sun) (₹)</label>
                <input
                  type="number"
                  value={pricingState.weekendRental}
                  onChange={(e) => setPricingState({ ...pricingState, weekendRental: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Peak Muhurtham Season Tariff (₹)</label>
                <input
                  type="number"
                  value={pricingState.peakSeasonRental}
                  onChange={(e) => setPricingState({ ...pricingState, peakSeasonRental: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Off-Season / Monsoon Tariff (₹)</label>
                <input
                  type="number"
                  value={pricingState.offSeasonRental}
                  onChange={(e) => setPricingState({ ...pricingState, offSeasonRental: e.target.value })}
                  className="owner-form-input"
                />
              </div>

              <div className="owner-form-field">
                <label>Multi-Day Booking Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={pricingState.multiDayDiscountPercent}
                  onChange={(e) => setPricingState({ ...pricingState, multiDayDiscountPercent: e.target.value })}
                  className="owner-form-input"
                />
                <span style={{ fontSize: '0.74rem', color: '#718096' }}>Applied when customer selects 2 or more days</span>
              </div>
            </div>
          </div>
        </div>

        {/* Taxes & Advance Deposits */}
        <div className="panel-card">
          <div className="panel-card-header">
            <h3><i className="fas fa-percentage" /> Deposits, Overtime & Taxes</h3>
          </div>
          <div className="panel-card-body">
            <div className="owner-form-grid">
              <div className="owner-form-field">
                <label>Required Advance Booking Deposit (%) *</label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  required
                  value={pricingState.advanceDepositPercent}
                  onChange={(e) => setPricingState({ ...pricingState, advanceDepositPercent: e.target.value })}
                  className="owner-form-input"
                />
                <span style={{ fontSize: '0.74rem', color: '#718096' }}>Typically 25% across Madurai mahals</span>
              </div>

              <div className="owner-form-field">
                <label>GST / Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="28"
                  value={pricingState.taxPercent}
                  onChange={(e) => setPricingState({ ...pricingState, taxPercent: e.target.value })}
                  className="owner-form-input"
                />
                <span style={{ fontSize: '0.74rem', color: '#718096' }}>Standard 18% GST for hospitality venue services</span>
              </div>

              <div className="owner-form-field">
                <label>Extra Hour Overtime Charge (₹ / hr)</label>
                <input
                  type="number"
                  min="0"
                  value={pricingState.extraHourCharge}
                  onChange={(e) => setPricingState({ ...pricingState, extraHourCharge: e.target.value })}
                  className="owner-form-input"
                />
              </div>
            </div>

            <div className="owner-form-field" style={{ marginTop: 14 }}>
              <label>Cancellation Penalty Schedule</label>
              <input
                type="text"
                value={pricingState.cancellationSchedule}
                onChange={(e) => setPricingState({ ...pricingState, cancellationSchedule: e.target.value })}
                className="owner-form-input"
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, marginBottom: 40 }}>
          <button type="submit" className="btn-owner-primary" style={{ padding: '12px 28px' }}>
            <i className="fas fa-save" /> Save All Pricing Rules
          </button>
        </div>
      </form>
    </div>
  );
}

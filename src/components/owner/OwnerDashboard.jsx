import React, { useState, useEffect } from 'react';
import { useVenue } from '../../context/VenueContext';
import OwnerSidebar from './OwnerSidebar';
import OwnerHeader from './OwnerHeader';
import OwnerOverview from './OwnerOverview';
import OwnerBookings from './OwnerBookings';
import OwnerRequests from './OwnerRequests';
import OwnerCalendar from './OwnerCalendar';
import OwnerMyMahal from './OwnerMyMahal';
import OwnerLayoutDesigner from './OwnerLayoutDesigner';
import OwnerRooms from './OwnerRooms';
import OwnerCatering from './OwnerCatering';
import OwnerDecoration from './OwnerDecoration';
import OwnerEntertainment from './OwnerEntertainment';
import OwnerPricing from './OwnerPricing';
import OwnerCustomers from './OwnerCustomers';
import OwnerMessages from './OwnerMessages';
import OwnerReviews from './OwnerReviews';
import OwnerEarnings from './OwnerEarnings';
import OwnerVerification from './OwnerVerification';
import OwnerSettings from './OwnerSettings';

import BookingDetailsModal from './BookingDetailsModal';
import PriceAdjustmentModal from './PriceAdjustmentModal';
import BlockDatesModal from './BlockDatesModal';
import AddBookingModal from './AddBookingModal';
import OwnerOnboardingModal from './OwnerOnboardingModal';
import OwnerOnboardingBanner from './OwnerOnboardingBanner';

import './OwnerDashboard.css';

export default function OwnerDashboard() {
  const { currentVenue } = useVenue();

  // Active Tab state
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') || 'overview';
  });

  useEffect(() => {
    const handlePop = () => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab) setActiveTab(tab);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modals state
  const [activeBookingForDetails, setActiveBookingForDetails] = useState(null);
  const [activeBookingForQuoteAdjustment, setActiveBookingForQuoteAdjustment] = useState(null);
  const [blockDatesModalData, setBlockDatesModalData] = useState(null);
  const [addBookingModalOpen, setAddBookingModalOpen] = useState(false);

  // Onboarding Modal state
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);

  // Auto-prompt onboarding if profile is incomplete
  useEffect(() => {
    if (currentVenue && currentVenue.onboardingComplete === false && !localStorage.getItem(`dismiss_onboarding_${currentVenue.id}`)) {
      setOnboardingStep(currentVenue.onboardingStep || 1);
    }
  }, [currentVenue?.id]);

  const handleOpenOnboarding = (step = 1) => {
    setOnboardingStep(step);
    setOnboardingModalOpen(true);
  };

  const handleOpenBookingDetails = (booking) => {
    setActiveBookingForDetails(booking);
  };

  const handleOpenAdjustQuote = (booking) => {
    setActiveBookingForQuoteAdjustment(booking);
  };

  const handleOpenBlockDates = (dateStr) => {
    setBlockDatesModalData({ initialDate: dateStr || new Date().toISOString().split('T')[0] });
  };

  const handleOpenAddBooking = () => {
    setAddBookingModalOpen(true);
  };

  return (
    <div className="owner-dashboard-root">
      {/* ── 1. FIXED PROFESSIONAL SIDEBAR ── */}
      <OwnerSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* ── MAIN CONTENT WORKSPACE ── */}
      <div className="owner-main-body">
        {/* ── 2. TOP HEADER ── */}
        <OwnerHeader
          mobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
          setActiveTab={setActiveTab}
        />

        {/* Onboarding Progress Banner */}
        <OwnerOnboardingBanner onOpenOnboarding={handleOpenOnboarding} />

        {/* ── ACTIVE VIEW ROUTER ── */}
        <main className="owner-view-content">
          {activeTab === 'overview' && (
            <OwnerOverview
              setActiveTab={setActiveTab}
              onOpenBookingDetails={handleOpenBookingDetails}
              onOpenBlockDates={handleOpenBlockDates}
              onOpenAddBooking={handleOpenAddBooking}
              onOpenOnboarding={handleOpenOnboarding}
            />
          )}

          {activeTab === 'bookings' && (
            <OwnerBookings
              onOpenBookingDetails={handleOpenBookingDetails}
              onOpenAddBooking={handleOpenAddBooking}
              onOpenAdjustQuote={handleOpenAdjustQuote}
            />
          )}

          {activeTab === 'requests' && (
            <OwnerRequests
              onOpenBookingDetails={handleOpenBookingDetails}
              onOpenAdjustQuote={handleOpenAdjustQuote}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'calendar' && (
            <OwnerCalendar
              onOpenBookingDetails={handleOpenBookingDetails}
              onOpenBlockDates={handleOpenBlockDates}
            />
          )}

          {activeTab === 'my-mahal' && (
            <OwnerMyMahal onOpenOnboarding={handleOpenOnboarding} />
          )}

          {activeTab === 'layout-designer' && (
            <OwnerLayoutDesigner />
          )}

          {activeTab === 'rooms' && (
            <OwnerRooms />
          )}

          {activeTab === 'catering' && (
            <OwnerCatering />
          )}

          {activeTab === 'decoration' && (
            <OwnerDecoration />
          )}

          {activeTab === 'entertainment' && (
            <OwnerEntertainment />
          )}

          {activeTab === 'pricing' && (
            <OwnerPricing />
          )}

          {activeTab === 'customers' && (
            <OwnerCustomers
              onOpenBookingDetails={handleOpenBookingDetails}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'messages' && (
            <OwnerMessages
              onOpenBookingDetails={handleOpenBookingDetails}
            />
          )}

          {activeTab === 'reviews' && (
            <OwnerReviews />
          )}

          {activeTab === 'earnings' && (
            <OwnerEarnings
              onOpenBookingDetails={handleOpenBookingDetails}
            />
          )}

          {activeTab === 'verification' && (
            <OwnerVerification />
          )}

          {activeTab === 'settings' && (
            <OwnerSettings />
          )}
        </main>
      </div>

      {/* ── MODALS ── */}
      <OwnerOnboardingModal
        isOpen={onboardingModalOpen}
        onClose={() => setOnboardingModalOpen(false)}
        initialStep={onboardingStep}
      />

      {activeBookingForDetails && (
        <BookingDetailsModal
          booking={activeBookingForDetails}
          onClose={() => setActiveBookingForDetails(null)}
          onOpenAdjustQuote={handleOpenAdjustQuote}
        />
      )}

      {activeBookingForQuoteAdjustment && (
        <PriceAdjustmentModal
          booking={activeBookingForQuoteAdjustment}
          onClose={() => setActiveBookingForQuoteAdjustment(null)}
        />
      )}

      {blockDatesModalData && (
        <BlockDatesModal
          initialDate={blockDatesModalData.initialDate}
          onClose={() => setBlockDatesModalData(null)}
        />
      )}

      {addBookingModalOpen && (
        <AddBookingModal
          onClose={() => setAddBookingModalOpen(false)}
        />
      )}
    </div>
  );
}

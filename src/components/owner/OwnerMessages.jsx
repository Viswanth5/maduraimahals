import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerMessages({ onOpenBookingDetails }) {
  const { bookings, messages, sendMessage } = useVenue();

  const [activeBookingId, setActiveBookingId] = useState(() => {
    return bookings[0]?.id || 'MM-782910';
  });

  const [replyText, setReplyText] = useState('');

  const activeBooking = bookings.find(b => b.id === activeBookingId) || bookings[0];
  const threadMessages = messages[activeBookingId] || [];

  const handleSend = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeBookingId) return;
    sendMessage(activeBookingId, replyText.trim(), 'owner');
    setReplyText('');
  };

  const handleQuickReply = (text) => {
    sendMessage(activeBookingId, text, 'owner');
  };

  return (
    <div className="owner-messages-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Customer Messages & Inquiries</h1>
          <p className="welcome-greeting-sub">
            Direct real-time communication with customers regarding event timelines, special requests, and quotes.
          </p>
        </div>
      </div>

      {/* Messages Two-Pane Layout */}
      <div className="panel-card" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', minHeight: 520, margin: 0 }}>
        {/* Left Thread List */}
        <div style={{ borderRight: '1px solid #EAE6DE', overflowY: 'auto' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #EAE6DE', background: '#FAF7F2' }}>
            <strong style={{ fontSize: '0.84rem', color: '#111827' }}>Conversation Threads ({bookings.length})</strong>
          </div>

          <div>
            {bookings.map(b => {
              const bMsgs = messages[b.id] || [];
              const lastMsg = bMsgs[bMsgs.length - 1];
              const isSelected = b.id === activeBookingId;

              return (
                <div
                  key={b.id}
                  onClick={() => setActiveBookingId(b.id)}
                  style={{
                    padding: '14px 16px',
                    borderBottom: '1px solid #F0ECE4',
                    cursor: 'pointer',
                    background: isSelected ? '#F5FAF8' : '#FFFFFF',
                    borderLeft: isSelected ? '4px solid #0F5340' : '4px solid transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                    <strong style={{ fontSize: '0.86rem', color: '#111827' }}>{b.customerName}</strong>
                    <span style={{ fontSize: '0.7rem', color: '#718096' }}>{b.startDate}</span>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#0F5340', fontWeight: 600, marginBottom: 4 }}>
                    {b.id} • {b.eventType}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#5A6A78', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {lastMsg ? lastMsg.text : 'No messages yet'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Chat Pane */}
        <div style={{ display: 'flex', flexDirection: 'column', background: '#FAF7F2' }}>
          {activeBooking ? (
            <>
              {/* Thread Header */}
              <div
                style={{
                  padding: '14px 20px',
                  background: '#FFFFFF',
                  borderBottom: '1px solid #EAE6DE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
                    {activeBooking.customerName}
                  </h3>
                  <span style={{ fontSize: '0.76rem', color: '#718096' }}>
                    Ref: <strong>{activeBooking.id}</strong> • Event: {activeBooking.eventType} ({activeBooking.startDate}) • Phone: {activeBooking.customerPhone}
                  </span>
                </div>
                <button className="btn-owner-secondary btn-sm" onClick={() => onOpenBookingDetails(activeBooking)}>
                  <i className="fas fa-file-invoice" /> Booking Summary
                </button>
              </div>

              {/* Chat Message List */}
              <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {threadMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#718096', fontSize: '0.84rem' }}>
                    No messages yet in this conversation. Type a message below to reach out to the customer.
                  </div>
                ) : (
                  threadMessages.map((m, idx) => {
                    const isOwner = m.sender === 'owner';
                    return (
                      <div
                        key={idx}
                        style={{
                          alignSelf: isOwner ? 'flex-end' : 'flex-start',
                          maxWidth: '75%',
                          background: isOwner ? '#0B3B2D' : '#FFFFFF',
                          color: isOwner ? '#FFFFFF' : '#1F2937',
                          padding: '12px 16px',
                          borderRadius: isOwner ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                          border: isOwner ? 'none' : '1px solid #EAE6DE'
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: isOwner ? '#E5C96B' : '#718096', marginBottom: 3, fontWeight: 600 }}>
                          {m.senderName}
                        </div>
                        <div style={{ fontSize: '0.86rem', lineHeight: 1.45 }}>
                          {m.text}
                        </div>
                        <div style={{ fontSize: '0.65rem', color: isOwner ? 'rgba(255,255,255,0.6)' : '#9CA3AF', textAlign: 'right', marginTop: 4 }}>
                          {m.time}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Quick Reply Suggestions */}
              <div style={{ padding: '8px 20px', background: '#F5EFE6', borderTop: '1px solid #EADBBE', display: 'flex', gap: 8, overflowX: 'auto' }}>
                <span style={{ fontSize: '0.72rem', color: '#8C6A10', fontWeight: 700, alignSelf: 'center' }}>Quick:</span>
                <button className="action-chip-btn" style={{ padding: '3px 8px', fontSize: '0.74rem' }} onClick={() => handleQuickReply('Vanakkam! Your booking dates are available. We have confirmed your reservation.')}>
                  "Dates Available & Confirmed"
                </button>
                <button className="action-chip-btn" style={{ padding: '3px 8px', fontSize: '0.74rem' }} onClick={() => handleQuickReply('We have updated the quote with your requested stage floral decor. Please review on your dashboard.')}>
                  "Quote Updated with Decor"
                </button>
                <button className="action-chip-btn" style={{ padding: '3px 8px', fontSize: '0.74rem' }} onClick={() => handleQuickReply('You are welcome to visit our Mahal any day between 09:00 AM to 07:00 PM for venue inspection.')}>
                  "Venue Inspection Welcome"
                </button>
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSend} style={{ padding: '14px 20px', background: '#FFFFFF', borderTop: '1px solid #EAE6DE', display: 'flex', gap: 10 }}>
                <input
                  type="text"
                  placeholder="Type message to customer..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="owner-form-input"
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn-owner-primary" disabled={!replyText.trim()}>
                  <i className="fas fa-paper-plane" /> Send
                </button>
              </form>
            </>
          ) : (
            <div style={{ padding: 40, textAlign: 'center', color: '#718096' }}>
              Select a conversation thread to view messages
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

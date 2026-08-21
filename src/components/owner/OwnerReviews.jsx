import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerReviews() {
  const { currentVenue } = useVenue();

  const [reviews, setReviews] = useState([
    {
      id: 'rev_1',
      author: 'S. Muthukrishnan',
      eventType: 'Daughter Wedding',
      date: 'July 2026',
      rating: 5,
      comment: 'Superb air conditioning and magnificent stage for our daughter’s wedding. The 600-capacity dining hall easily handled our 1,000 guests across 2 batches. Very courteous management by Kumar sir.',
      ownerReply: 'Thank you very much Muthukrishnan sir for your kind words. It was our pleasure hosting your daughter’s sacred wedding at Meenakshi Grand Palace.'
    },
    {
      id: 'rev_2',
      author: 'Priya & Vignesh',
      eventType: 'Wedding & Reception',
      date: 'June 2026',
      rating: 5,
      comment: 'The natural jasmine floral decor canopy was breathtaking! All our Chennai relatives were impressed by the spacious car parking and clean bridal suites.',
      ownerReply: ''
    },
    {
      id: 'rev_3',
      author: 'R. Soundararajan',
      eventType: 'Engagement Function',
      date: 'May 2026',
      rating: 4,
      comment: 'Excellent central hall acoustics and generator backup. Catering service was punctual. Overall very satisfied experience.',
      ownerReply: 'Thank you Soundararajan sir. We look forward to serving your family again!'
    }
  ]);

  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const handleSaveReply = (reviewId) => {
    if (!replyText.trim()) return;
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, ownerReply: replyText.trim() } : r));
    setReplyingId(null);
    setReplyText('');
  };

  return (
    <div className="owner-reviews-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Customer Reviews & Ratings</h1>
          <p className="welcome-greeting-sub">
            Monitor guest feedback, rating distribution, and post official responses as venue management.
          </p>
        </div>
      </div>

      {/* Ratings Overview Card */}
      <div className="panel-card" style={{ padding: '24px', marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 32, alignItems: 'center' }}>
          <div style={{ textAlign: 'center', borderRight: '1px solid #EAE6DE', paddingRight: 24 }}>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: '#111827', lineHeight: 1 }}>
              {currentVenue.rating || 4.9}
            </div>
            <div style={{ color: '#D4AF37', fontSize: '1.2rem', margin: '6px 0' }}>
              ★★★★★
            </div>
            <div style={{ fontSize: '0.8rem', color: '#718096' }}>
              Based on <strong>{currentVenue.reviewCount || 126}</strong> verified reviews
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { star: 5, pct: 92, count: 116 },
                { star: 4, pct: 6, count: 8 },
                { star: 3, pct: 2, count: 2 },
                { star: 2, pct: 0, count: 0 },
                { star: 1, pct: 0, count: 0 }
              ].map(item => (
                <div key={item.star} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem' }}>
                  <span style={{ width: 40, fontWeight: 600, color: '#4A5568' }}>{item.star} Star</span>
                  <div style={{ flex: 1, height: 8, background: '#F0ECE4', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${item.pct}%`, height: '100%', background: '#0F5340', borderRadius: 4 }} />
                  </div>
                  <span style={{ width: 40, textAlign: 'right', color: '#718096' }}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-comments" /> Recent Customer Reviews</h3>
        </div>
        <div className="panel-card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {reviews.map(rev => (
              <div
                key={rev.id}
                style={{
                  padding: '18px 20px',
                  background: '#FAF7F2',
                  border: '1px solid #EAE6DE',
                  borderRadius: 8
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <strong style={{ fontSize: '0.95rem', color: '#111827' }}>{rev.author}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#718096', marginLeft: 8 }}>
                      • {rev.eventType} ({rev.date})
                    </span>
                  </div>
                  <div style={{ color: '#D4AF37', fontSize: '0.9rem' }}>
                    {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                  </div>
                </div>

                <p style={{ fontSize: '0.88rem', color: '#374151', lineHeight: 1.5, marginBottom: 12 }}>
                  "{rev.comment}"
                </p>

                {/* Owner Reply if exists */}
                {rev.ownerReply ? (
                  <div
                    style={{
                      background: '#FFFFFF',
                      padding: '12px 16px',
                      borderRadius: 6,
                      borderLeft: '3px solid #0F5340',
                      borderTop: '1px solid #EAE6DE',
                      borderRight: '1px solid #EAE6DE',
                      borderBottom: '1px solid #EAE6DE',
                      marginTop: 10
                    }}
                  >
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0F5340', marginBottom: 4 }}>
                      <i className="fas fa-reply" /> Response from Mahal Management:
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#4A5568' }}>
                      {rev.ownerReply}
                    </div>
                  </div>
                ) : (
                  <div>
                    {replyingId === rev.id ? (
                      <div style={{ marginTop: 10 }}>
                        <textarea
                          rows={3}
                          placeholder="Write a professional response to this guest review..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="owner-form-textarea"
                          style={{ width: '100%', marginBottom: 8 }}
                        />
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button className="btn-owner-secondary btn-sm" onClick={() => setReplyingId(null)}>
                            Cancel
                          </button>
                          <button className="btn-owner-primary btn-sm" onClick={() => handleSaveReply(rev.id)}>
                            <i className="fas fa-paper-plane" /> Post Response
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="btn-owner-secondary btn-sm"
                        onClick={() => {
                          setReplyingId(rev.id);
                          setReplyText('');
                        }}
                      >
                        <i className="fas fa-reply" /> Respond to Guest
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

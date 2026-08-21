import React, { useState } from 'react';
import { useVenue } from '../../context/VenueContext';

export default function OwnerVerification() {
  const { currentVenue } = useVenue();

  const ver = currentVenue.verificationDetails || {
    status: 'verified',
    verifiedDate: '15 January 2026',
    gstNumber: '33AAACM1234K1ZV',
    fireNocRef: 'MDU/FIRE/NOC-2025-9982',
    tradeLicense: 'CORP-MDU-TL-84729',
    fssaiNumber: '12423015000452',
    electricitySanctionKw: '125 kW HT'
  };

  const [documents, setDocuments] = useState([
    {
      id: 'doc_gst',
      title: 'GST Registration Certificate',
      refNo: ver.gstNumber,
      status: 'verified',
      date: 'Verified on Jan 15, 2026'
    },
    {
      id: 'doc_fire',
      title: 'Madurai Fire & Rescue Safety NOC',
      refNo: ver.fireNocRef,
      status: 'verified',
      date: 'Valid till Dec 2027'
    },
    {
      id: 'doc_trade',
      title: 'Madurai Municipal Corporation Trade License',
      refNo: ver.tradeLicense,
      status: 'verified',
      date: 'Valid for FY 2026-27'
    },
    {
      id: 'doc_fssai',
      title: 'FSSAI Food Safety Hygiene License',
      refNo: ver.fssaiNumber,
      status: 'verified',
      date: 'Verified on Aug 18, 2026'
    },
    {
      id: 'doc_eb',
      title: 'TANGEDCO Electricity Sanction Load (HT)',
      refNo: ver.electricitySanctionKw,
      status: 'verified',
      date: 'Verified'
    }
  ]);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDocTitle, setSelectedDocTitle] = useState('');

  const isFullyVerified = currentVenue.isVerified && ver.status === 'verified';

  return (
    <div className="owner-verification-view">
      {/* Header */}
      <div className="owner-welcome-bar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="welcome-greeting-title">Venue Verification & Compliance</h1>
          <p className="welcome-greeting-sub">
            MaduraiMahals Trust & Safety compliance documents, safety certificates, and verified badge status.
          </p>
        </div>
      </div>

      {/* Verification Status Banner */}
      <div
        className="panel-card"
        style={{
          padding: '24px',
          background: isFullyVerified ? '#F4FBF7' : '#FFFDF9',
          border: isFullyVerified ? '1px solid #A8DAB5' : '1px solid #FDE68A',
          marginBottom: 24
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: isFullyVerified ? '#0F5340' : '#D97706',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              flexShrink: 0
            }}
          >
            <i className={`fas ${isFullyVerified ? 'fa-shield-alt' : 'fa-clock'}`} />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                {isFullyVerified ? 'Officially Verified Luxury Venue' : 'Verification In Progress'}
              </h2>
              <span
                style={{
                  background: isFullyVerified ? '#E6F4EA' : '#FEF3C7',
                  color: isFullyVerified ? '#0D652D' : '#B45309',
                  border: isFullyVerified ? '1px solid #A8DAB5' : '1px solid #FCD34D',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '2px 10px',
                  borderRadius: 20
                }}
              >
                {isFullyVerified ? 'Verified Partner' : 'Documents Under Audit'}
              </span>
            </div>

            <p style={{ fontSize: '0.86rem', color: '#4A5568', margin: 0 }}>
              {isFullyVerified
                ? `All mandatory compliance certificates have been inspected and verified by MaduraiMahals Legal & Safety Auditors on ${ver.verifiedDate}. The 'Verified Venue' trust badge is actively displayed on your public listing.`
                : 'Please upload the pending renewal certificates to maintain your Verified Venue status.'}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, color: '#4A5568', marginBottom: 6 }}>
            <span>Verification Checklist Progress</span>
            <span style={{ color: '#0F5340' }}>100% Complete (5 / 5 Documents Verified)</span>
          </div>
          <div style={{ height: 8, background: '#E5E0D8', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: '100%', height: '100%', background: '#0F5340', borderRadius: 4 }} />
          </div>
        </div>
      </div>

      {/* Submitted Documents Checklist */}
      <div className="panel-card">
        <div className="panel-card-header">
          <h3><i className="fas fa-file-signature" /> Submitted Legal & Safety Certificates</h3>
          <button className="panel-header-action" onClick={() => { setSelectedDocTitle('Compliance Document'); setUploadModalOpen(true); }}>
            <i className="fas fa-upload" /> Upload Renewal
          </button>
        </div>
        <div className="owner-data-table-wrapper">
          <table className="owner-table">
            <thead>
              <tr>
                <th>Certificate / Document</th>
                <th>Registration / NOC Ref No.</th>
                <th>Validity & Verification</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {documents.map(doc => (
                <tr key={doc.id}>
                  <td>
                    <strong>{doc.title}</strong>
                  </td>
                  <td>
                    <code style={{ background: '#F0ECE4', padding: '3px 8px', borderRadius: 4, fontSize: '0.8rem', color: '#1F2937' }}>
                      {doc.refNo}
                    </code>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.82rem', color: '#4A5568' }}>{doc.date}</div>
                  </td>
                  <td>
                    <span className="status-pill confirmed">
                      <i className="fas fa-check-circle" /> Verified
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-owner-secondary btn-sm"
                      onClick={() => {
                        setSelectedDocTitle(doc.title);
                        setUploadModalOpen(true);
                      }}
                    >
                      <i className="fas fa-sync" /> Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      {uploadModalOpen && (
        <div className="owner-modal-overlay">
          <div className="owner-modal-card" style={{ maxWidth: 480 }}>
            <div className="owner-modal-header">
              <h3>Upload {selectedDocTitle}</h3>
              <button className="owner-modal-close" onClick={() => setUploadModalOpen(false)}>✕</button>
            </div>
            <div className="owner-modal-body">
              <div className="owner-form-field" style={{ marginBottom: 14 }}>
                <label>Document Reference Number *</label>
                <input type="text" required placeholder="e.g. MDU-NOC-2026-XXXX" className="owner-form-input" />
              </div>
              <div className="owner-form-field">
                <label>Document File (PDF / JPEG) *</label>
                <input type="file" accept=".pdf,image/*" className="owner-form-input" style={{ padding: '8px' }} />
              </div>
            </div>
            <div className="owner-modal-footer">
              <button className="btn-owner-secondary" onClick={() => setUploadModalOpen(false)}>
                Cancel
              </button>
              <button className="btn-owner-primary" onClick={() => { alert('Document submitted for audit verification!'); setUploadModalOpen(false); }}>
                <i className="fas fa-cloud-upload-alt" /> Submit for Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

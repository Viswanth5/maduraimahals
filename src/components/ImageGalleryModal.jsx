import { useEffect, useState, useCallback } from 'react';
import './ImageGalleryModal.css';

export default function ImageGalleryModal({ isOpen, images = [], initialIndex = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, isOpen]);

  const handleNext = useCallback(() => {
    setCurrentIndex(prev => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex(prev => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleNext, handlePrev, onClose]);

  if (!isOpen || !images.length) return null;

  const activeImage = images[currentIndex] || images[0];

  return (
    <div className="gallery-modal-overlay" onClick={onClose}>
      <div className="gallery-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header bar */}
        <div className="gallery-modal-header">
          <div className="gallery-modal-counter">
            <span className="current-idx">{currentIndex + 1}</span>
            <span className="sep">/</span>
            <span className="total-count">{images.length}</span>
            {activeImage.category && (
              <span className="gallery-cat-pill">{activeImage.category}</span>
            )}
          </div>

          <div className="gallery-modal-title">
            {activeImage.title || 'Mahal Photograph'}
          </div>

          <button className="gallery-close-btn" onClick={onClose} aria-label="Close gallery">
            <i className="fas fa-times" />
          </button>
        </div>

        {/* Main image viewer with smooth fade */}
        <div className="gallery-modal-stage">
          <button className="gallery-nav-btn prev" onClick={handlePrev} aria-label="Previous photo">
            <i className="fas fa-chevron-left" />
          </button>

          <div className="gallery-main-image-wrapper">
            <img
              key={activeImage.url}
              src={activeImage.url}
              alt={activeImage.title || 'Venue image'}
              className="gallery-main-img"
            />
          </div>

          <button className="gallery-nav-btn next" onClick={handleNext} aria-label="Next photo">
            <i className="fas fa-chevron-right" />
          </button>
        </div>

        {/* Bottom thumbnail carousel strip */}
        <div className="gallery-thumbs-bar">
          {images.map((img, idx) => (
            <button
              key={img.url + idx}
              className={`gallery-thumb-item ${idx === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(idx)}
            >
              <img src={img.url} alt={img.title || ''} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

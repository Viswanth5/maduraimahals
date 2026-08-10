import { useEffect, useRef, useState, useMemo } from 'react';
import './SearchSelect.css';

export default function SearchSelect({
  icon,
  label,
  displayValue,
  options = [], // Array of string or { val, label }
  selectedValue,
  isOpen,
  onToggle,
  onChange,
  hasActiveDot = false,
}) {
  const fieldRef = useRef(null);
  const menuRef = useRef(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [openUpward, setOpenUpward] = useState(false);

  // Normalize options array
  const normalizedOptions = useMemo(() => {
    if (!Array.isArray(options)) return [];
    return options.map(opt =>
      typeof opt === 'object' && opt !== null ? opt : { val: opt, label: opt }
    );
  }, [options]);


  // Reset highlighted index when menu opens/closes
  useEffect(() => {
    if (isOpen) {
      const idx = normalizedOptions.findIndex(opt => opt.val === selectedValue);
      setHighlightedIndex(idx >= 0 ? idx : 0);

      // Check viewport space to flip upward if near screen bottom on mobile/tablet
      if (fieldRef.current) {
        const rect = fieldRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        setOpenUpward(spaceBelow < 340 && rect.top > 340);
      }
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, selectedValue, normalizedOptions]);


  // Handle Keyboard Navigation (Accessibility)
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        onToggle();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      onToggle(false);
      fieldRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % normalizedOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + normalizedOptions.length) % normalizedOptions.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < normalizedOptions.length) {
        const chosen = normalizedOptions[highlightedIndex];
        onChange(chosen.val);
        onToggle(false);
      }
    }
  };

  return (
    <div
      ref={fieldRef}
      tabIndex={0}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-label={label}
      className={`search-field ${isOpen ? 'active-field' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="field-label-row">
        {icon && <i className={icon} />}
        <span>{label}</span>
        {hasActiveDot && <span className="active-dot">•</span>}
      </div>

      <div className="field-value-row">
        <span className="field-value">{displayValue}</span>
        <i className={`fas fa-chevron-down caret-icon ${isOpen ? 'rotated' : ''}`} />
      </div>

      {/* Floating Custom Select Dropdown */}
      {isOpen && (
        <div
          ref={menuRef}
          role="listbox"
          className={`custom-select-menu ${openUpward ? 'open-upward' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          {normalizedOptions.map((opt, index) => {
            const isSelected = selectedValue === opt.val;
            const isHighlighted = highlightedIndex === index;
            return (
              <div
                key={opt.val}
                role="option"
                aria-selected={isSelected}
                className={`select-menu-item ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => {
                  onChange(opt.val);
                  onToggle(false);
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <i className="fas fa-check check-icon" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button, Icon } from '@/components/mentorled';

interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  options,
  selected,
  onChange,
  placeholder = 'All',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const clearAll = () => {
    onChange([]);
    setIsOpen(false);
  };

  const selectedLabels = selected
    .map((val) => options.find((opt) => opt.value === val)?.label)
    .filter(Boolean)
    .join(', ');

  return (
    <div className="app-pop" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="ml-btn ml-btn--secondary ml-btn--sm"
        style={{ fontWeight: 500 }}
      >
        <Icon name="filter" size={16} />
        <span>
          {label}: {selected.length > 0 ? selectedLabels : placeholder}
        </span>
      </button>

      {isOpen && (
        <div className="app-pop__panel" style={{ left: 0, right: 'auto', width: 256 }} role="listbox" aria-multiselectable="true" aria-label={`Filter by ${label}`}>
          <div className="app-pop__head">
            <h3>Filter by {label}</h3>
            {selected.length > 0 && (
              <Button variant="link" size="sm" onClick={clearAll}>
                Clear All
              </Button>
            )}
          </div>
          <div className="app-pop__list" style={{ maxHeight: 240 }}>
            {options.map((option) => {
              const isSelected = selected.includes(option.value);
              return (
                <button
                  type="button"
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => toggleOption(option.value)}
                  className="app-menuitem"
                  style={{ justifyContent: 'space-between', fontWeight: isSelected ? 600 : 400 }}
                >
                  <span>{option.label}</span>
                  {isSelected && <Icon name="check" size={16} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

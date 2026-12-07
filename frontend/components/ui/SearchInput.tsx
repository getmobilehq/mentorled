'use client';

import React from 'react';
import { IconButton, SearchField } from '@/components/mentorled';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/** Mentorled SearchField with a clear button. */
export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange, placeholder = 'Search', className = '' }) => (
  <div className={`app-searchinput ${className}`}>
    <SearchField value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} label={placeholder} />
    {value ? <IconButton icon="x" label="Clear search" size="sm" onClick={() => onChange('')} /> : null}
  </div>
);

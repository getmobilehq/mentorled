'use client';

import React from 'react';
import { Button as MlButton } from '@/components/mentorled';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'link';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  /** Mentorled icon names */
  iconLeft?: string;
  iconRight?: string;
  children: React.ReactNode;
}

/** The Mentorled Button. Kept under this path so existing pages pick it up. */
export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', children, ...rest }) => (
  <MlButton variant={variant} size={size} {...rest}>
    {children}
  </MlButton>
);

import React, { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

/**
 * Responsive Container wrapper component
 * Provides consistent max-width and padding across different screen sizes
 * Sizes:
 * - sm: max-w-2xl (for narrow content)
 * - md: max-w-4xl (default, for most content)
 * - lg: max-w-6xl (for wider layouts)
 * - xl: max-w-7xl (for full-width content)
 * - full: no max-width constraint
 */
export const Container: React.FC<ContainerProps> = ({
  children,
  className = '',
  size = 'lg',
}) => {
  const sizeClasses = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'w-full',
  };

  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${sizeClasses[size]} ${className}`}
    >
      {children}
    </div>
  );
};

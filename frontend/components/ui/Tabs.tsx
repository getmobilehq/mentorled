import React from 'react';

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> = ({ children }) => <div>{children}</div>;

/** Mentorled tabs: an underline on the active tab, no fills. */
export const TabsList: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div role="tablist" className={`ml-tabs ${className}`}>
    {children}
  </div>
);

interface TabsTriggerProps {
  value: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({ active, onClick, children }) => (
  <button
    type="button"
    role="tab"
    aria-selected={active}
    tabIndex={active ? 0 : -1}
    onClick={onClick}
    className={`ml-tabs__tab inline-flex items-center gap-2${active ? ' is-active' : ''}`}
  >
    {children}
  </button>
);

interface TabsContentProps {
  value: string;
  activeValue: string;
  children: React.ReactNode;
}

export const TabsContent: React.FC<TabsContentProps> = ({ value, activeValue, children }) => {
  if (value !== activeValue) return null;
  return <div className="mt-6 app-fade">{children}</div>;
};

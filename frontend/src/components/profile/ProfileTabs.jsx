import React from 'react';

export function ProfileTabs({ activeTab, onChangeTab, isOwnProfile }) {
  // Saved is visible only on your own profile
  const tabs = isOwnProfile
    ? ['Posts', 'Saved', 'Tagged']
    : ['Posts', 'Tagged'];

  return (
    <div className="border-b border-line">
      <div className="flex items-center gap-7 sm:gap-8 text-sm">
        {tabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onChangeTab(tab)}
              className={`pb-2.5 relative transition-colors font-medium cursor-pointer ${
                isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
              }`}
            >
              <span>{tab}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-accent rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ProfileTabs;
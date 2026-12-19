import React from 'react';

const MARQUEE_ITEMS = [
  'Clean Buzz',
  'Live Cultures',
  '40 Calories',
  'Actually Delicious',
  'Gut Approved',
  'No Hangover'
];

export const AnnouncementBar: React.FC = () => {
  return (
    <div
      className="vibe-marquee"
      style={{
        backgroundColor: '#DB98F9',
        color: '#1F0229',
        padding: '10px 0',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        display: 'flex',
        borderBottom: '1px solid #1F0229',
        position: 'relative',
        zIndex: 45
      }}
    >
      <div className="animate-marquee" style={{ display: 'inline-flex', alignItems: 'center' }}>
        {[...Array(4)].map((_, groupIdx) => (
          <React.Fragment key={groupIdx}>
            {MARQUEE_ITEMS.map((item, idx) => (
              <span
                key={`${groupIdx}-${idx}`}
                className="vibe-mq-item"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '14px',
                  marginRight: '28px',
                  fontFamily: 'var(--vibe-font-text, serif)',
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase'
                }}
              >
                <img
                  src="/assets/vibe-marquee-icon.svg"
                  alt=""
                  aria-hidden="true"
                  style={{ width: '14px', height: '14px', flexShrink: 0 }}
                />
                <span className="vibe-mq-label">{item}</span>
              </span>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

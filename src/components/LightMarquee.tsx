import React from 'react';

const FRUITS = [
  '/assets/vibe-marquee-fruit-1.svg',
  '/assets/vibe-marquee-fruit-2.svg',
  '/assets/vibe-marquee-fruit-3.svg',
  '/assets/vibe-marquee-fruit-4.svg'
];

export const LightMarquee: React.FC = () => {
  return (
    <div
      className="vibe-marquee"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        padding: '36px 0',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        borderBottom: '1.5px solid #1F0229',
        display: 'flex',
        alignItems: 'center',
        position: 'relative'
      }}
    >
      <div className="animate-marquee" style={{ display: 'inline-flex', alignItems: 'center' }}>
        {[...Array(6)].map((_, groupIdx) => (
          <React.Fragment key={groupIdx}>
            {FRUITS.map((fruit, idx) => (
              <span
                key={`${groupIdx}-${idx}`}
                className="vibe-mq-item"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '36px',
                  marginRight: '60px',
                  fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                  fontSize: 'clamp(20px, 3.5vw, 32px)',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  textTransform: 'uppercase'
                }}
              >
                <img
                  className="vibe-mq-icon"
                  src={fruit}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  style={{
                    width: '36px',
                    height: '36px',
                    flexShrink: 0
                  }}
                />
                <span className="vibe-mq-label">Fermented, Not Forced</span>
              </span>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

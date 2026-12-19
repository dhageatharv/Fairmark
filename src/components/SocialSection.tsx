import React from 'react';

const SOCIAL_IMAGES = [
  '/assets/social-1.png',
  '/assets/social-2.png',
  '/assets/social-3.png',
  '/assets/social-4.png',
  '/assets/social-5.png',
  '/assets/social-6.png',
  '/assets/social-7.png',
  '/assets/social-8.png'
];

export const SocialSection: React.FC = () => {
  return (
    <section
      className="vibe-social"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        paddingTop: 'clamp(80px, 12vw, 150px)',
        paddingBottom: 'clamp(40px, 6vw, 80px)',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <div
        className="vibe-social__wrapper"
        style={{
          maxWidth: '1440px',
          margin: '0 auto'
        }}
      >
        {/* Header */}
        <div
          className="vibe-social__header"
          style={{
            padding: '0 28px',
            marginBottom: 'clamp(36px, 5vw, 60px)'
          }}
        >
          <h2
            className="vibe-social__heading"
            style={{
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: 'clamp(2.8rem, 6vw, 4.8rem)',
              fontWeight: 600,
              lineHeight: 1.05,
              margin: '0 0 16px',
              letterSpacing: '-0.02em',
              color: '#1F0229'
            }}
          >
            Seen in the wild.
          </h2>

          <p
            className="vibe-social__body"
            style={{
              fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
              fontSize: 'clamp(1.15rem, 2.2vw, 1.55rem)',
              maxWidth: '720px',
              margin: 0,
              lineHeight: 1.35,
              color: 'rgba(31, 2, 41, 0.85)'
            }}
          >
            Tag @drinkvibe and you'll probably end up here. We repost the good ones, and our definition of good is generous. Bad lighting welcome.
          </p>
        </div>

        {/* Marquee Row */}
        <div
          style={{
            overflow: 'hidden',
            width: '100%',
            padding: '12px 0'
          }}
        >
          <div
            className="animate-marquee-slow"
            style={{
              display: 'flex',
              gap: '20px',
              paddingLeft: '20px'
            }}
          >
            {[...SOCIAL_IMAGES, ...SOCIAL_IMAGES].map((imgSrc, idx) => (
              <div
                key={idx}
                className="vibe-social__card"
                style={{
                  width: 'clamp(220px, 24vw, 320px)',
                  aspectRatio: idx % 2 === 0 ? '0.75' : '1.1',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1.5px solid #1F0229',
                  flexShrink: 0,
                  boxShadow: '0 6px 18px rgba(31, 2, 41, 0.08)',
                  transition: 'transform 0.25s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                <img
                  src={imgSrc}
                  alt={`Vibe customer community shot ${idx + 1}`}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Social Links Bottom Circles */}
        <div
          className="vibe-social__links"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            marginTop: 'clamp(36px, 5vw, 60px)'
          }}
        >
          {['/assets/vibe-social-icon-1.svg', '/assets/vibe-social-icon-2.svg', '/assets/vibe-social-icon-3.svg'].map((icon, idx) => (
            <a
              key={idx}
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="vibe-social__circle"
              aria-label={`Social channel ${idx + 1}`}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: '1.5px solid #1F0229',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFF1E7',
                transition: 'background-color 0.2s ease, transform 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#DB98F9';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#FFF1E7';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <img
                src={icon}
                alt=""
                aria-hidden="true"
                loading="lazy"
                style={{ width: '20px', height: '20px' }}
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

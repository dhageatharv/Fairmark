import React from 'react';

export const Hero: React.FC = () => {
  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="vibe-hero"
      style={{
        position: 'relative',
        minHeight: 'calc(100svh - 45px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: '#FFF1E7',
        marginTop: '-77px', // Underlays behind transparent header
        paddingTop: '120px',
        paddingBottom: '80px',
        overflow: 'hidden'
      }}
    >
      {/* Background Image with subtle parallax feel */}
      <img
        src="/assets/pool-3.jpg"
        alt="Vibe poolside cocktail lifestyle"
        className="vibe-hero__bg"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 35%',
          zIndex: 1
        }}
      />

      {/* Dark overlay for text contrast */}
      <div
        className="vibe-hero__overlay"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#000000',
          opacity: 0.15,
          zIndex: 2
        }}
        aria-hidden="true"
      />

      {/* Hero Content */}
      <div
        className="vibe-hero__inner"
        style={{
          position: 'relative',
          zIndex: 3,
          maxWidth: '900px',
          padding: '0 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <div className="vibe-hero__text">
          {/* Animated Mascot Character */}
          <div
            style={{
              marginBottom: '16px',
              display: 'inline-block'
            }}
          >
            <img
              src="/assets/vibe-hero-mascot.svg"
              alt="Vibe mascot"
              className="vibe-hero__mascot floating-mascot"
              style={{
                width: '64px',
                height: 'auto',
                filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.25))'
              }}
            />
          </div>

          {/* Headline */}
          <h1
            className="vibe-hero__headline"
            style={{
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: 'clamp(3.5rem, 9vw, 6.8rem)',
              fontWeight: 600,
              lineHeight: 0.95,
              margin: '0 0 18px',
              letterSpacing: '-0.02em',
              textShadow: '0 2px 20px rgba(0,0,0,0.3)'
            }}
          >
            Drink cultured.
          </h1>

          {/* Subhead */}
          <p
            className="vibe-hero__subhead"
            style={{
              fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
              fontSize: 'clamp(1.2rem, 2.8vw, 1.85rem)',
              fontWeight: 400,
              margin: '0 0 36px',
              letterSpacing: '-0.01em',
              textShadow: '0 2px 14px rgba(0,0,0,0.35)'
            }}
          >
            A cocktail your gut agrees with.
          </p>

          {/* CTA Row */}
          <div className="vibe-hero__cta-row">
            <button
              type="button"
              onClick={scrollToProducts}
              className="vibe-hero__cta"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: '#DB98F9',
                color: '#1F0229',
                border: '1.5px solid #1F0229',
                borderRadius: '999px',
                padding: '16px 36px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '20px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(31, 2, 41, 0.25)',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ca68f6';
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(31, 2, 41, 0.35)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#DB98F9';
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(31, 2, 41, 0.25)';
              }}
            >
              <span>Shop Now</span>
              <svg
                className="vibe-hero__cta-arrow"
                viewBox="0 0 22 14"
                fill="none"
                aria-hidden="true"
                style={{ width: '22px', height: '14px', flexShrink: 0 }}
              >
                <path
                  d="M1 7h18M14 1l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

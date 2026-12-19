import React, { useState } from 'react';

export const BrandStoryMascot: React.FC = () => {
  const [showStoryModal, setShowStoryModal] = useState(false);

  return (
    <>
      <section
        className="vibe-mascot"
        style={{
          backgroundColor: '#FFF1E7',
          color: '#1F0229',
          paddingTop: 'clamp(60px, 10vw, 120px)',
          paddingBottom: 'clamp(60px, 10vw, 140px)',
          position: 'relative'
        }}
      >
        <div
          className="vibe-mascot__inner"
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '0 28px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'clamp(32px, 6vw, 64px)',
            alignItems: 'center'
          }}
        >
          {/* Mascot Illustration */}
          <div
            className="vibe-mascot__art"
            style={{
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <img
              src="/assets/vibe-globe-mascot.svg"
              alt="Vibe globe world traveler mascot"
              loading="lazy"
              style={{
                maxWidth: '440px',
                width: '100%',
                height: 'auto',
                display: 'block'
              }}
            />
          </div>

          {/* Copy and CTA */}
          <div
            className="vibe-mascot__content"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start'
            }}
          >
            <p
              className="vibe-mascot__body"
              style={{
                fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                fontSize: 'clamp(1.75rem, 3.8vw, 2.75rem)',
                fontWeight: 600,
                lineHeight: 1.25,
                margin: '0 0 36px',
                letterSpacing: '-0.02em',
                color: '#1F0229'
              }}
            >
              Every can starts with a real ferment and a flavor borrowed from somewhere worth visiting. Manila, Oaxaca, Kyoto, your fridge.
            </p>

            <button
              type="button"
              onClick={() => setShowStoryModal(true)}
              className="button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: '#DB98F9',
                color: '#1F0229',
                border: '1.5px solid #1F0229',
                borderRadius: '999px',
                padding: '14px 32px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: '0 4px 12px rgba(31, 2, 41, 0.12)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ca68f6';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#DB98F9';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span>Our Story</span>
              <svg
                className="vibe-mascot__arrow"
                viewBox="0 0 22 14"
                fill="none"
                aria-hidden="true"
                style={{ width: '20px', height: '14px', flexShrink: 0 }}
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
      </section>

      {/* Story Modal */}
      {showStoryModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(31, 2, 41, 0.6)',
            backdropFilter: 'blur(8px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setShowStoryModal(false)}
        >
          <div
            style={{
              backgroundColor: '#FFF1E7',
              borderRadius: '20px',
              border: '2px solid #1F0229',
              maxWidth: '640px',
              width: '100%',
              padding: 'clamp(28px, 5vw, 48px)',
              position: 'relative',
              boxShadow: '0 24px 60px rgba(31, 2, 41, 0.3)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowStoryModal(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '1.5px solid #1F0229',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backgroundColor: '#FFFFFF'
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3.75 3.75L10.25 10.25M10.25 3.75L3.75 10.25" stroke="#1F0229" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            <h3
              style={{
                fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                fontSize: '32px',
                margin: '0 0 16px',
                color: '#1F0229'
              }}
            >
              Born from Real Fermentation
            </h3>

            <p
              style={{
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                lineHeight: 1.6,
                color: '#1F0229',
                margin: '0 0 16px'
              }}
            >
              We started Vibe because canned cocktails had lost the plot. They were either sickly sweet malt syrups masking harsh neutral grain spirits, or bland seltzers that tasted like fruit whispered into carbonated tap water.
            </p>

            <p
              style={{
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                lineHeight: 1.6,
                color: '#1F0229',
                margin: '0 0 16px'
              }}
            >
              We went back to ancient beverage traditions: wild fermentation. The same living process that yields fine sourdough and artisan wine gives Vibe its clean 5% buzz and active beneficial cultures.
            </p>

            <p
              style={{
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                lineHeight: 1.6,
                color: '#1F0229',
                margin: 0
              }}
            >
              Zero artificial sweeteners. Real cold-pressed fruits and botanicals. 40 calories of pure pleasure that loves your gut back.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

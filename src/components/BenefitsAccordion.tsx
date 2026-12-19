import React, { useState } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  body: string;
}

const ACCORDION_DATA: AccordionItem[] = [
  {
    id: 'gut',
    title: 'Good for your gut',
    body: 'Live cultures from a real ferment, still awake when you crack the can. The same fermentation that makes the buzz makes the bacteria.'
  },
  {
    id: 'lifestyle',
    title: 'For whatever you’re into',
    body: 'Poured over ice at six, packed for the boat, opened on a roof. Bring it anywhere you’d bring a cocktail, minus the bar cart.'
  },
  {
    id: 'sweetness',
    title: 'Sweet, not sugary',
    body: 'Sweetened by the fruit and the ferment, not by the spoonful. Drinks like a cocktail, not a candy.'
  },
  {
    id: 'calories',
    title: 'More flavor, fewer calories',
    body: 'Lighter than the cocktail it’s impersonating. It didn’t give anything up getting there.'
  }
];

export const BenefitsAccordion: React.FC = () => {
  // First item open by default like the live site
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ gut: true });

  const toggle = (id: string) => {
    setOpenIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <section
      className="vibe-accordion"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        paddingTop: 'clamp(60px, 10vw, 120px)',
        paddingBottom: 'clamp(60px, 10vw, 120px)',
        borderTop: '1px solid rgba(31, 2, 41, 0.1)'
      }}
    >
      <div
        className="vibe-accordion__inner"
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'clamp(40px, 6vw, 80px)',
          alignItems: 'center'
        }}
      >
        {/* Left Editorial Media */}
        <div
          className="vibe-accordion__media"
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1.5px solid #1F0229',
            boxShadow: '0 12px 36px rgba(31, 2, 41, 0.08)'
          }}
        >
          <img
            src="/assets/hp-accordion_1.png"
            alt="Vibe can poured over ice with fresh garnishes"
            loading="lazy"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              objectFit: 'cover'
            }}
          />
        </div>

        {/* Right Accordion Content */}
        <div className="vibe-accordion__content">
          <h2
            className="vibe-accordion__heading"
            style={{
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)',
              fontWeight: 600,
              lineHeight: 1.08,
              margin: '0 0 clamp(28px, 4vw, 44px)',
              letterSpacing: '-0.02em',
              color: '#1F0229'
            }}
          >
            Everything a cocktail should be. Nothing it usually is.
          </h2>

          <div
            className="vibe-accordion__rows"
            style={{
              borderTop: '1.5px solid #1F0229'
            }}
          >
            {ACCORDION_DATA.map((item) => {
              const isOpen = !!openIds[item.id];

              return (
                <div
                  key={item.id}
                  style={{
                    borderBottom: '1.5px solid #1F0229',
                    overflow: 'hidden'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      padding: '24px 0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                      fontSize: 'clamp(1.25rem, 2.2vw, 1.65rem)',
                      fontWeight: 600,
                      color: '#1F0229',
                      letterSpacing: '-0.01em'
                    }}
                  >
                    <span>{item.title}</span>

                    {/* Expandable Plus / Minus icon */}
                    <span
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        border: '1.5px solid #1F0229',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginLeft: '16px',
                        backgroundColor: isOpen ? '#DB98F9' : 'transparent',
                        transition: 'background-color 0.2s ease, transform 0.25s ease'
                      }}
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 14 14"
                        fill="none"
                        style={{
                          transform: isOpen ? 'rotate(45deg)' : 'none',
                          transition: 'transform 0.25s ease'
                        }}
                      >
                        <path
                          d="M7 2V12M2 7H12"
                          stroke="#1F0229"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </button>

                  {/* Body expansion */}
                  <div
                    style={{
                      maxHeight: isOpen ? '240px' : '0',
                      opacity: isOpen ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'max-height 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease'
                    }}
                  >
                    <p
                      className="vibe-accordion__row-body"
                      style={{
                        margin: '0 0 24px',
                        fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                        fontSize: '18px',
                        lineHeight: 1.5,
                        color: 'rgba(31, 2, 41, 0.85)',
                        maxWidth: '560px'
                      }}
                    >
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

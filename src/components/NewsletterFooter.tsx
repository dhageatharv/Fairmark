import React, { useState } from 'react';

interface NewsletterFooterProps {
  onSelectProductById: (id: string) => void;
}

export const NewsletterFooter: React.FC<NewsletterFooterProps> = ({ onSelectProductById }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <footer
      id="contact"
      className="vibe-footer"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        paddingTop: 'clamp(60px, 10vw, 120px)',
        paddingBottom: '60px',
        position: 'relative'
      }}
    >
      {/* Top Divider */}
      <div
        className="vibe-footer__divider"
        style={{
          borderTop: '1.5px solid #1F0229',
          width: '100%',
          marginBottom: 'clamp(40px, 6vw, 70px)'
        }}
        aria-hidden="true"
      />

      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 28px'
        }}
      >
        {/* Main Footer Row */}
        <div
          className="vibe-footer__row"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'clamp(40px, 6vw, 80px)',
            alignItems: 'start',
            marginBottom: 'clamp(50px, 8vw, 100px)'
          }}
        >
          {/* Newsletter Column */}
          <div className="vibe-footer__news">
            <p
              className="vibe-footer__news-heading"
              style={{
                fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)',
                fontWeight: 600,
                lineHeight: 1.1,
                margin: '0 0 24px',
                letterSpacing: '-0.02em',
                color: '#1F0229'
              }}
            >
              Join the culture club.
            </p>

            {submitted ? (
              <div
                style={{
                  backgroundColor: '#DB98F9',
                  border: '1.5px solid #1F0229',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                  fontSize: '18px',
                  fontWeight: 600,
                  color: '#1F0229',
                  marginBottom: '28px'
                }}
              >
                ✓ Welcome to the culture club! Check your inbox for 15% off your first order.
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="vibe-footer__form"
                style={{ marginBottom: '28px' }}
              >
                <div
                  className="vibe-footer__field"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    borderBottom: '2px solid #1F0229',
                    paddingBottom: '8px',
                    maxWidth: '460px',
                    position: 'relative'
                  }}
                >
                  <input
                    className="vibe-footer__input"
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                      fontSize: '22px',
                      color: '#1F0229',
                      padding: '4px 0'
                    }}
                  />

                  <button
                    type="submit"
                    className="vibe-footer__submit"
                    aria-label="Subscribe to newsletter"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'transform 0.2s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateX(4px)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateX(0)')}
                  >
                    <img
                      src="/assets/vibe-footer-arrow.svg"
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      style={{ width: '28px', height: '18px' }}
                    />
                  </button>
                </div>
                {error && (
                  <p
                    style={{
                      color: '#DC2626',
                      fontSize: '13px',
                      fontFamily: 'var(--vibe-font-mono, monospace)',
                      marginTop: '6px'
                    }}
                  >
                    {error}
                  </p>
                )}
              </form>
            )}

            {/* Culture Club Stamp */}
            <div className="vibe-footer__stamp" style={{ marginTop: '24px' }} aria-hidden="true">
              <img
                className="vibe-footer__stamp-outer"
                src="/assets/vibe-footer-stamp.svg"
                alt=""
                loading="lazy"
                style={{
                  maxWidth: '240px',
                  width: '100%',
                  height: 'auto',
                  display: 'block'
                }}
              />
            </div>
          </div>

          {/* Navigation Columns */}
          <div
            className="vibe-footer__cols"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '32px'
            }}
          >
            {/* Column 1: Flavors */}
            <ul
              className="vibe-footer__list"
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProductById('purple-rain')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textAlign: 'left'
                  }}
                >
                  Purple Rain
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProductById('pucker-up')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textAlign: 'left'
                  }}
                >
                  Pucker Up
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProductById('brain-freeze')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textAlign: 'left'
                  }}
                >
                  Brain Freeze
                </button>
              </li>
            </ul>

            {/* Column 2: Flavors */}
            <ul
              className="vibe-footer__list"
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProductById('matcha-made')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textAlign: 'left'
                  }}
                >
                  Matcha Made
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProductById('pan-dulce-vita')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textAlign: 'left'
                  }}
                >
                  Pan Dulce Vita
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProductById('pineapple-express')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textAlign: 'left'
                  }}
                >
                  Pineapple Express
                </button>
              </li>
            </ul>

            {/* Column 3: Site Links */}
            <ul
              className="vibe-footer__list"
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <li>
                <a
                  href="#products"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textDecoration: 'none'
                  }}
                >
                  All Products
                </a>
              </li>
              <li>
                <a
                  href="#reviews"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textDecoration: 'none'
                  }}
                >
                  Reviews
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  style={{
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F0229',
                    textDecoration: 'none'
                  }}
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Middle Divider */}
      <div
        className="vibe-footer__divider"
        style={{
          borderTop: '1.5px solid #1F0229',
          width: '100%',
          marginBottom: 'clamp(32px, 5vw, 60px)'
        }}
        aria-hidden="true"
      />

      {/* Bottom Brand Lockup Zone */}
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 28px'
        }}
      >
        <div
          className="vibe-footer__lockup-zone"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            marginBottom: '32px'
          }}
        >
          <p
            className="vibe-footer__lockup"
            style={{
              margin: 0,
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: 'clamp(3rem, 8vw, 6.2rem)',
              fontWeight: 600,
              letterSpacing: '-0.03em',
              lineHeight: 0.95,
              color: '#1F0229'
            }}
          >
            Drink cultured.
          </p>

          <img
            className="vibe-footer__flower"
            src="/assets/vibe-footer-ornament.svg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            style={{
              width: '64px',
              height: 'auto',
              flexShrink: 0
            }}
          />
        </div>

        {/* Responsible Drinking & Copyright Notice */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(31, 2, 41, 0.15)'
          }}
        >
          <p
            className="vibe-footer__legal"
            style={{
              margin: 0,
              fontFamily: 'var(--vibe-font-mono, monospace)',
              fontSize: '13px',
              color: '#1F0229',
              fontWeight: 600
            }}
          >
            Please enjoy responsibly. 21+.
          </p>

          <p
            className="vibe-footer__copyright"
            style={{
              margin: 0,
              fontFamily: 'var(--vibe-font-mono, monospace)',
              fontSize: '13px',
              color: 'rgba(31, 2, 41, 0.65)'
            }}
          >
            Copyright ©2026. Vibe Concept. All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
};

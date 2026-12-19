import React, { useState, useEffect } from 'react';
import { TESTIMONIALS } from '../data/testimonials';

export const Testimonials: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);

  const prevSlide = () => {
    setCurrentIdx((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIdx((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1));
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const current = TESTIMONIALS[currentIdx] || TESTIMONIALS[0];
  if (!current) return null;

  return (
    <section
      id="reviews"
      className="vibe-testimonial"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        paddingTop: 'clamp(60px, 10vw, 120px)',
        paddingBottom: 'clamp(60px, 10vw, 120px)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Divider */}
      <div
        className="vibe-testimonial__divider"
        style={{
          borderTop: '1.5px solid #1F0229',
          width: '100%',
          marginBottom: 'clamp(40px, 6vw, 80px)'
        }}
        aria-hidden="true"
      />

      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 28px',
          position: 'relative'
        }}
      >
        {/* Navigation Arrows */}
        <div
          className="vibe-testimonial__arrows"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'absolute',
            top: '50%',
            left: '20px',
            right: '20px',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            zIndex: 10
          }}
        >
          {/* Prev Arrow */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous quote"
            style={{
              pointerEvents: 'auto',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '12px',
              color: '#1F0229',
              transition: 'transform 0.2s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <svg
              width="28"
              height="45"
              viewBox="0 0 28.875 45"
              fill="none"
              style={{ transform: 'rotate(180deg)', display: 'block' }}
            >
              <path
                d="M18.3283 13.8142C18.7386 16.412 21.3899 21.731 28.8375 21.731V23.2313C21.7535 23.2313 18.8766 28.5484 18.3213 31.1858L16.8536 30.8767C17.2972 28.7696 18.9992 25.2331 22.6349 23.2313H0.0375376V21.7313H22.4467C18.761 19.7277 17.1837 16.1826 16.8466 14.0479L18.3283 13.8142Z"
                fill="#1F0229"
              />
            </svg>
          </button>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next quote"
            style={{
              pointerEvents: 'auto',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '12px',
              color: '#1F0229',
              transition: 'transform 0.2s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <svg width="28" height="45" viewBox="0 0 28.875 45" fill="none" style={{ display: 'block' }}>
              <path
                d="M18.3283 13.8142C18.7386 16.412 21.3899 21.731 28.8375 21.731V23.2313C21.7535 23.2313 18.8766 28.5484 18.3213 31.1858L16.8536 30.8767C17.2972 28.7696 18.9992 25.2331 22.6349 23.2313H0.0375376V21.7313H22.4467C18.761 19.7277 17.1837 16.1826 16.8466 14.0479L18.3283 13.8142Z"
                fill="#1F0229"
              />
            </svg>
          </button>
        </div>

        {/* Slide Stage */}
        <div
          className="vibe-testimonial__stage"
          style={{
            maxWidth: '920px',
            margin: '0 auto',
            textAlign: 'center',
            padding: '0 40px'
          }}
        >
          {/* Quote */}
          <blockquote
            className="vibe-testimonial__quote"
            key={current.id}
            style={{
              margin: '0 0 40px',
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: 'clamp(2rem, 4.5vw, 3.4rem)',
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              color: '#1F0229',
              animation: 'fadeInQuote 0.4s ease'
            }}
          >
            "{current.quote}"
          </blockquote>

          {/* Author Lockup */}
          <div
            className="vibe-testimonial__who"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '16px'
            }}
          >
            <span
              className="vibe-testimonial__pic"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '1.5px solid #1F0229',
                flexShrink: 0,
                display: 'block'
              }}
            >
              <img
                src={current.avatar}
                alt={current.author}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </span>

            <p
              className="vibe-testimonial__author"
              style={{
                margin: 0,
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '19px',
                fontWeight: 600,
                color: '#1F0229',
                textAlign: 'left'
              }}
            >
              {current.author}, {current.role}
            </p>
          </div>

          {/* Dots Indicator */}
          <div
            className="vibe-testimonial__dots"
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              marginTop: '44px'
            }}
          >
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                aria-label={`Go to quote ${idx + 1}`}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: currentIdx === idx ? '#1F0229' : 'transparent',
                  border: '1.5px solid #1F0229',
                  padding: 0,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease, transform 0.2s ease',
                  transform: currentIdx === idx ? 'scale(1.2)' : 'scale(1)'
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Plum Mascot Art */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: '48px'
        }}
      >
        <img
          className="vibe-testimonial__mascot"
          src="/assets/vibe-mascot-plum.svg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          style={{
            width: '90px',
            height: 'auto',
            opacity: 0.85
          }}
        />
      </div>

      {/* Bottom Divider */}
      <div
        className="vibe-testimonial__divider"
        style={{
          borderBottom: '1.5px solid #1F0229',
          width: '100%',
          marginTop: 'clamp(40px, 6vw, 80px)'
        }}
        aria-hidden="true"
      />

      <style>{`
        @keyframes fadeInQuote {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
};

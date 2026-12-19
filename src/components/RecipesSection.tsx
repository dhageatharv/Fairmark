import React, { useState } from 'react';
import { RECIPES, Recipe } from '../data/recipes';

interface RecipesSectionProps {
  onSelectRecipe: (recipe: Recipe) => void;
}

export const RecipesSection: React.FC<RecipesSectionProps> = ({ onSelectRecipe }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      id="recipes"
      className="vibe-recipes"
      style={{
        backgroundColor: '#FFFFFF',
        color: '#1F0229',
        paddingTop: 'clamp(60px, 10vw, 120px)',
        paddingBottom: 'clamp(60px, 10vw, 120px)',
        position: 'relative'
      }}
    >
      {/* Top Divider */}
      <div
        className="vibe-recipes__divider"
        style={{
          borderTop: '1.5px solid #1F0229',
          width: '100%',
          marginBottom: 'clamp(40px, 6vw, 70px)'
        }}
        aria-hidden="true"
      />

      <div
        className="vibe-recipes__wrapper"
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 28px'
        }}
      >
        {/* Section Heading & Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            marginBottom: 'clamp(36px, 5vw, 64px)'
          }}
        >
          <h2
            className="vibe-recipes__heading"
            style={{
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: 'clamp(2.8rem, 6vw, 4.8rem)',
              fontWeight: 600,
              lineHeight: 1,
              margin: 0,
              letterSpacing: '-0.02em',
              color: '#1F0229'
            }}
          >
            Recipes.
          </h2>

          {/* Scribble Circle Badge */}
          <div
            className="vibe-recipes__badge"
            style={{
              position: 'relative',
              width: '138px',
              height: '138px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              transform: 'rotate(-6deg)'
            }}
          >
            <img
              src="/assets/vibe-scribble-circle.svg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
            <span
              style={{
                position: 'relative',
                zIndex: 1,
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '15px',
                fontWeight: 600,
                lineHeight: 1.15,
                color: '#1F0229',
                padding: '0 12px'
              }}
            >
              Probiotic Cocktails
            </span>
          </div>
        </div>

        {/* Recipe Cards Row */}
        <div
          className="vibe-recipes__row"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '32px'
          }}
        >
          {RECIPES.map((recipe, idx) => {
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={recipe.id}
                className="vibe-recipes__card"
                onClick={() => onSelectRecipe(recipe)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                {/* Image Container */}
                <div
                  className="vibe-recipes__media"
                  style={{
                    borderRadius: '16px',
                    overflow: 'hidden',
                    border: '1.5px solid #1F0229',
                    marginBottom: '18px',
                    aspectRatio: '1',
                    boxShadow: isHovered
                      ? '0 16px 36px rgba(31, 2, 41, 0.12)'
                      : '0 4px 16px rgba(31, 2, 41, 0.05)',
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    transform: isHovered ? 'translateY(-6px)' : 'translateY(0)'
                  }}
                >
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.4s ease',
                      transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                    }}
                  />
                </div>

                {/* Meta */}
                <div className="vibe-recipes__meta">
                  <p
                    className="vibe-recipes__tag"
                    style={{
                      margin: '0 0 6px',
                      fontFamily: 'var(--vibe-font-mono, monospace)',
                      fontSize: '13px',
                      color: 'rgba(31, 2, 41, 0.6)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}
                  >
                    {recipe.tag}
                  </p>
                  <p
                    className="vibe-recipes__title"
                    style={{
                      margin: 0,
                      fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                      fontSize: '26px',
                      fontWeight: 600,
                      color: '#1F0229',
                      letterSpacing: '-0.01em'
                    }}
                  >
                    {recipe.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Divider */}
      <div
        className="vibe-recipes__divider"
        style={{
          borderBottom: '1.5px solid #1F0229',
          width: '100%',
          marginTop: 'clamp(40px, 6vw, 80px)'
        }}
        aria-hidden="true"
      />
    </section>
  );
};

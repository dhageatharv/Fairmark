import React from 'react';
import { Recipe } from '../data/recipes';

interface RecipeModalProps {
  recipe: Recipe | null;
  onClose: () => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({ recipe, onClose }) => {
  if (!recipe) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(31, 2, 41, 0.65)',
        backdropFilter: 'blur(8px)',
        zIndex: 110,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '780px',
          backgroundColor: '#FFF1E7',
          borderRadius: '24px',
          border: '2px solid #1F0229',
          boxShadow: '0 24px 60px rgba(31, 2, 41, 0.3)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          position: 'relative',
          maxHeight: '90vh'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close recipe"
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
            backgroundColor: '#FFFFFF',
            zIndex: 10
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3.75 3.75L10.25 10.25M10.25 3.75L3.75 10.25" stroke="#1F0229" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {/* Recipe Photo */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRight: '1.5px solid #1F0229',
            overflow: 'hidden'
          }}
        >
          <img
            src={recipe.image}
            alt={recipe.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        </div>

        {/* Recipe Instructions */}
        <div
          style={{
            padding: 'clamp(28px, 4vw, 40px)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
          }}
        >
          <span
            style={{
              fontFamily: 'var(--vibe-font-mono, monospace)',
              fontSize: '11px',
              textTransform: 'uppercase',
              color: 'rgba(31, 2, 41, 0.6)',
              marginBottom: '4px'
            }}
          >
            {recipe.spirit} • {recipe.prepTime}
          </span>

          <h3
            style={{
              margin: '0 0 8px',
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: '32px',
              fontWeight: 600,
              color: '#1F0229'
            }}
          >
            {recipe.title}
          </h3>

          <p
            style={{
              fontFamily: 'var(--vibe-font-mono, monospace)',
              fontSize: '13px',
              color: '#8B5CF6',
              fontWeight: 600,
              margin: '0 0 20px'
            }}
          >
            Notes: {recipe.flavorProfile}
          </p>

          {/* Ingredients */}
          <div style={{ marginBottom: '20px' }}>
            <h4
              style={{
                fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                fontSize: '18px',
                fontWeight: 600,
                margin: '0 0 8px',
                color: '#1F0229'
              }}
            >
              Ingredients
            </h4>
            <ul
              style={{
                margin: 0,
                paddingLeft: '20px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '15px',
                lineHeight: 1.5,
                color: 'rgba(31, 2, 41, 0.85)'
              }}
            >
              {recipe.ingredients.map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>
          </div>

          {/* Instructions */}
          <div>
            <h4
              style={{
                fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                fontSize: '18px',
                fontWeight: 600,
                margin: '0 0 8px',
                color: '#1F0229'
              }}
            >
              Preparation
            </h4>
            <ol
              style={{
                margin: 0,
                paddingLeft: '20px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '15px',
                lineHeight: 1.5,
                color: 'rgba(31, 2, 41, 0.85)'
              }}
            >
              {recipe.instructions.map((step, i) => (
                <li key={i} style={{ marginBottom: '6px' }}>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

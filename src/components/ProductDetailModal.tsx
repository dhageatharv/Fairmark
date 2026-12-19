import React, { useState } from 'react';
import { Product } from '../data/products';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const handleAdd = () => {
    addToCart(product.id, qty);
    onClose();
  };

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
          maxWidth: '840px',
          backgroundColor: '#FFF1E7',
          borderRadius: '24px',
          border: '2px solid #1F0229',
          boxShadow: '0 24px 60px rgba(31, 2, 41, 0.3)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          position: 'relative',
          maxHeight: '90vh'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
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

        {/* Left: Product Visual */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px',
            borderRight: '1.5px solid #1F0229'
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{
              maxHeight: '380px',
              maxWidth: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 16px 24px rgba(31, 2, 41, 0.15))'
            }}
          />
        </div>

        {/* Right: Info & Purchase */}
        <div
          style={{
            padding: 'clamp(28px, 4vw, 44px)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span
                style={{
                  fontFamily: 'var(--vibe-font-mono, monospace)',
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  backgroundColor: '#DB98F9',
                  color: '#1F0229',
                  border: '1px solid #1F0229'
                }}
              >
                {product.abv}
              </span>
              <span
                style={{
                  fontFamily: 'var(--vibe-font-mono, monospace)',
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  backgroundColor: '#FFFFFF',
                  color: '#1F0229',
                  border: '1px solid #1F0229'
                }}
              >
                {product.calories}
              </span>
            </div>

            <h3
              style={{
                margin: '0 0 6px',
                fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                fontSize: '32px',
                fontWeight: 600,
                color: '#1F0229'
              }}
            >
              {product.name}
            </h3>

            <p
              style={{
                margin: '0 0 12px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                color: 'rgba(31, 2, 41, 0.8)'
              }}
            >
              {product.flavor}
            </p>

            <p
              style={{
                margin: 0,
                fontFamily: 'var(--vibe-font-mono, monospace)',
                fontSize: '22px',
                fontWeight: 700,
                color: '#1F0229'
              }}
            >
              ${product.price.toFixed(2)}
            </p>
          </div>

          {/* Description */}
          <p
            style={{
              fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
              fontSize: '16px',
              lineHeight: 1.5,
              color: 'rgba(31, 2, 41, 0.85)',
              margin: '0 0 20px'
            }}
          >
            {product.description}
          </p>

          {/* Real Ingredients */}
          <div style={{ marginBottom: '24px' }}>
            <p
              style={{
                margin: '0 0 8px',
                fontFamily: 'var(--vibe-font-mono, monospace)',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                color: 'rgba(31, 2, 41, 0.6)'
              }}
            >
              Real Ingredients & Ferment
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {product.ingredients.map((ing, i) => (
                <span
                  key={i}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(31, 2, 41, 0.15)',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '12px',
                    fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                    color: '#1F0229'
                  }}
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Quantity and Add to Cart */}
          <div style={{ marginTop: 'auto', display: 'flex', gap: '12px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1.5px solid #1F0229',
                borderRadius: '999px',
                backgroundColor: '#FFFFFF',
                padding: '4px 10px'
              }}
            >
              <button
                type="button"
                onClick={() => setQty(q => Math.max(1, q - 1))}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  padding: '4px 8px'
                }}
              >
                -
              </button>
              <span style={{ fontFamily: 'var(--vibe-font-mono, monospace)', fontWeight: 700, padding: '0 8px' }}>
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty(q => q + 1)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  padding: '4px 8px'
                }}
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              style={{
                flex: 1,
                backgroundColor: '#DB98F9',
                color: '#1F0229',
                border: '1.5px solid #1F0229',
                borderRadius: '999px',
                padding: '14px 20px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '17px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ca68f6')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#DB98F9')}
            >
              Add to Cart • ${(product.price * qty).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

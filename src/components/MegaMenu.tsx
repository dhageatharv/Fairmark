import React from 'react';
import { PRODUCTS, Product } from '../data/products';
import { useCart } from '../context/CartContext';

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ isOpen, onClose, onSelectProduct }) => {
  const { addToCart } = useCart();

  if (!isOpen) return null;

  return (
    <div
      className="vibe-mega"
      style={{
        position: 'fixed',
        top: '105px', // Below header
        left: 0,
        right: 0,
        backgroundColor: '#FFF1E7',
        borderBottom: '1.5px solid #1F0229',
        zIndex: 48,
        boxShadow: '0 12px 32px rgba(31, 2, 41, 0.12)',
        animation: 'slideDown 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        className="vibe-mega__inner"
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '36px 40px 48px',
          display: 'grid',
          gridTemplateColumns: '220px 1fr',
          gap: '48px'
        }}
      >
        {/* Left Nav Column */}
        <nav
          className="vibe-mega__links"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            borderRight: '1px solid rgba(31, 2, 41, 0.15)',
            paddingRight: '32px'
          }}
        >
          <a
            href="#products"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
            }}
            style={{
              fontFamily: 'var(--vibe-font-display, serif)',
              fontSize: '24px',
              fontWeight: 600,
              color: '#1F0229',
              transition: 'opacity 0.2s',
              cursor: 'pointer'
            }}
          >
            Bevvies
          </a>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--vibe-font-display, serif)',
              fontSize: '24px',
              fontWeight: 600,
              color: 'rgba(31, 2, 41, 0.45)'
            }}
          >
            <span>Merch</span>
            <span
              style={{
                fontFamily: 'var(--vibe-font-mono, monospace)',
                fontSize: '11px',
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: '#DB98F9',
                color: '#1F0229',
                fontWeight: 600,
                textTransform: 'uppercase'
              }}
            >
              Soon
            </span>
          </div>

          <a
            href="#products"
            onClick={(e) => {
              e.preventDefault();
              onClose();
              document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
            }}
            style={{
              marginTop: 'auto',
              fontFamily: 'var(--vibe-font-mono, monospace)',
              fontSize: '13px',
              color: '#1F0229',
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
              cursor: 'pointer'
            }}
          >
            Shop All Bevvies &rarr;
          </a>
        </nav>

        {/* Right Products Grid */}
        <div
          className="vibe-mega__tiles"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: '16px'
          }}
        >
          {PRODUCTS.map(product => (
            <div
              key={product.id}
              className="vibe-mega__tile"
              style={{
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                border: '1px solid rgba(31, 2, 41, 0.1)',
                padding: '12px',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(31, 2, 41, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              onClick={() => {
                onClose();
                onSelectProduct(product);
              }}
            >
              <div
                style={{
                  width: '100%',
                  aspectRatio: '0.8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  overflow: 'hidden'
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    maxHeight: '100%',
                    maxWidth: '100%',
                    objectFit: 'contain'
                  }}
                />
              </div>

              <div style={{ marginTop: 'auto' }}>
                <p
                  style={{
                    margin: '0 0 4px',
                    fontFamily: 'var(--vibe-font-display, serif)',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#1F0229',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {product.name}
                </p>
                <p
                  style={{
                    margin: 0,
                    fontFamily: 'var(--vibe-font-mono, monospace)',
                    fontSize: '12px',
                    color: 'rgba(31, 2, 41, 0.7)'
                  }}
                >
                  ${product.price.toFixed(2)}
                </p>
              </div>

              <button
                type="button"
                aria-label={`Quick add ${product.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product.id, 1);
                }}
                style={{
                  marginTop: '10px',
                  width: '100%',
                  padding: '6px 0',
                  borderRadius: '4px',
                  backgroundColor: '#DB98F9',
                  border: '1px solid #1F0229',
                  color: '#1F0229',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'var(--vibe-font-mono, monospace)',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ca68f6')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#DB98F9')}
              >
                + Add
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

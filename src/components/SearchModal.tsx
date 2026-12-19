import React, { useState, useEffect, useRef } from 'react';
import { PRODUCTS, Product } from '../data/products';
import { useCart } from '../context/CartContext';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = PRODUCTS.filter((p) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.flavor.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.ingredients.some(i => i.toLowerCase().includes(q))
    );
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(31, 2, 41, 0.65)',
        backdropFilter: 'blur(8px)',
        zIndex: 110,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '80px 20px 40px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          backgroundColor: '#FFF1E7',
          borderRadius: '20px',
          border: '2px solid #1F0229',
          boxShadow: '0 24px 60px rgba(31, 2, 41, 0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '80vh'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div
          style={{
            padding: '24px 28px',
            borderBottom: '1.5px solid #1F0229',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            backgroundColor: '#FFFFFF'
          }}
        >
          <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="4.75" stroke="#1F0229" strokeWidth="1.8" />
            <path stroke="#1F0229" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="m12.5 12.5 3.25 3.25" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            placeholder="Search flavors, fruits, or ingredients..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
              fontSize: '20px',
              color: '#1F0229',
              background: 'none'
            }}
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '1px solid #1F0229',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backgroundColor: '#FFF1E7'
            }}
          >
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path d="M3.75 3.75L10.25 10.25M10.25 3.75L3.75 10.25" stroke="#1F0229" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Results List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <p
            style={{
              margin: '0 0 8px',
              fontFamily: 'var(--vibe-font-mono, monospace)',
              fontSize: '12px',
              textTransform: 'uppercase',
              color: 'rgba(31, 2, 41, 0.6)'
            }}
          >
            {filtered.length} {filtered.length === 1 ? 'Product' : 'Products'} Found
          </p>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p
                style={{
                  fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                  fontSize: '20px',
                  color: '#1F0229'
                }}
              >
                No cocktails match "{query}"
              </p>
            </div>
          ) : (
            filtered.map((product) => (
              <div
                key={product.id}
                onClick={() => {
                  onClose();
                  onSelectProduct(product);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(31, 2, 41, 0.12)',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s, transform 0.15s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#FFF8F2';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{ width: '48px', height: '56px', objectFit: 'contain' }}
                />

                <div style={{ flex: 1 }}>
                  <h4
                    style={{
                      margin: '0 0 2px',
                      fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                      fontSize: '18px',
                      fontWeight: 600,
                      color: '#1F0229'
                    }}
                  >
                    {product.name}
                  </h4>
                  <p
                    style={{
                      margin: 0,
                      fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                      fontSize: '14px',
                      color: 'rgba(31, 2, 41, 0.7)'
                    }}
                  >
                    {product.flavor}
                  </p>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      fontFamily: 'var(--vibe-font-mono, monospace)',
                      fontSize: '15px',
                      fontWeight: 700,
                      color: '#1F0229'
                    }}
                  >
                    ${product.price.toFixed(2)}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product.id, 1);
                    }}
                    style={{
                      backgroundColor: '#DB98F9',
                      border: '1px solid #1F0229',
                      borderRadius: '999px',
                      padding: '6px 14px',
                      fontFamily: 'var(--vibe-font-mono, monospace)',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#1F0229',
                      cursor: 'pointer'
                    }}
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

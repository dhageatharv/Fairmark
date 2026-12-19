import React, { useState } from 'react';
import { PRODUCTS, Product } from '../data/products';
import { useCart } from '../context/CartContext';

interface ProductGridProps {
  onSelectProduct: (product: Product) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ onSelectProduct }) => {
  const { addToCart } = useCart();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  // The 4 featured products in the main grid
  const featuredProducts = PRODUCTS.slice(0, 4);

  const handleQuickAdd = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    addToCart(productId, 1);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section
      id="products"
      className="vibe-grid"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        paddingTop: 'clamp(80px, 12vw, 150px)',
        paddingBottom: 'clamp(60px, 8vw, 120px)',
        position: 'relative'
      }}
    >
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 28px'
        }}
      >
        {/* Section Heading */}
        <h2
          className="vibe-grid__heading"
          style={{
            fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
            fontSize: 'clamp(2.2rem, 5.5vw, 4.2rem)',
            fontWeight: 600,
            lineHeight: 1.05,
            margin: '0 0 clamp(40px, 6vw, 64px)',
            maxWidth: '960px',
            letterSpacing: '-0.02em',
            color: '#1F0229'
          }}
        >
          Every cocktail takes something. This one gives it back.
        </h2>

        {/* Product Cards Grid */}
        <div
          className="vibe-grid__row"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '24px'
          }}
        >
          {featuredProducts.map((product) => {
            const isHovered = hoveredId === product.id;
            const isJustAdded = addedId === product.id;

            return (
              <div
                key={product.id}
                className="vibe-grid__card"
                onMouseEnter={() => setHoveredId(product.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectProduct(product)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1.5px solid #1F0229',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
                  transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
                  boxShadow: isHovered
                    ? '0 16px 32px rgba(31, 2, 41, 0.12)'
                    : '0 2px 8px rgba(31, 2, 41, 0.04)'
                }}
              >
                {/* Media Container with Image Hover Swap */}
                <div
                  className="vibe-grid__media"
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '0.82',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    borderRadius: '8px'
                  }}
                >
                  {/* Primary Can Image */}
                  <img
                    className="vibe-grid__img"
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    style={{
                      maxHeight: '100%',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      transition: 'opacity 0.3s ease, transform 0.35s ease',
                      opacity: isHovered ? 0 : 1,
                      transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                    }}
                  />

                  {/* Hover Image (Lifestyle / Pour shot) */}
                  <img
                    className="vibe-grid__img vibe-grid__img--hover"
                    src={product.hoverImage}
                    alt={`${product.name} lifestyle`}
                    loading="lazy"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      transition: 'opacity 0.3s ease, transform 0.35s ease',
                      opacity: isHovered ? 1 : 0,
                      transform: isHovered ? 'scale(1.02)' : 'scale(0.98)'
                    }}
                  />

                  {/* Quick Add Button */}
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, product.id)}
                    className="vibe-grid__quick-add-btn"
                    aria-label={`Add ${product.name} to cart`}
                    style={{
                      position: 'absolute',
                      bottom: '12px',
                      right: '12px',
                      zIndex: 3,
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      backgroundColor: isJustAdded ? '#10B981' : '#DB98F9',
                      border: '1.5px solid #1F0229',
                      color: isJustAdded ? '#FFFFFF' : '#1F0229',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                      boxShadow: '0 4px 10px rgba(31, 2, 41, 0.15)',
                      transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                    }}
                    onMouseEnter={(e) => {
                      if (!isJustAdded) e.currentTarget.style.backgroundColor = '#ca68f6';
                    }}
                    onMouseLeave={(e) => {
                      if (!isJustAdded) e.currentTarget.style.backgroundColor = '#DB98F9';
                    }}
                  >
                    {isJustAdded ? (
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 14 14" fill="none" width="16" height="16" aria-hidden="true">
                        <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Product Meta */}
                <div className="vibe-grid__meta" style={{ marginTop: 'auto' }}>
                  <div
                    className="vibe-grid__title-row"
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}
                  >
                    <p
                      className="vibe-grid__title"
                      style={{
                        margin: 0,
                        fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                        fontSize: '22px',
                        fontWeight: 600,
                        color: '#1F0229'
                      }}
                    >
                      {product.name}
                    </p>
                    <p
                      className="vibe-grid__price"
                      style={{
                        margin: 0,
                        fontFamily: "var(--vibe-font-mono, monospace)",
                        fontSize: '17px',
                        fontWeight: 600,
                        color: '#1F0229'
                      }}
                    >
                      ${product.price.toFixed(2)}
                    </p>
                  </div>

                  <p
                    className="vibe-grid__desc"
                    style={{
                      margin: 0,
                      fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                      fontSize: '15px',
                      color: 'rgba(31, 2, 41, 0.75)',
                      lineHeight: 1.3
                    }}
                  >
                    {product.flavor}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

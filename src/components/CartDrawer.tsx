import React from 'react';
import { useCart } from '../context/CartContext';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    totalCount,
    subtotal,
    freeShippingThreshold,
    freeShippingProgress
  } = useCart();

  if (!isOpen) return null;

  const neededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(31, 2, 41, 0.5)',
        backdropFilter: 'blur(4px)',
        transition: 'opacity 0.25s ease'
      }}
      onClick={closeCart}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          height: '100%',
          backgroundColor: '#FFF1E7',
          borderLeft: '2px solid #1F0229',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 30px rgba(31, 2, 41, 0.2)',
          animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}</style>

        {/* Header */}
        <div
          style={{
            padding: '24px 28px',
            borderBottom: '1.5px solid #1F0229',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
              fontSize: '26px',
              fontWeight: 600,
              color: '#1F0229'
            }}
          >
            Your Cart ({totalCount})
          </h2>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1.5px solid #1F0229',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backgroundColor: '#FFFFFF',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#DB98F9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3.75 3.75L10.25 10.25M10.25 3.75L3.75 10.25" stroke="#1F0229" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div
          style={{
            padding: '16px 28px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid rgba(31, 2, 41, 0.1)'
          }}
        >
          <div
            style={{
              fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
              fontSize: '15px',
              color: '#1F0229',
              marginBottom: '8px'
            }}
          >
            {neededForFreeShipping > 0 ? (
              <span>
                Add <strong>${neededForFreeShipping.toFixed(2)}</strong> more for <strong>Free Shipping</strong>
              </span>
            ) : (
              <span style={{ color: '#059669', fontWeight: 600 }}>
                🎉 You qualified for Free Standard Shipping!
              </span>
            )}
          </div>

          <div
            style={{
              width: '100%',
              height: '6px',
              backgroundColor: '#E5E7EB',
              borderRadius: '999px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${freeShippingProgress}%`,
                height: '100%',
                backgroundColor: freeShippingProgress >= 100 ? '#10B981' : '#DB98F9',
                borderRadius: '999px',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}
        >
          {items.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '40px 20px'
              }}
            >
              <img
                src="/assets/vibe-hero-mascot.svg"
                alt=""
                style={{ width: '80px', height: 'auto', marginBottom: '20px', opacity: 0.7 }}
              />
              <p
                style={{
                  fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                  fontSize: '24px',
                  fontWeight: 600,
                  color: '#1F0229',
                  margin: '0 0 10px'
                }}
              >
                Your cart is empty
              </p>
              <p
                style={{
                  fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                  fontSize: '16px',
                  color: 'rgba(31, 2, 41, 0.7)',
                  margin: '0 0 24px'
                }}
              >
                Find your flavor with our live-culture cocktails.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                }}
                style={{
                  backgroundColor: '#DB98F9',
                  color: '#1F0229',
                  border: '1.5px solid #1F0229',
                  borderRadius: '999px',
                  padding: '12px 28px',
                  fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                  fontSize: '17px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Shop All Bevvies
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '70px 1fr auto',
                  gap: '16px',
                  alignItems: 'center',
                  paddingBottom: '20px',
                  borderBottom: '1px solid rgba(31, 2, 41, 0.1)'
                }}
              >
                {/* Thumbnail */}
                <div
                  style={{
                    width: '70px',
                    height: '80px',
                    borderRadius: '8px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(31, 2, 41, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    style={{ maxHeight: '90%', maxWidth: '90%', objectFit: 'contain' }}
                  />
                </div>

                {/* Details */}
                <div>
                  <h4
                    style={{
                      margin: '0 0 4px',
                      fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
                      fontSize: '18px',
                      fontWeight: 600,
                      color: '#1F0229'
                    }}
                  >
                    {item.product.name}
                  </h4>
                  <p
                    style={{
                      margin: '0 0 8px',
                      fontFamily: 'var(--vibe-font-mono, monospace)',
                      fontSize: '13px',
                      color: 'rgba(31, 2, 41, 0.7)'
                    }}
                  >
                    ${item.product.price.toFixed(2)} each
                  </p>

                  {/* Quantity Controls */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid #1F0229',
                      borderRadius: '999px',
                      backgroundColor: '#FFFFFF'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, -1)}
                      aria-label="Decrease quantity"
                      style={{
                        width: '26px',
                        height: '26px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        background: 'none',
                        border: 'none',
                        fontSize: '16px',
                        color: '#1F0229'
                      }}
                    >
                      -
                    </button>
                    <span
                      style={{
                        padding: '0 8px',
                        fontFamily: 'var(--vibe-font-mono, monospace)',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, 1)}
                      aria-label="Increase quantity"
                      style={{
                        width: '26px',
                        height: '26px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        background: 'none',
                        border: 'none',
                        fontSize: '16px',
                        color: '#1F0229'
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Subtotal & Delete */}
                <div style={{ textAlign: 'right' }}>
                  <p
                    style={{
                      margin: '0 0 10px',
                      fontFamily: 'var(--vibe-font-mono, monospace)',
                      fontSize: '15px',
                      fontWeight: 700,
                      color: '#1F0229'
                    }}
                  >
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id)}
                    aria-label={`Remove ${item.product.name}`}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(31, 2, 41, 0.45)',
                      fontSize: '12px',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      padding: 0
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Area */}
        {items.length > 0 && (
          <div
            style={{
              padding: '24px 28px',
              backgroundColor: '#FFFFFF',
              borderTop: '1.5px solid #1F0229'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                color: '#1F0229'
              }}
            >
              <span>Subtotal</span>
              <span style={{ fontFamily: 'var(--vibe-font-mono, monospace)', fontWeight: 700 }}>
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <p
              style={{
                margin: '0 0 18px',
                fontFamily: 'var(--vibe-font-mono, monospace)',
                fontSize: '12px',
                color: 'rgba(31, 2, 41, 0.6)'
              }}
            >
              Taxes & shipping calculated at checkout.
            </p>

            <button
              type="button"
              onClick={() => alert(`Simulated checkout for $${subtotal.toFixed(2)}. In live store, this forwards to Shopify Checkout.`)}
              style={{
                width: '100%',
                padding: '16px 0',
                backgroundColor: '#DB98F9',
                color: '#1F0229',
                border: '1.5px solid #1F0229',
                borderRadius: '999px',
                fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                fontSize: '18px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.2s ease, transform 0.15s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ca68f6')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#DB98F9')}
            >
              Proceed to Checkout &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { PRODUCTS, Product } from '../data/products';

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  isOpen,
  onClose,
  onSelectProduct
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        backgroundColor: '#FFF1E7',
        display: 'flex',
        flexDirection: 'column',
        padding: '80px 28px 40px',
        overflowY: 'auto'
      }}
    >
      {/* Navigation Links */}
      <nav
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          marginBottom: '40px'
        }}
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{
            fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
            fontSize: '32px',
            fontWeight: 600,
            color: '#1F0229',
            textDecoration: 'none'
          }}
        >
          Home
        </a>

        <a
          href="#products"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
          }}
          style={{
            fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
            fontSize: '32px',
            fontWeight: 600,
            color: '#1F0229',
            textDecoration: 'none'
          }}
        >
          All Bevvies
        </a>

        <a
          href="#recipes"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            document.getElementById('recipes')?.scrollIntoView({ behavior: 'smooth' });
          }}
          style={{
            fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
            fontSize: '32px',
            fontWeight: 600,
            color: '#1F0229',
            textDecoration: 'none'
          }}
        >
          Recipes
        </a>

        <a
          href="#reviews"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
          }}
          style={{
            fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
            fontSize: '32px',
            fontWeight: 600,
            color: '#1F0229',
            textDecoration: 'none'
          }}
        >
          Reviews
        </a>

        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          }}
          style={{
            fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
            fontSize: '32px',
            fontWeight: 600,
            color: '#1F0229',
            textDecoration: 'none'
          }}
        >
          Contact Us
        </a>
      </nav>

      {/* Flavors Grid in Mobile Drawer */}
      <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid rgba(31, 2, 41, 0.15)' }}>
        <p
          style={{
            fontFamily: 'var(--vibe-font-mono, monospace)',
            fontSize: '12px',
            textTransform: 'uppercase',
            color: 'rgba(31, 2, 41, 0.6)',
            marginBottom: '16px'
          }}
        >
          Flavors
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {PRODUCTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onClose();
                onSelectProduct(p);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                border: '1px solid rgba(31, 2, 41, 0.1)',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              <img src={p.image} alt={p.name} style={{ width: '28px', height: 'auto' }} />
              <span
                style={{
                  fontFamily: "var(--vibe-font-text, 'VC Henrietta', serif)",
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#1F0229'
                }}
              >
                {p.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

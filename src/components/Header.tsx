import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Product } from '../data/products';
import { MegaMenu } from './MegaMenu';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  isMobileMenuOpen: boolean;
  onSelectProduct: (product: Product) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenMobileMenu,
  isMobileMenuOpen,
  onSelectProduct
}) => {
  const { totalCount, toggleCart } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isSolid = isScrolled || isMegaOpen || isMobileMenuOpen;

  return (
    <>
      <header
        id="header-component"
        className="header"
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: isSolid ? '#FFF1E7' : 'transparent',
          borderBottom: isSolid ? '1.5px solid #1F0229' : '1.5px solid transparent',
          transition: 'background-color 0.25s ease, border-color 0.25s ease',
          color: isSolid ? '#1F0229' : '#FFF1E7'
        }}
      >
        <div
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '16px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative'
          }}
        >
          {/* Left Navigation (Desktop) */}
          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px'
            }}
            className="hidden-mobile"
          >
            <a
              href="/"
              style={{
                fontFamily: 'var(--vibe-font-text, serif)',
                fontSize: '17px',
                fontWeight: 600,
                color: 'inherit',
                textDecoration: 'none',
                transition: 'opacity 0.2s'
              }}
            >
              Home
            </a>

            {/* Products dropdown trigger */}
            <button
              type="button"
              onClick={() => setIsMegaOpen(prev => !prev)}
              style={{
                fontFamily: 'var(--vibe-font-text, serif)',
                fontSize: '17px',
                fontWeight: 600,
                color: 'inherit',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0
              }}
              aria-expanded={isMegaOpen}
            >
              <span>Products</span>
              <svg
                width="10"
                height="6"
                viewBox="0 0 10 6"
                fill="none"
                style={{
                  transform: isMegaOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease'
                }}
              >
                <path
                  d="M1 1L5 5L9 1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'var(--vibe-font-text, serif)',
                fontSize: '17px',
                fontWeight: 600,
                color: isSolid ? 'rgba(31, 2, 41, 0.45)' : 'rgba(255, 241, 231, 0.65)'
              }}
            >
              <span>Merch</span>
              <span
                style={{
                  fontFamily: 'var(--vibe-font-mono, monospace)',
                  fontSize: '10px',
                  padding: '1px 6px',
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
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                fontFamily: 'var(--vibe-font-text, serif)',
                fontSize: '17px',
                fontWeight: 600,
                color: 'inherit',
                textDecoration: 'none'
              }}
            >
              Contact Us
            </a>
          </nav>

          {/* Mobile Menu Toggle Button (Left on Mobile) */}
          <div className="visible-mobile" style={{ display: 'none' }}>
            <button
              type="button"
              onClick={onOpenMobileMenu}
              style={{
                fontFamily: 'var(--vibe-font-display, serif)',
                fontSize: '18px',
                fontWeight: 600,
                color: 'inherit',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 0'
              }}
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3.75 3.75L10.25 10.25M10.25 3.75L3.75 10.25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Close</span>
                </span>
              ) : (
                <span>Menu</span>
              )}
            </button>
          </div>

          {/* Center Brand Wordmark Logo */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <a
              href="/"
              aria-label="Vibe Home"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                color: isSolid ? '#DB98F9' : '#FFF1E7',
                transition: 'color 0.25s ease'
              }}
            >
              <svg
                width="69"
                height="45"
                viewBox="0 0 69.1875 45"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ height: '42px', width: 'auto', display: 'block' }}
              >
                <g id="logo-mask">
                  <path
                    id="Union"
                    d="M42.6853 8.15253C45.108 7.65763 46.682 8.1446 48.2639 10.0077C49.2604 11.1815 49.1631 12.0457 48.6465 13.4149C47.6167 16.1444 45.8824 18.8568 44.9328 21.5966C44.6407 22.4401 44.5858 24.0094 45.32 24.6313C45.911 25.1319 46.8217 24.9 47.548 24.9514C48.4322 25.0134 49.8289 25.3471 51.0124 25.7535C50.6941 24.1957 50.8894 22.4874 51.4526 21.0095C51.9117 19.8041 52.6108 18.6791 53.4079 17.6536C54.4371 16.3297 55.7766 15.2638 57.2605 14.5085C58.8248 13.7122 60.5901 13.3857 62.3385 13.5684C63.856 13.727 65.2755 14.4172 66.3023 15.5412C67.4398 16.7865 67.8967 18.4907 67.5401 20.1293C67.0691 22.294 65.6534 24.0471 63.9576 25.4659C61.4287 27.5815 58.2917 28.7909 55.0538 29.3524C53.7998 29.5699 52.4807 29.6267 51.218 29.4184C51.109 29.6953 51.0028 29.9804 50.9009 30.2721C49.9723 32.9288 49.0347 35.8654 46.3686 37.1994C44.3804 38.1942 42.062 38.2576 39.9198 37.6441C38.0772 37.1165 36.4385 35.9507 35.2575 34.4262C34.0204 32.8293 33.3934 30.824 33.2201 28.8143C33.0673 27.0396 33.4005 25.2635 34.0931 23.6338C34.9084 21.7153 36.1953 20.0279 37.7656 18.6657C39.4239 17.227 41.3414 16.143 43.3768 15.3525C43.5188 15.2974 43.6608 15.2422 43.8028 15.1871C44.4093 13.5654 44.9786 11.9056 45.4716 10.2183C45.6987 9.43983 45.7538 8.4418 45.0211 7.92523C44.394 7.48316 43.4369 7.8286 42.6853 8.15253ZM20.7302 24.3831C20.4042 26.6806 18.9959 28.6621 17.1517 30.046C14.7176 31.8727 11.6669 32.7483 8.65082 32.9351C6.72147 33.0546 4.67848 32.8464 2.87195 32.0694C1.35061 31.4151 0.134015 30.0898 0.00938661 28.4116C-0.126435 26.5828 0.942708 24.8967 2.45524 23.9515C4.21857 22.8497 6.34751 22.4674 8.39768 22.4279C11.536 22.3674 14.7061 23.0189 17.6534 24.0841C18.667 24.4504 19.7423 24.8953 20.7302 24.3831ZM17.1309 6.8125C18.4239 6.8125 19.4727 7.8613 19.4727 9.1543C19.4727 10.4473 18.4239 11.4961 17.1309 11.4961C15.8379 11.4961 14.7891 10.4473 14.7891 9.1543C14.7891 7.8613 15.8379 6.8125 17.1309 6.8125ZM26.234 14.0722C27.5029 13.9163 28.5307 15.0886 28.3243 16.3268C27.3115 22.4042 25.107 28.2831 21.7828 33.5606C20.5841 35.4632 18.9959 37.1852 17.0016 38.2576C14.8872 39.3946 12.3922 39.7346 10.0463 39.3175C7.99427 38.9529 6.08272 37.7602 4.77977 36.1263C3.58572 34.6293 2.91578 32.7305 2.87195 30.7938C4.5447 31.4287 6.36862 31.637 8.14072 31.5476C11.0264 31.4023 13.923 30.5056 16.2736 28.784C17.9616 27.5477 19.2612 25.7925 19.6433 23.7317C17.0782 22.8464 14.3315 22.3421 11.6033 22.4077C9.37877 22.4611 7.07062 22.8951 5.15837 24.086C3.76566 24.9536 2.84918 26.4716 3.01323 28.1256C3.0441 28.4373 3.10972 28.7441 3.20847 29.0416C2.36853 28.0988 1.83151 26.8851 1.7454 25.5996C1.63004 23.8768 2.5971 22.2536 3.99723 21.2828C5.78912 20.0401 8.01633 19.6262 10.1601 19.6056C13.626 19.5723 17.1147 20.3541 20.3621 21.5714C20.655 21.6811 20.9478 21.7909 21.2407 21.9006C22.4339 17.5342 24.2372 13.2796 26.234 14.0722Z"
                    fill="currentColor"
                  />
                </g>
              </svg>
            </a>
          </div>

          {/* Right Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}
          >
            {/* Search Button */}
            <button
              type="button"
              onClick={onOpenSearch}
              style={{
                fontFamily: 'var(--vibe-font-text, serif)',
                fontSize: '16px',
                fontWeight: 600,
                color: 'inherit',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '6px'
              }}
              aria-label="Search cocktails"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="9" cy="9" r="4.75" stroke="currentColor" strokeWidth="1.6" />
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="m12.5 12.5 3.25 3.25" />
              </svg>
              <span className="hidden-mobile">Search</span>
            </button>

            {/* Shop All Pill Button */}
            <a
              href="#products"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden-mobile"
              style={{
                fontFamily: 'var(--vibe-font-mono, monospace)',
                fontSize: '13px',
                fontWeight: 600,
                padding: '8px 18px',
                borderRadius: '999px',
                backgroundColor: isSolid ? '#DB98F9' : 'rgba(255, 241, 231, 0.25)',
                color: isSolid ? '#1F0229' : '#FFF1E7',
                border: isSolid ? '1.5px solid #1F0229' : '1.5px solid #FFF1E7',
                textDecoration: 'none',
                backdropFilter: 'blur(8px)',
                transition: 'all 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = isSolid ? '#ca68f6' : '#FFF1E7';
                e.currentTarget.style.color = '#1F0229';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = isSolid ? '#DB98F9' : 'rgba(255, 241, 231, 0.25)';
                e.currentTarget.style.color = isSolid ? '#1F0229' : '#FFF1E7';
              }}
            >
              <span>Shop All</span>
            </a>

            {/* Cart Bag Icon with Bubble Count */}
            <button
              type="button"
              onClick={toggleCart}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'inherit',
                padding: '6px'
              }}
              aria-label={`View cart (${totalCount} items)`}
            >
              <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.6"
                  d="M3.392 6.875h13.216v8.016c0 .567-.224 1.112-.624 1.513-.4.402-.941.627-1.506.627H5.522a2.13 2.13 0 0 1-1.506-.627 2.15 2.15 0 0 1-.624-1.513zM8.818 2.969h2.333c.618 0 1.211.247 1.649.686a2.35 2.35 0 0 1 .683 1.658v1.562H6.486V5.313c0-.622.246-1.218.683-1.658a2.33 2.33 0 0 1 1.65-.686"
                />
              </svg>

              {/* Cart Count Bubble */}
              <span
                style={{
                  position: 'absolute',
                  top: '0px',
                  right: '-4px',
                  backgroundColor: '#FFFC54',
                  color: '#1F0229',
                  border: '1.5px solid #1F0229',
                  borderRadius: '999px',
                  minWidth: '20px',
                  height: '20px',
                  padding: '0 4px',
                  fontSize: '11px',
                  fontWeight: 700,
                  fontFamily: 'var(--vibe-font-mono, monospace)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1
                }}
              >
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MegaMenu Dropdown */}
      <MegaMenu
        isOpen={isMegaOpen}
        onClose={() => setIsMegaOpen(false)}
        onSelectProduct={onSelectProduct}
      />

      <style>{`
        @media screen and (max-width: 749px) {
          .hidden-mobile { display: none !important; }
          .visible-mobile { display: block !important; }
        }
        @media screen and (min-width: 750px) {
          .visible-mobile { display: none !important; }
        }
      `}</style>
    </>
  );
};

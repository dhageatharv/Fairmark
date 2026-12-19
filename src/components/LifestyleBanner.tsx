import React from 'react';

export const LifestyleBanner: React.FC = () => {
  return (
    <section
      className="vibe-banner"
      style={{
        backgroundColor: '#FFF1E7',
        borderTop: '1.5px solid #1F0229',
        borderBottom: '1.5px solid #1F0229',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <div
        className="vibe-banner__inner"
        style={{
          width: '100%',
          maxHeight: '680px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <img
          src="/assets/banner.jpg"
          alt="Vibe friends and drinks gathering"
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            minHeight: '380px',
            objectFit: 'cover',
            objectPosition: 'center 40%',
            display: 'block'
          }}
        />
      </div>
    </section>
  );
};

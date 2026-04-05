import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackEvent } from '@/services/analytics';

// ... existing code ...

export default function Home() {
  const navigate = useNavigate();
  const [showCta, setShowCta] = useState(false);

  useEffect(() => {
    // Fire VSL view event
    trackEvent('view_vsl', { step_name: 'vsl' });

    const scriptId = 'vturb-player-js';
    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.src =
        'https://scripts.converteai.net/8890c0a5-cfcc-441e-8b0d-a048972a16d2/players/69d27cd4fb014aba1dda1875/v4/player.js';
      s.async = true;
      document.head.appendChild(s);
    }

    const timer = setTimeout(() => {
      setShowCta(true);
    }, 120000);

    return () => clearTimeout(timer);
  }, []);

  const handleCtaClick = () => {
    trackEvent('start_checkout', { step_name: 'vsl_cta' });
    navigate('/pedido');
  };

  return (
    <main
      style={{
        backgroundColor: '#0a0a0a',
        fontFamily: "'Inter', sans-serif",
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#111',
          borderBottom: '1px solid #1e1e1e',
          padding: '12px 16px',
          textAlign: 'center',
        }}
      >
        <p style={{ color: '#9ca3af', fontWeight: 600, fontSize: '13px', margin: 0, letterSpacing: '0.02em' }}>
          🔒 Ambiente seguro e protegido
        </p>
      </div>

      {/* Copy above video */}
      <section
        style={{
          width: '100%',
          maxWidth: '440px',
          margin: '0 auto',
          padding: '36px 20px 20px',
          textAlign: 'center',
        }}
      >
        <h1
          style={{
            color: '#ffffff',
            fontWeight: 800,
            lineHeight: 1.3,
            margin: 0,
            fontSize: 'clamp(1.2rem, 5.5vw, 1.75rem)',
            letterSpacing: '-0.01em',
          }}
        >
          Assista ao vídeo sobre o Erectovan
        </h1>

        <p
          style={{
            color: '#e5e7eb',
            fontWeight: 500,
            marginTop: '12px',
            marginBottom: 0,
            fontSize: 'clamp(0.8rem, 3.5vw, 0.95rem)',
            lineHeight: 1.5,
            opacity: 0.7,
          }}
        >
          Assista até o final para liberar sua condição especial
        </p>

        <div style={{ marginTop: '16px', marginBottom: '24px' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '7px 16px',
              borderRadius: '6px',
              border: '1px solid rgba(220,38,38,0.4)',
              backgroundColor: 'rgba(220,38,38,0.08)',
              color: '#fca5a5',
              fontWeight: 600,
              fontSize: 'clamp(0.75rem, 3vw, 0.875rem)',
              letterSpacing: '0.01em',
            }}
          >
            Oferta válida somente até 06 de abril
          </span>
        </div>
      </section>

      {/* VTurb Player */}
      <section
        style={{
          width: '100%',
          maxWidth: '400px',
          margin: '0 auto',
          padding: '0 16px',
        }}
      >
        {/* @ts-expect-error custom web component registered by player.js */}
        <vturb-smartplayer
          id="vid-69d27cd4fb014aba1dda1875"
          style={{
            display: 'block',
            margin: '0 auto',
            width: '100%',
            maxWidth: '400px',
          }}
        />
      </section>

      {/* Audio reminder */}
      <p
        style={{
          color: '#4b5563',
          fontSize: 'clamp(0.75rem, 3vw, 0.8rem)',
          textAlign: 'center',
          marginTop: '16px',
          padding: '0 16px',
          letterSpacing: '0.01em',
        }}
      >
        Certifique-se que o áudio esteja funcionando
      </p>

      {/* CTA — appears after 5 minutes */}
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '28px 20px 56px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
          opacity: showCta ? 1 : 0,
          transform: showCta ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.8s ease, transform 0.8s ease',
          pointerEvents: showCta ? 'auto' : 'none',
        }}
      >
        <button
          onClick={handleCtaClick}
          style={{
            width: '100%',
            padding: '18px 24px',
            backgroundColor: '#16a34a',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 'clamp(1rem, 4.5vw, 1.15rem)',
            border: 'none',
            borderRadius: '9999px',
            cursor: 'pointer',
            letterSpacing: '0.01em',
            transition: 'background-color 0.2s ease, transform 0.15s ease',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#15803d';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#16a34a';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
          onMouseDown={e => {
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.98)';
          }}
          onMouseUp={e => {
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)';
          }}
        >
          Garantir sua amostra grátis
        </button>
        <p style={{ color: '#4b5563', fontSize: '12px', margin: 0 }}>
          🔒 100% seguro e sem compromisso
        </p>
      </div>
    </main>
  );
}

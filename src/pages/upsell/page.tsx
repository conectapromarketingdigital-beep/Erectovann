import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackEvent } from '@/services/analytics';

export default function Upsell() {
  const navigate = useNavigate();
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    trackEvent('offer_view', { step_name: 'oferta_extra' });
  }, []);

  const handleChoice = (choice: 'yes' | 'no') => {
    if (animating) return;
    setAnimating(true);
    sessionStorage.setItem('upsellChoice', choice);

    const checkoutType = choice === 'yes' ? 'tratamento_2_meses' : 'amostra_gratis';
    trackEvent('offer_click_add_to_cart', {
      step_name: 'oferta_extra_click',
      checkout_type: checkoutType,
      value: choice === 'yes' ? 69.80 : 39.90,
    });

    setTimeout(() => {
      if (choice === 'yes') {
        navigate('/pagamento-tratamento');
      } else {
        navigate('/pagamento-amostra');
      }
    }, 380);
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
      {/* Header */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#111',
          borderBottom: '1px solid #1e1e1e',
          padding: '14px 16px',
          textAlign: 'center',
        }}
      >
        <p style={{ color: '#9ca3af', fontWeight: 600, fontSize: '13px', margin: 0, letterSpacing: '0.02em' }}>
          🔒 Ambiente seguro e protegido
        </p>
      </div>

      {/* Content */}
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '40px 20px 64px',
          opacity: animating ? 0 : 1,
          transition: 'opacity 0.35s ease',
        }}
      >
        {/* Badge */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span
            style={{
              display: 'inline-block',
              backgroundColor: 'rgba(220,38,38,0.08)',
              border: '1px solid rgba(220,38,38,0.3)',
              color: '#fca5a5',
              fontWeight: 600,
              fontSize: '11px',
              padding: '5px 14px',
              borderRadius: '9999px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Oferta exclusiva — apenas uma vez
          </span>
        </div>

        {/* Main question */}
        <h1
          style={{
            color: '#ffffff',
            fontWeight: 800,
            fontSize: 'clamp(1.15rem, 5vw, 1.45rem)',
            textAlign: 'center',
            lineHeight: 1.4,
            marginBottom: '32px',
            padding: '0 4px',
            letterSpacing: '-0.01em',
          }}
        >
          Você gostaria de outra amostra para completar dois meses de tratamento por apenas{' '}
          <span style={{ color: '#fca5a5' }}>R$ 29,90</span>?
        </h1>

        {/* Offer card */}
        <div
          style={{
            backgroundColor: '#141414',
            border: '1px solid #2a2a2a',
            borderRadius: '14px',
            padding: '20px 18px',
            marginBottom: '32px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <p style={{ color: '#f3f4f6', fontWeight: 700, fontSize: '14px', margin: '0 0 4px' }}>
                Amostra extra
              </p>
              <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>
                2 meses completos de tratamento
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: '#4b5563', fontSize: '12px', textDecoration: 'line-through', margin: '0 0 2px' }}>
                R$ 89,90
              </p>
              <p style={{ color: '#fca5a5', fontWeight: 800, fontSize: '22px', margin: 0 }}>
                R$ 29,90
              </p>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #1e1e1e', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              'Enviado junto com sua amostra grátis',
              'Frete já incluso no pedido',
              'Desconto de 67% aplicado',
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#dc2626', fontSize: '14px', flexShrink: 0 }}>✓</span>
                <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0, lineHeight: 1.4 }}>
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* GREEN — SIM button */}
        <button
          onClick={() => handleChoice('yes')}
          disabled={animating}
          style={{
            width: '100%',
            padding: '18px 20px',
            backgroundColor: '#16a34a',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '1rem',
            lineHeight: 1.4,
            border: 'none',
            borderRadius: '14px',
            cursor: animating ? 'not-allowed' : 'pointer',
            marginBottom: '14px',
            transition: 'background-color 0.2s ease, transform 0.15s ease',
            whiteSpace: 'normal',
            textAlign: 'center',
            letterSpacing: '0.01em',
            boxSizing: 'border-box',
          }}
          onMouseEnter={e => {
            if (!animating) {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#15803d';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.01)';
            }
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#16a34a';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
          onMouseDown={e => {
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.98)';
          }}
          onMouseUp={e => {
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.01)';
          }}
        >
          Sim, quero o tratamento de dois meses
        </button>

        {/* RED — NÃO button */}
        <button
          onClick={() => handleChoice('no')}
          disabled={animating}
          style={{
            width: '100%',
            padding: '16px 20px',
            backgroundColor: '#b91c1c',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.9rem',
            lineHeight: 1.4,
            border: 'none',
            borderRadius: '14px',
            cursor: animating ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s ease',
            whiteSpace: 'normal',
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
          onMouseEnter={e => {
            if (!animating) {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#991b1b';
            }
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#b91c1c';
          }}
        >
          Não, não quero. Somente a amostra grátis
        </button>

        <p style={{ color: '#2a2a2a', fontSize: '12px', textAlign: 'center', marginTop: '24px' }}>
          🔒 Seus dados estão protegidos e não serão compartilhados
        </p>
      </div>
    </main>
  );
}

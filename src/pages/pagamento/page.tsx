import { useEffect, useState } from 'react';

interface OrderSummary {
  nome: string;
  cidade: string;
  hasUpsell: boolean;
}

export default function Pagamento() {
  const [order, setOrder] = useState<OrderSummary>({ nome: '', cidade: '', hasUpsell: false });
  const [copied, setCopied] = useState(false);

  // Fake Pix key for demo — replace with real integration
  const PIX_KEY = 'pagamento@erectovan.com.br';

  const basePrice = 0; // amostra grátis
  const fretePrice = 39.90;
  const upsellPrice = 29.90;

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('orderData');
      const upsell = sessionStorage.getItem('upsellChoice');
      if (raw) {
        const data = JSON.parse(raw);
        setOrder({
          nome: data.personal?.nome ?? '',
          cidade: data.delivery?.cidade ?? '',
          hasUpsell: upsell === 'yes',
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const total = fretePrice + (order.hasUpsell ? upsellPrice : 0);

  const handleCopyPix = () => {
    navigator.clipboard.writeText(PIX_KEY).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const firstName = order.nome.trim().split(' ')[0] || 'você';

  return (
    <main
      style={{
        backgroundColor: '#000000',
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
          borderBottom: '1px solid #222',
          padding: '16px',
          textAlign: 'center',
        }}
      >
        <p style={{ color: '#16a34a', fontWeight: 800, fontSize: '15px', margin: 0 }}>
          🔒 Pagamento 100% seguro via Pix
        </p>
      </div>

      <div style={{ width: '100%', maxWidth: '480px', padding: '32px 20px 60px' }}>

        {/* Title */}
        <h1
          style={{
            color: '#ffffff',
            fontWeight: 900,
            fontSize: 'clamp(1.3rem, 5vw, 1.6rem)',
            textAlign: 'center',
            marginBottom: '8px',
          }}
        >
          Quase lá{firstName ? `, ${firstName}` : ''}! 🎉
        </h1>
        <p style={{ color: '#9ca3af', textAlign: 'center', fontSize: '14px', marginBottom: '28px' }}>
          Finalize seu pedido realizando o pagamento via Pix abaixo
        </p>

        {/* Order summary */}
        <div
          style={{
            backgroundColor: '#111',
            border: '1px solid #222',
            borderRadius: '14px',
            padding: '20px',
            marginBottom: '24px',
          }}
        >
          <p style={{ color: '#9ca3af', fontSize: '13px', fontWeight: 600, margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Resumo do pedido
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#d1d5db', fontSize: '14px' }}>Amostra grátis Erectovan</span>
            <span style={{ color: '#4ade80', fontWeight: 700, fontSize: '14px' }}>GRÁTIS</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ color: '#d1d5db', fontSize: '14px' }}>Frete{order.cidade ? ` para ${order.cidade}` : ''}</span>
            <span style={{ color: '#ffffff', fontWeight: 600, fontSize: '14px' }}>R$ 39,90</span>
          </div>

          {order.hasUpsell && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: '#d1d5db', fontSize: '14px' }}>Amostra extra (2 meses)</span>
              <span style={{ color: '#ffffff', fontWeight: 600, fontSize: '14px' }}>R$ 29,90</span>
            </div>
          )}

          <div
            style={{
              borderTop: '1px solid #222',
              marginTop: '14px',
              paddingTop: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ color: '#ffffff', fontWeight: 800, fontSize: '16px' }}>Total</span>
            <span style={{ color: '#4ade80', fontWeight: 900, fontSize: '22px' }}>
              R$ {total.toFixed(2).replace('.', ',')}
            </span>
          </div>
        </div>

        {/* Pix payment card */}
        <div
          style={{
            backgroundColor: '#0a1a0a',
            border: '2px solid #16a34a',
            borderRadius: '16px',
            padding: '24px 20px',
            marginBottom: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: 'linear-gradient(90deg, #16a34a, #4ade80, #16a34a)',
            }}
          />

          {/* Pix logo area */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#052e16',
                padding: '8px 20px',
                borderRadius: '9999px',
              }}
            >
              <span style={{ fontSize: '20px' }}>⚡</span>
              <span style={{ color: '#4ade80', fontWeight: 800, fontSize: '18px', letterSpacing: '0.05em' }}>PIX</span>
            </div>
          </div>

          <p style={{ color: '#d1d5db', textAlign: 'center', fontSize: '14px', marginBottom: '20px', lineHeight: 1.5 }}>
            Pague via Pix e receba a confirmação em <strong style={{ color: '#ffffff' }}>segundos</strong>. Seu pedido é processado imediatamente após o pagamento.
          </p>

          {/* Pix key display */}
          <div
            style={{
              backgroundColor: '#0f2a0f',
              border: '1px solid #166534',
              borderRadius: '10px',
              padding: '14px 16px',
              marginBottom: '16px',
            }}
          >
            <p style={{ color: '#6b7280', fontSize: '12px', margin: '0 0 6px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Chave Pix (e-mail)
            </p>
            <p style={{ color: '#86efac', fontWeight: 700, fontSize: '15px', margin: 0, wordBreak: 'break-all' }}>
              {PIX_KEY}
            </p>
          </div>

          {/* Copy button */}
          <button
            onClick={handleCopyPix}
            style={{
              width: '100%',
              padding: '14px 24px',
              backgroundColor: copied ? '#15803d' : '#16a34a',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '15px',
              border: 'none',
              borderRadius: '9999px',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {copied ? '✓ Chave copiada!' : 'Copiar chave Pix'}
          </button>
        </div>

        {/* Instructions */}
        <div
          style={{
            backgroundColor: '#111',
            border: '1px solid #222',
            borderRadius: '14px',
            padding: '20px',
            marginBottom: '24px',
          }}
        >
          <p style={{ color: '#9ca3af', fontSize: '13px', fontWeight: 600, margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Como pagar
          </p>
          {[
            { step: '1', text: 'Abra o app do seu banco' },
            { step: '2', text: 'Acesse a área Pix e escolha "Pagar"' },
            { step: '3', text: 'Cole ou digite a chave Pix acima' },
            { step: '4', text: `Informe o valor: R$ ${total.toFixed(2).replace('.', ',')}` },
            { step: '5', text: 'Confirme o pagamento e pronto!' },
          ].map(({ step, text }) => (
            <div key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
              <span
                style={{
                  flexShrink: 0,
                  width: '24px',
                  height: '24px',
                  backgroundColor: '#16a34a',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '12px',
                }}
              >
                {step}
              </span>
              <span style={{ color: '#d1d5db', fontSize: '14px', lineHeight: 1.5, paddingTop: '2px' }}>{text}</span>
            </div>
          ))}
        </div>

        {/* Delivery info */}
        <div
          style={{
            backgroundColor: '#0f1a0f',
            border: '1px solid #166534',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px',
          }}
        >
          <p style={{ color: '#86efac', fontWeight: 700, fontSize: '14px', margin: '0 0 6px' }}>
            📦 Prazo de entrega: 5 a 10 dias úteis
          </p>
          <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>
            Entrega via Correios após confirmação do pagamento
          </p>
        </div>

        <p style={{ color: '#374151', fontSize: '12px', textAlign: 'center' }}>
          🔒 Seus dados estão protegidos. Pagamento processado com segurança.
        </p>
      </div>
    </main>
  );
}

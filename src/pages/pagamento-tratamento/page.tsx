import { useEffect, useState } from 'react';
import { trackEvent, trackAndRedirect } from '@/services/analytics';

interface OrderData {
  nome: string;
  telefone: string;
  email: string;
  cidade: string;
  estado: string;
  logradouro: string;
  bairro: string;
  numero: string;
  complemento: string;
}

const PIX_URL = 'https://invictuspaycheckout.com.br/c/erectovan-01-copia-Cx7qmV';
const TOTAL = 69.80;

export default function PagamentoTratamento() {
  const [order, setOrder] = useState<OrderData>({
    nome: '', telefone: '', email: '',
    cidade: '', estado: '', logradouro: '', bairro: '', numero: '', complemento: '',
  });

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('orderData');
      if (raw) {
        const data = JSON.parse(raw);
        setOrder({
          nome: data.personal?.nome ?? '',
          telefone: data.personal?.telefone ?? '',
          email: data.personal?.email ?? '',
          cidade: data.delivery?.cidade ?? '',
          estado: data.delivery?.estado ?? '',
          logradouro: data.delivery?.logradouro ?? '',
          bairro: data.delivery?.bairro ?? '',
          numero: data.delivery?.numero ?? '',
          complemento: data.delivery?.complemento ?? '',
        });
      }
    } catch {
      // ignore
    }
    trackEvent('start_checkout', {
      step_name: 'pagamento_tratamento',
      checkout_type: 'tratamento_2_meses',
      value: TOTAL,
    });
  }, []);

  const firstName = order.nome.trim().split(' ')[0] || '';

  const handlePixClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackAndRedirect('payment_click', PIX_URL, {
      step_name: 'pagamento_tratamento',
      checkout_type: 'tratamento_2_meses',
      value: TOTAL,
      city: order.cidade,
    });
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
          🔒 Pagamento 100% seguro via Pix
        </p>
      </div>

      <div style={{ width: '100%', maxWidth: '480px', padding: '28px 20px 64px' }}>

        {/* Title */}
        <h1
          style={{
            color: '#ffffff',
            fontWeight: 800,
            fontSize: 'clamp(1.2rem, 5vw, 1.5rem)',
            textAlign: 'center',
            marginBottom: '6px',
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
          }}
        >
          {firstName ? `Ótima escolha, ${firstName}!` : 'Ótima escolha!'}
        </h1>
        <p style={{ color: '#6b7280', textAlign: 'center', fontSize: '14px', marginBottom: '28px', lineHeight: 1.5 }}>
          Você garantiu 2 meses de tratamento completo. Finalize o pagamento abaixo.
        </p>

        {/* ── TOP PRIORITY BLOCK ── */}
        <div
          style={{
            backgroundColor: '#141414',
            border: '1px solid #2a2a2a',
            borderRadius: '14px',
            padding: '22px 20px',
            marginBottom: '16px',
          }}
        >
          {/* 1. Payment info block — FIRST */}
          <PixInfoBlock />

          {/* 2. Total value */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <p style={{ color: '#6b7280', fontSize: '12px', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
              Total a pagar
            </p>
            <p style={{ color: '#f3f4f6', fontWeight: 800, fontSize: 'clamp(2rem, 8vw, 2.5rem)', margin: 0, lineHeight: 1, letterSpacing: '-0.02em' }}>
              R$ {TOTAL.toFixed(2).replace('.', ',')}
            </p>
            <p style={{ color: '#4b5563', fontSize: '12px', margin: '6px 0 0' }}>
              Amostra grátis + amostra extra + frete
            </p>
          </div>

          {/* 3. Order summary */}
          <div
            style={{
              backgroundColor: '#0f0f0f',
              borderRadius: '10px',
              padding: '14px',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ color: '#9ca3af', fontSize: '13px' }}>Amostra grátis Erectovan</span>
              <span style={{ color: '#6b7280', fontWeight: 600, fontSize: '13px' }}>GRÁTIS</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', paddingTop: '10px', borderTop: '1px solid #1e1e1e' }}>
              <div>
                <p style={{ color: '#f3f4f6', fontWeight: 600, fontSize: '13px', margin: '0 0 2px' }}>Amostra extra — 2 meses</p>
                <p style={{ color: '#4b5563', fontSize: '11px', margin: 0 }}>Tratamento completo</p>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ color: '#4b5563', fontSize: '11px', textDecoration: 'line-through', margin: '0 0 2px' }}>R$ 89,90</p>
                <p style={{ color: '#fca5a5', fontWeight: 700, fontSize: '13px', margin: 0 }}>R$ 29,90</p>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #1e1e1e' }}>
              <span style={{ color: '#9ca3af', fontSize: '13px' }}>
                Frete{order.cidade ? ` para ${order.cidade}` : ''}
              </span>
              <span style={{ color: '#f3f4f6', fontWeight: 600, fontSize: '13px' }}>R$ 39,90</span>
            </div>
          </div>

          {/* 4. Highlighted delivery deadline */}
          <div
            style={{
              backgroundColor: '#1e0a0a',
              border: '1px solid rgba(220,38,38,0.3)',
              borderRadius: '10px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '20px',
            }}
          >
            <span style={{ fontSize: '18px' }}>🚚</span>
            <div>
              <p style={{ color: '#fca5a5', fontWeight: 700, fontSize: '14px', margin: '0 0 2px' }}>
                Prazo de entrega: 5 a 10 dias úteis
              </p>
              <p style={{ color: '#6b7280', fontSize: '12px', margin: 0 }}>
                Entrega via Correios
              </p>
            </div>
          </div>

          {/* 5. Green Pagar agora CTA */}
          <a
            href={PIX_URL}
            onClick={handlePixClick}
            style={{
              display: 'block',
              width: '100%',
              padding: '18px 24px',
              backgroundColor: '#16a34a',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 'clamp(1rem, 4.5vw, 1.15rem)',
              borderRadius: '9999px',
              textAlign: 'center',
              textDecoration: 'none',
              letterSpacing: '0.01em',
              whiteSpace: 'nowrap',
              boxSizing: 'border-box',
              transition: 'background-color 0.2s ease',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#15803d';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#16a34a';
            }}
          >
            Pagar agora
          </a>

          <p style={{ color: '#374151', fontSize: '11px', textAlign: 'center', marginTop: '10px', marginBottom: 0 }}>
            🔒 Pagamento processado com segurança
          </p>
        </div>

        {/* Personal summary */}
        {order.nome && (
          <div
            style={{
              backgroundColor: '#141414',
              border: '1px solid #1e1e1e',
              borderRadius: '12px',
              padding: '16px 18px',
              marginBottom: '10px',
            }}
          >
            <p style={{ color: '#4b5563', fontSize: '11px', fontWeight: 700, margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Dados pessoais
            </p>
            <SummaryRow label="Nome" value={order.nome} />
            {order.telefone && <SummaryRow label="Telefone" value={order.telefone} />}
            {order.email && <SummaryRow label="E-mail" value={order.email} last />}
          </div>
        )}

        {/* Delivery summary */}
        {order.cidade && (
          <div
            style={{
              backgroundColor: '#141414',
              border: '1px solid #1e1e1e',
              borderRadius: '12px',
              padding: '16px 18px',
              marginBottom: '10px',
            }}
          >
            <p style={{ color: '#4b5563', fontSize: '11px', fontWeight: 700, margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Endereço de entrega
            </p>
            {order.logradouro && (
              <SummaryRow
                label="Endereço"
                value={`${order.logradouro}${order.numero ? `, ${order.numero}` : ''}${order.complemento ? ` — ${order.complemento}` : ''}`}
              />
            )}
            {order.bairro && <SummaryRow label="Bairro" value={order.bairro} />}
            <SummaryRow label="Cidade / UF" value={`${order.cidade}${order.estado ? ` — ${order.estado}` : ''}`} last />
          </div>
        )}

        <p style={{ color: '#2a2a2a', fontSize: '12px', textAlign: 'center', marginTop: '20px' }}>
          🔒 Seus dados estão protegidos. Pagamento processado com segurança.
        </p>
      </div>
    </main>
  );
}

function PixInfoBlock() {
  return (
    <div
      style={{
        backgroundColor: '#0f0f0f',
        border: '1px solid #1e1e1e',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div>
          <p style={{ color: '#9ca3af', fontSize: '11px', fontWeight: 700, margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Dados de Pagamento
          </p>
          <p style={{ color: '#f3f4f6', fontSize: '15px', fontWeight: 700, margin: 0 }}>PIX</p>
        </div>
        <span
          style={{
            backgroundColor: 'rgba(22,163,74,0.15)',
            border: '1px solid rgba(22,163,74,0.3)',
            color: '#4ade80',
            fontSize: '11px',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '9999px',
            letterSpacing: '0.04em',
          }}
        >
          Aprovação instantânea
        </span>
      </div>
      <div style={{ borderTop: '1px solid #1e1e1e', marginBottom: '14px' }} />
      <p style={{ color: '#6b7280', fontSize: '11px', fontWeight: 700, margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Informações sobre o pagamento via PIX
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <PixBenefit icon="⚡" label="IMEDIATO" description="Liberação imediata do seu acesso." />
        <PixBenefit icon="📱" label="PRÁTICO" description="Escaneie o QR Code ou Copie e Cola." />
        <PixBenefit icon="🔒" label="100% SEGURO" description="Ambiente criptografado e seguro." />
      </div>
    </div>
  );
}

function PixBenefit({ icon, label, description }: { icon: string; label: string; description: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
      <span style={{ fontSize: '16px', flexShrink: 0, marginTop: '1px' }}>{icon}</span>
      <div>
        <span style={{ color: '#f3f4f6', fontWeight: 700, fontSize: '12px', letterSpacing: '0.04em' }}>{label}</span>
        <span style={{ color: '#6b7280', fontSize: '12px' }}> — {description}</span>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '12px',
        paddingBottom: last ? 0 : '8px',
        marginBottom: last ? 0 : '8px',
        borderBottom: last ? 'none' : '1px solid #1a1a1a',
      }}
    >
      <span style={{ color: '#4b5563', fontSize: '13px', flexShrink: 0 }}>{label}</span>
      <span style={{ color: '#d1d5db', fontSize: '13px', textAlign: 'right', wordBreak: 'break-word' }}>{value}</span>
    </div>
  );
}

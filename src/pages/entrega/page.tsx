import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { lookupCep } from '@/services/cepLookup';
import { trackEvent } from '@/services/analytics';

interface DeliveryData {
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
}

interface Errors {
  cep?: string;
  numero?: string;
}

function maskCep(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '14px 16px',
  backgroundColor: '#141414',
  border: '1px solid #2a2a2a',
  borderRadius: '10px',
  color: '#f3f4f6',
  fontSize: '16px', // 16px prevents iOS Safari auto-zoom on focus
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
  WebkitAppearance: 'none', // removes iOS default styling
  appearance: 'none',
  touchAction: 'manipulation',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  color: '#9ca3af',
  fontSize: '13px',
  fontWeight: 600,
  marginBottom: '6px',
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
};

const errorStyle: React.CSSProperties = {
  color: '#f87171',
  fontSize: '12px',
  marginTop: '5px',
};

export default function Entrega() {
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState<DeliveryData>({
    cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [cepLoading, setCepLoading] = useState(false);
  const [cepResolved, setCepResolved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    trackEvent('delivery_step', { step_name: 'informacoes_entrega' });
    try {
      const raw = sessionStorage.getItem('orderData');
      if (raw) {
        const data = JSON.parse(raw);
        if (data.delivery) {
          setDelivery(data.delivery);
          if (data.delivery.cidade) setCepResolved(true);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleCepChange = useCallback(async (raw: string) => {
    const masked = maskCep(raw);
    setDelivery(prev => ({ ...prev, cep: masked }));
    if (errors.cep) setErrors(prev => ({ ...prev, cep: undefined }));
    const digits = masked.replace(/\D/g, '');
    if (digits.length === 8) {
      setCepLoading(true);
      setCepResolved(false);
      try {
        const addr = await lookupCep(digits);
        setDelivery(prev => ({
          ...prev,
          logradouro: addr.logradouro,
          bairro: addr.bairro,
          cidade: addr.cidade,
          estado: addr.estado,
        }));
        setCepResolved(true);
        setErrors(prev => ({ ...prev, cep: undefined }));
      } catch {
        setErrors(prev => ({ ...prev, cep: 'CEP não encontrado. Verifique e tente novamente.' }));
        setDelivery(prev => ({ ...prev, logradouro: '', bairro: '', cidade: '', estado: '' }));
        setCepResolved(false);
      } finally {
        setCepLoading(false);
      }
    } else {
      setCepResolved(false);
    }
  }, [errors.cep]);

  const handleChange = (field: keyof DeliveryData, value: string) => {
    setDelivery(prev => ({ ...prev, [field]: value }));
    if (field === 'numero' && errors.numero) setErrors(prev => ({ ...prev, numero: undefined }));
  };

  const handleSubmit = () => {
    const errs: Errors = {};
    const cepDigits = delivery.cep.replace(/\D/g, '');
    if (cepDigits.length !== 8) errs.cep = 'CEP inválido. Informe os 8 dígitos.';
    if (!delivery.numero.trim()) errs.numero = 'Informe o número do endereço.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstKey = Object.keys(errs)[0];
      const el = document.getElementById(`field-${firstKey}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSubmitting(true);
    const existing = (() => {
      try {
        const raw = sessionStorage.getItem('orderData');
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    })();
    sessionStorage.setItem('orderData', JSON.stringify({ ...existing, delivery }));
    trackEvent('offer_view', { step_name: 'entrega_concluida', city: delivery.cidade });
    setTimeout(() => {
      setSubmitting(false);
      navigate('/oferta-extra');
    }, 400);
  };

  const showFreight = cepResolved && delivery.cidade;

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

      <div style={{ width: '100%', maxWidth: '480px', padding: '36px 20px 64px' }}>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              backgroundColor: '#1e1e1e', color: '#dc2626',
              border: '1.5px solid #dc2626',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '12px',
            }}>✓</div>
            <span style={{ color: '#6b7280', fontSize: '13px', fontWeight: 600 }}>Dados pessoais</span>
          </div>
          <div style={{ width: '28px', height: '1px', backgroundColor: '#dc2626' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              backgroundColor: '#dc2626', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '12px',
            }}>2</div>
            <span style={{ color: '#f3f4f6', fontSize: '13px', fontWeight: 600 }}>Entrega</span>
          </div>
        </div>

        {/* Title */}
        <h1
          style={{
            color: '#ffffff',
            fontWeight: 800,
            fontSize: 'clamp(1.3rem, 5vw, 1.55rem)',
            textAlign: 'center',
            marginBottom: '6px',
            letterSpacing: '-0.01em',
          }}
        >
          Informações para entrega
        </h1>
        <p style={{ color: '#6b7280', textAlign: 'center', fontSize: '14px', marginBottom: '36px', lineHeight: 1.5 }}>
          Informe o endereço para receber sua amostra grátis
        </p>

        {/* CEP */}
        <div style={{ marginBottom: '20px' }} id="field-cep">
          <label style={labelStyle} htmlFor="cep">CEP</label>
          <div style={{ position: 'relative' }}>
            <input
              id="cep"
              type="text"
              placeholder="00000-000"
              value={delivery.cep}
              onChange={e => handleCepChange(e.target.value)}
              style={{
                ...inputStyle,
                borderColor: errors.cep ? '#ef4444' : cepResolved ? '#dc2626' : '#2a2a2a',
                paddingRight: '44px',
              }}
              inputMode="numeric"
              maxLength={9}
            />
            {cepLoading && (
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', fontSize: '12px' }}>
                buscando...
              </span>
            )}
            {cepResolved && !cepLoading && (
              <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: '#dc2626', fontSize: '16px' }}>
                ✓
              </span>
            )}
          </div>
          {errors.cep && <p style={errorStyle}>{errors.cep}</p>}
        </div>

        {/* Logradouro */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle} htmlFor="logradouro">Rua / Logradouro</label>
          <input
            id="logradouro"
            type="text"
            placeholder="Preenchido automaticamente"
            value={delivery.logradouro}
            onChange={e => handleChange('logradouro', e.target.value)}
            style={{ ...inputStyle }}
            autoComplete="street-address"
          />
        </div>

        {/* Número + Complemento */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <div style={{ flex: '0 0 110px' }} id="field-numero">
            <label style={labelStyle} htmlFor="numero">Número</label>
            <input
              id="numero"
              type="text"
              placeholder="Nº"
              value={delivery.numero}
              onChange={e => handleChange('numero', e.target.value)}
              style={{ ...inputStyle, borderColor: errors.numero ? '#ef4444' : '#2a2a2a' }}
              inputMode="numeric"
            />
            {errors.numero && <p style={errorStyle}>{errors.numero}</p>}
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle} htmlFor="complemento">
              Complemento{' '}
              <span style={{ color: '#4b5563', fontWeight: 400, textTransform: 'none', fontSize: '12px' }}>(opcional)</span>
            </label>
            <input
              id="complemento"
              type="text"
              placeholder="Apto, bloco..."
              value={delivery.complemento}
              onChange={e => handleChange('complemento', e.target.value)}
              style={{ ...inputStyle }}
            />
          </div>
        </div>

        {/* Bairro */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle} htmlFor="bairro">Bairro</label>
          <input
            id="bairro"
            type="text"
            placeholder="Preenchido automaticamente"
            value={delivery.bairro}
            onChange={e => handleChange('bairro', e.target.value)}
            style={{ ...inputStyle }}
          />
        </div>

        {/* Cidade + Estado */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle} htmlFor="cidade">Cidade</label>
            <input
              id="cidade"
              type="text"
              placeholder="Preenchido automaticamente"
              value={delivery.cidade}
              onChange={e => handleChange('cidade', e.target.value)}
              style={{ ...inputStyle }}
            />
          </div>
          <div style={{ flex: '0 0 90px' }}>
            <label style={labelStyle} htmlFor="estado">Estado</label>
            <input
              id="estado"
              type="text"
              placeholder="UF"
              value={delivery.estado}
              onChange={e => handleChange('estado', e.target.value)}
              style={{ ...inputStyle }}
              maxLength={30}
            />
          </div>
        </div>

        {/* Freight summary */}
        {showFreight && (
          <div
            style={{
              backgroundColor: '#141414',
              border: '1px solid #2a2a2a',
              borderRadius: '12px',
              padding: '18px',
              marginBottom: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ color: '#9ca3af', fontSize: '13px' }}>Frete para {delivery.cidade}</span>
              <span style={{ color: '#f3f4f6', fontWeight: 700, fontSize: '14px' }}>R$ 39,90</span>
            </div>

            {/* Highlighted delivery deadline */}
            <div
              style={{
                backgroundColor: '#1e0a0a',
                border: '1px solid rgba(220,38,38,0.35)',
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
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
          </div>
        )}

        {/* Finalizar pedido button */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: '100%',
            padding: '17px 24px',
            backgroundColor: submitting ? '#b91c1c' : '#dc2626',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 'clamp(0.95rem, 4vw, 1.1rem)',
            border: 'none',
            borderRadius: '9999px',
            cursor: submitting ? 'not-allowed' : 'pointer',
            letterSpacing: '0.01em',
            transition: 'background-color 0.2s ease, transform 0.15s ease',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            if (!submitting) (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#b91c1c';
          }}
          onMouseLeave={e => {
            if (!submitting) (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#dc2626';
          }}
        >
          {submitting ? 'Processando...' : 'Finalizar pedido'}
        </button>

        <p style={{ color: '#374151', fontSize: '12px', textAlign: 'center', marginTop: '16px' }}>
          🔒 Seus dados estão protegidos e não serão compartilhados
        </p>
      </div>
    </main>
  );
}

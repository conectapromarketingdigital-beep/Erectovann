import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackEvent } from '@/services/analytics';

interface PersonalData {
  nome: string;
  telefone: string;
  email: string;
}

interface Errors {
  nome?: string;
  telefone?: string;
  email?: string;
}

function maskPhone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
}

function validatePersonal(data: PersonalData): Errors {
  const errs: Errors = {};
  const nameParts = data.nome.trim().split(/\s+/);
  if (!data.nome.trim()) {
    errs.nome = 'Por favor, informe seu nome completo.';
  } else if (nameParts.length < 2 || nameParts.some(p => p.length < 2)) {
    errs.nome = 'Informe pelo menos nome e sobrenome válidos.';
  }
  const phoneDigits = data.telefone.replace(/\D/g, '');
  if (!phoneDigits) {
    errs.telefone = 'Por favor, informe seu telefone.';
  } else if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    errs.telefone = 'Telefone inválido. Use o formato (DDD) 9XXXX-XXXX.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email.trim()) {
    errs.email = 'Por favor, informe seu e-mail.';
  } else if (!emailRegex.test(data.email.trim())) {
    errs.email = 'E-mail inválido. Verifique e tente novamente.';
  }
  return errs;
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

export default function Pedido() {
  const navigate = useNavigate();
  const [personal, setPersonal] = useState<PersonalData>({ nome: '', telefone: '', email: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    trackEvent('start_checkout', { step_name: 'dados_pessoais' });
  }, []);

  const handleChange = (field: keyof PersonalData, value: string) => {
    let v = value;
    if (field === 'telefone') v = maskPhone(value);
    setPersonal(prev => ({ ...prev, [field]: v }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleContinue = () => {
    const errs = validatePersonal(personal);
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
    sessionStorage.setItem('orderData', JSON.stringify({ ...existing, personal }));
    trackEvent('delivery_step', { step_name: 'pessoal_concluido' });
    setTimeout(() => {
      setSubmitting(false);
      navigate('/entrega');
    }, 300);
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

      <div style={{ width: '100%', maxWidth: '480px', padding: '36px 20px 64px' }}>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              backgroundColor: '#dc2626', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '12px',
            }}>1</div>
            <span style={{ color: '#f3f4f6', fontSize: '13px', fontWeight: 600 }}>Dados pessoais</span>
          </div>
          <div style={{ width: '28px', height: '1px', backgroundColor: '#2a2a2a' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              backgroundColor: '#1e1e1e', color: '#4b5563',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '12px',
            }}>2</div>
            <span style={{ color: '#4b5563', fontSize: '13px', fontWeight: 600 }}>Entrega</span>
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
          Informações pessoais
        </h1>
        <p style={{ color: '#6b7280', textAlign: 'center', fontSize: '14px', marginBottom: '36px', lineHeight: 1.5 }}>
          Preencha seus dados para garantir sua amostra grátis
        </p>

        {/* Nome */}
        <div style={{ marginBottom: '20px' }} id="field-nome">
          <label style={labelStyle} htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            type="text"
            placeholder="Seu nome completo"
            value={personal.nome}
            onChange={e => handleChange('nome', e.target.value)}
            style={{ ...inputStyle, borderColor: errors.nome ? '#ef4444' : '#2a2a2a' }}
            autoComplete="name"
          />
          {errors.nome && <p style={errorStyle}>{errors.nome}</p>}
        </div>

        {/* Telefone */}
        <div style={{ marginBottom: '20px' }} id="field-telefone">
          <label style={labelStyle} htmlFor="telefone">Telefone (com DDD)</label>
          <input
            id="telefone"
            type="tel"
            placeholder="(11) 99999-9999"
            value={personal.telefone}
            onChange={e => handleChange('telefone', e.target.value)}
            style={{ ...inputStyle, borderColor: errors.telefone ? '#ef4444' : '#2a2a2a' }}
            autoComplete="tel"
            inputMode="numeric"
          />
          {errors.telefone && <p style={errorStyle}>{errors.telefone}</p>}
        </div>

        {/* E-mail */}
        <div style={{ marginBottom: '36px' }} id="field-email">
          <label style={labelStyle} htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="seu@email.com"
            value={personal.email}
            onChange={e => handleChange('email', e.target.value)}
            style={{ ...inputStyle, borderColor: errors.email ? '#ef4444' : '#2a2a2a' }}
            autoComplete="email"
            inputMode="email"
          />
          {errors.email && <p style={errorStyle}>{errors.email}</p>}
        </div>

        {/* Continue button */}
        <button
          onClick={handleContinue}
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
          {submitting ? 'Aguarde...' : 'Continuar'}
        </button>

        <p style={{ color: '#374151', fontSize: '12px', textAlign: 'center', marginTop: '16px' }}>
          🔒 Seus dados estão protegidos e não serão compartilhados
        </p>
      </div>
    </main>
  );
}

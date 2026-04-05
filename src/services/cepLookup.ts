export interface CepAddress {
  cep: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  uf: string;
}

export interface CepProvider {
  lookup(cep: string): Promise<CepAddress>;
}

// ViaCEP provider — free, no credentials needed, production-ready
class ViaCepProvider implements CepProvider {
  async lookup(cep: string): Promise<CepAddress> {
    const clean = cep.replace(/\D/g, '');
    const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
    if (!res.ok) throw new Error('CEP não encontrado');
    const data = await res.json();
    if (data.erro) throw new Error('CEP não encontrado');
    return {
      cep: data.cep,
      logradouro: data.logradouro ?? '',
      bairro: data.bairro ?? '',
      cidade: data.localidade ?? '',
      estado: data.estado ?? data.uf ?? '',
      uf: data.uf ?? '',
    };
  }
}

// Service abstraction — swap provider here if needed
const activeProvider: CepProvider = new ViaCepProvider();

export async function lookupCep(cep: string): Promise<CepAddress> {
  const clean = cep.replace(/\D/g, '');
  if (clean.length !== 8) throw new Error('CEP deve ter 8 dígitos');
  return activeProvider.lookup(clean);
}

// Identidade conferida no PDF do LinkedIn fornecido pelo titular.
export const identity = {
  name: 'Matheus Keitaro',
  linkedin: 'https://www.linkedin.com/in/matheuskeitaro/',
} as const;

// Arquivos em public: use caminhos como /images/marca-com-nome.svg.
// Logos originais fornecidos pelo titular.
export const brand = {
  name: 'Emeka Engenharia',
  tagline: 'ENGENHARIA APLICADA',
  logoWithName: '/images/emeka_engenharia.png',
  logoSymbol: '/images/emeka_logo.png',
};

// Dados públicos exibidos no site. Campos vazios ficam ocultos.
// Não use estes campos para senhas ou credenciais do serviço de e-mail.
export const contact = {
  phone: '', // Formato internacional, por exemplo: +5511999999999
  phoneLabel: '', // Texto opcional para exibição: (11) 99999-9999
  whatsapp: '', // DDI + DDD + número, somente dígitos
  whatsappMessage: 'Olá! Gostaria de conversar sobre engenharia.',
  email: '',
  location: '', // Cidade e estado
  linkedin: identity.linkedin,
};

import type { Risco } from "./detector";

/** As 6 mensagens da demonstração. São fictícias. */
export interface Cenario {
  id: string;
  rotulo: string;
  remetente: string;
  mensagem: string;
  /** Risco mostrado na apresentação. Os testes conferem se o detector chega nele. */
  riscoEsperado: Risco;
}

export const CENARIOS: Cenario[] = [
  {
    id: "parente",
    rotulo: "Falso parente",
    remetente: "Número desconhecido",
    mensagem:
      "Oi mãe, troquei de número. Me manda um Pix de R$ 800 urgente que depois te explico 🙏",
    riscoEsperado: "alto",
  },
  {
    id: "banco",
    rotulo: "Falso banco",
    remetente: "Central de Segurança",
    mensagem:
      "Olá, aqui é do seu banco. Identificamos uma compra suspeita. Pode me passar o código que chegou no seu celular para cancelar?",
    riscoEsperado: "alto",
  },
  {
    id: "inss",
    rotulo: "Falso INSS",
    remetente: "INSS Informa",
    mensagem:
      "INSS: seu benefício será BLOQUEADO hoje. Regularize agora em bit.ly/inss-regulariza",
    riscoEsperado: "alto",
  },
  {
    id: "premio",
    rotulo: "Prêmio falso",
    remetente: "Promoções",
    mensagem:
      "Parabéns! Você foi sorteado e ganhou um celular novo. Clique no link e informe seus dados para receber.",
    riscoEsperado: "medio",
  },
  {
    id: "codigo",
    rotulo: "Código legítimo",
    remetente: "Serviço de verificação",
    mensagem: "Seu código de verificação é 482913. Não compartilhe com ninguém.",
    riscoEsperado: "baixo",
  },
  {
    id: "ok",
    rotulo: "Mensagem comum",
    remetente: "Associação do bairro",
    mensagem:
      "Oi! A reunião da associação vai ser sábado às 15h no salão. Contamos com você!",
    riscoEsperado: "baixo",
  },
];

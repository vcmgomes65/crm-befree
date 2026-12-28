import React, { useState, useEffect, useRef, useMemo } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  setDoc,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import {
  Search,
  Plus,
  FileText,
  LogOut,
  CheckCircle2,
  X,
  Link2,
  Copy,
  MessageCircle,
  Mail,
  Printer,
  Trash2,
  Edit3,
  Eye,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Save,
  Calendar,
  Users,
  BarChart3,
  Wallet,
  CalendarPlus,
  Send,
  BellRing,
  ShieldCheck,
  RotateCcw,
  PackagePlus,
  Cpu,
} from "lucide-react";

const firebaseConfig = {
  apiKey: "AIzaSyDpXPZFjVpNLwMVhgAryEsQVaceW_H5qzU",
  authDomain: "befree-mamanguape.firebaseapp.com",
  projectId: "befree-mamanguape",
  storageBucket: "befree-mamanguape.firebasestorage.app",
  messagingSenderId: "241426944532",
  appId: "1:241426944532:web:d00efec14e110542628d01",
  measurementId: "G-YM37VC1TDK",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ASSINATURA_EMPRESA_SVG = "/assinatura-befree.png";
const EMAIL_ADMIN = "vcmgomes@gmail.com";
const TECNICAS_PADRAO = ["HELOISA", "SARA", "IVANIA"];
const DATA_INICIO_CLIENTES_PADRAO = "2026-12-01";
const WHATSAPP_WINDOW_NAME = "befree-whatsapp";

const AREAS_FOTODEPILACAO = [
  "Buço",
  "Mento",
  "Face",
  "Axila",
  "Virilha",
  "Perianal",
  "Linha alba",
  "Meia perna",
  "Pernas completas",
  "Faixa de coxa",
  "Peito",
  "Aréola",
  "Abdômen",
  "Dorsal",
  "Lombar",
  "Nuca",
  "Glúteos",
  "Faixa glúteos",
  "Braço",
];

const COMO_CONHECEU = [
  "Vitrine da Loja", "Indicação", "Facebook", "Google",
  "Outdoor", "Parceria", "Panfleto", "Instagram",
];
const PROBLEMAS_DEPILACAO = [
  "Irritação", "Alergia", "Dura Pouco", "Mancha a Pele", "Foliculite",
  "Sensibilidade", "Vermelhidão", "Escurece a Pele", "Sente Dor", "Encrava Pelo",
];
const HISTORICO_ATUAL = [
  "Está Grávida ou amamentando", "Psoríase / Vitiligo", "Quelóides",
  "Epilepsia / Hemofilia", "Acne", "Dermatite / dermatomiosite",
  "Terapia esteróide ou hormonal", "Tatuagem ou micropigmentação",
  "Câncer de Pele / Melanoma", "Queimaduras / Enxerto cutâneo",
  "Tratamento de Radioterapia / Quimioterapia", "Herpes", "Cicatrizes",
  "Hemangioma", "Doença renal", "Diabetes insulino-dependente",
  "Neuropatia diabética", "Desequilíbrio hormonal",
  "Diabetes não insulino-dependente", "Pigmentação cutânea / Pintas",
  "Ovário policístico", "Lupus", "Hirsutismo / Hipertricose", "Doenças oculares",
];
const PERGUNTAS_CLINICAS = [
  { id: "p1", label: "1. Está em tratamento médico ou endócrino?" },
  { id: "p2", label: "2. Está em tratamento estético?" },
  { id: "p3", label: "3. Usa medicamentos de uso contínuo?" },
  { id: "p4", label: "4. Realizou tratamentos de luz pulsada ou depilação a laser?" },
  { id: "p5", label: "5. Usou/usa ácido glicólico, retinóico ou outros ácidos na área a tratar?" },
  { id: "p6", label: "6. Realizou ou pretende realizar tratamento com toxina botulínica ou preenchimento?" },
  { id: "p7", label: "7. Usou ou usa Roacutan (Isotretinoína) ou similar?", critica: true },
  { id: "p9", label: "9. Tem implante, fio metálico, tatuagem ou maquiagem definitiva na área?" },
  { id: "p10", label: "10. Tem intenção de fazer tatuagem na área a ser depilada?" },
  { id: "p11", label: "11. Usa algum produto cosmético na pele?" },
  { id: "p12", label: "12. Tem problema de sensibilidade cutânea ou alergia?" },
  { id: "p13", label: "13. É portador de alguma doença transmissível?" },
];
const FORMAS_PAGAMENTO = ["Dinheiro", "PIX", "Cartão de Crédito", "Cartão de Débito", "Recorrente"];
const SALAS_AGENDA = ["SALA 01", "ENCAIXES SALA 01", "SALA 02", "ENCAIXES SALA 02"];
const HORARIOS_GRADE = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00",
];
const STATUS_AGENDAMENTO_CORES = {
  Agendado: "bg-sky-100 border-sky-300 text-sky-950",
  Aguardando: "bg-orange-100 border-orange-400 text-orange-950",
  Confirmado: "bg-emerald-100 border-emerald-300 text-emerald-950",
  Concluído: "bg-purple-100 border-purple-400 text-purple-950",
  Faltou: "bg-amber-100 border-amber-400 text-amber-950",
  Cancelado: "bg-rose-100 border-rose-300 text-rose-950",
};

const CLAUSULAS_CONTRATO = [
  [
    "CLÁUSULA 1 – DO OBJETO",
    "O presente contrato tem por objeto a prestação de serviços estéticos de depilação por luz intensa pulsada (IPL), nas regiões corporais expressamente indicadas no quadro-resumo. O serviço será realizado mediante agendamento prévio, avaliação das condições da pele e dos pelos e observância dos protocolos técnicos e de segurança aplicáveis. A contratação compreende exclusivamente as regiões e a quantidade de sessões indicadas no quadro-resumo. A inclusão de novas regiões ou serviços dependerá de contratação adicional, mediante concordância expressa do CONTRATANTE.",
  ],
  [
    "CLÁUSULA 2 – DO PREÇO E DAS CONDIÇÕES DE PAGAMENTO",
    "O CONTRATANTE pagará o valor total indicado no quadro-resumo, conforme a forma de pagamento escolhida. Os descontos promocionais concedidos na contratação serão identificados no quadro-resumo, ficando vedada qualquer cobrança adicional não previamente informada e aceita pelo CONTRATANTE. Em caso de atraso no pagamento, poderão ser cobrados: multa moratória de 2% sobre a parcela vencida; juros de mora de 1% ao mês, calculados proporcionalmente aos dias de atraso. A CONTRATADA poderá suspender temporariamente novos agendamentos enquanto houver parcelas vencidas e não regularizadas, mediante comunicação ao CONTRATANTE, sem prejuízo dos direitos legais deste. O CONTRATANTE poderá antecipar pagamentos, total ou parcialmente, observadas as reduções legalmente aplicáveis.",
  ],
  [
    "CLÁUSULA 3 – DA EXECUÇÃO DOS SERVIÇOS",
    "3.1. As sessões serão realizadas por profissionais legalmente habilitados e capacitados para operar o equipamento utilizado, respeitando as atribuições profissionais e os protocolos aplicáveis. A CONTRATADA poderá designar diferentes profissionais habilitados para realizar as sessões, não havendo garantia de atendimento por um profissional específico. A CONTRATADA poderá suspender ou adiar uma sessão quando identificar condição que possa comprometer a segurança do procedimento. A quantidade de sessões e os intervalos entre elas serão definidos de acordo com a avaliação individual, as características da região tratada, a resposta ao tratamento e as orientações técnicas aplicáveis. O intervalo inicialmente estimado entre as sessões poderá variar, não constituindo obrigação de realização em datas fixas.",
  ],
  [
    "CLÁUSULA 4 – DA ANAMNESE E DAS INFORMAÇÕES DE SAÚDE",
    "O CONTRATANTE deverá preencher corretamente a ficha de anamnese e informar todas as condições de saúde relevantes para a realização do procedimento. Deverão ser comunicados, entre outros fatores: a) uso de medicamentos e tratamentos hormonais; b) gravidez, amamentação ou suspeita de gravidez; c) histórico de doenças dermatológicas; d) alterações de pigmentação, sensibilidade ou lesões na pele; e) exposição solar recente ou bronzeamento; f) histórico de reações adversas a procedimentos estéticos; g) outros fatores que possam interferir na segurança ou eficácia do procedimento. O CONTRATANTE deverá atualizar essas informações sempre que houver alteração entre as sessões. A CONTRATADA poderá solicitar avaliação complementar ou documentação técnica quando houver justificativa relacionada à segurança do procedimento. A realização do procedimento dependerá da avaliação de segurança, podendo ser adiada ou contraindicada quando necessário. A omissão de informações relevantes poderá comprometer a segurança do procedimento e será considerada na apuração de eventual responsabilidade, sem afastar os deveres legais da CONTRATADA.",
  ],
  [
    "CLÁUSULA 5 – DOS RESULTADOS E DAS LIMITAÇÕES DO TRATAMENTO",
    "O CONTRATANTE declara estar ciente de que a resposta à luz intensa pulsada varia conforme características individuais, incluindo fatores genéticos, hormonais, fisiológicos, fototipo, espessura e coloração dos pelos e condições da pele. A CONTRATADA não garante a eliminação total ou definitiva dos pelos, nem resultado idêntico entre diferentes regiões ou pessoas. A quantidade de sessões necessária poderá variar conforme a resposta individual ao procedimento. Poderão ser necessárias sessões adicionais ou manutenções, que não estarão incluídas no valor contratado, salvo quando expressamente previstas no quadro-resumo. A luz intensa pulsada apresenta limitações de resposta em pelos brancos, grisalhos, loiros muito claros e ruivos, assim como em determinadas condições individuais. O CONTRATANTE declara ter recebido informações claras sobre as características, limitações e expectativas razoáveis do tratamento.",
  ],
  [
    "CLÁUSULA 6 – DAS ORIENTAÇÕES E DOS CUIDADOS",
    "O CONTRATANTE compromete-se a seguir as orientações fornecidas antes e depois de cada sessão. Entre os cuidados que poderão ser recomendados, conforme avaliação individual, estão: evitar exposição solar e bronzeamento nos períodos indicados pelo profissional; utilizar proteção solar adequada; evitar métodos de remoção dos pelos pela raiz, como cera e pinça, quando contraindicado pelo protocolo; informar alterações na pele, uso de medicamentos ou tratamentos recentes; seguir as orientações específicas de higiene e cuidados da região tratada. O CONTRATANTE deverá comunicar imediatamente à CONTRATADA qualquer reação adversa, desconforto anormal ou alteração observada após o procedimento. A CONTRATADA deverá orientar o CONTRATANTE quanto às medidas adequadas de acompanhamento e avaliação, conforme a natureza da intercorrência.",
  ],
  [
    "CLÁUSULA 7 – DOS RISCOS E DAS INTERCORRÊNCIAS",
    "O CONTRATANTE declara estar ciente de que a luz intensa pulsada pode ocasionar efeitos adversos, incluindo vermelhidão, sensibilidade, ardência, edema, alterações temporárias de pigmentação, descamação, formação de crostas e, em situações menos frequentes, queimaduras ou lesões cutâneas. A ocorrência de efeitos adversos deverá ser comunicada imediatamente à CONTRATADA. A CONTRATADA realizará a avaliação da intercorrência e adotará as providências compatíveis com sua responsabilidade técnica e legal, podendo encaminhar o CONTRATANTE a profissional de saúde quando necessário. A existência de riscos inerentes ao procedimento não representa renúncia do CONTRATANTE aos seus direitos, nem exclui a responsabilidade legal da CONTRATADA por eventuais falhas na prestação do serviço.",
  ],
  [
    "CLÁUSULA 8 – DOS AGENDAMENTOS, CANCELAMENTOS E REAGENDAMENTOS",
    "As sessões serão realizadas mediante agendamento prévio. O CONTRATANTE deverá comunicar eventual impossibilidade de comparecimento com antecedência mínima de 24 horas, sempre que possível. A falta de comparecimento sem comunicação poderá resultar na perda da reserva de horário, mas não implicará automaticamente o consumo da sessão. A eventual cobrança por ausência ou cancelamento fora do prazo deverá observar critérios de razoabilidade, informação prévia e proporcionalidade, sem configurar penalidade abusiva. A CONTRATADA poderá reagendar sessões em caso de indisponibilidade técnica, manutenção de equipamentos, ausência do profissional ou outras situações justificadas, oferecendo nova data ao CONTRATANTE. Quando a sessão não puder ser realizada por contraindicação identificada na avaliação, deverá ser reagendada, sem cobrança de sessão adicional.",
  ],
  [
    "CLÁUSULA 9 – DA VIGÊNCIA E DA VALIDADE DO PACOTE",
    "O contrato terá início na data de sua assinatura e permanecerá vigente até a conclusão das sessões contratadas ou até sua rescisão. O prazo de validade do pacote será aquele indicado no quadro-resumo. Situações justificadas que impeçam temporariamente a realização do procedimento, especialmente contraindicações de saúde, poderão ser analisadas pela CONTRATADA para suspensão ou prorrogação do prazo de validade. A CONTRATADA deverá informar ao CONTRATANTE, de forma clara, o prazo de validade e as condições de utilização do pacote no momento da contratação.",
  ],
  [
    "CLÁUSULA 10 – DO CANCELAMENTO E DA RESCISÃO",
    "O CONTRATANTE poderá solicitar o cancelamento do contrato a qualquer momento, mediante comunicação à CONTRATADA. Em caso de cancelamento, será realizado o seguinte cálculo: a) apuração do valor efetivamente pago pelo CONTRATANTE; b) dedução do valor correspondente às sessões efetivamente realizadas, considerando o preço unitário informado no quadro-resumo ou, quando houver desconto de pacote, critério proporcional previamente informado e aceito; c) apuração de eventual saldo a restituir ao CONTRATANTE. Parágrafo primeiro. Havendo valor remanescente em dívida à data do cancelamento (parcelas vencidas ou vincendas relativas às sessões ainda não realizadas), será aplicada taxa de cancelamento correspondente a 30% (trinta por cento) sobre esse valor remanescente em dívida, a qual substituirá a exigibilidade do restante do saldo devedor. Parágrafo segundo. Havendo saldo em favor do CONTRATANTE, a restituição será realizada por meio de pagamento acordado entre as partes, em prazo informado no distrato. Parágrafo terceiro. Caso a interrupção decorra de contraindicação definitiva ou de impossibilidade de continuidade por motivo de saúde, a situação será analisada individualmente, com observância dos direitos do consumidor. A CONTRATADA também poderá rescindir o contrato em caso de descumprimento contratual relevante, mediante comunicação ao CONTRATANTE e observância dos direitos legais aplicáveis.",
  ],
  [
    "CLÁUSULA 11 – DO DIREITO DE ARREPENDIMENTO",
    "Quando este contrato for assinado fora do estabelecimento comercial da CONTRATADA, inclusive por meio eletrônico ou à distância, o CONTRATANTE poderá desistir da contratação no prazo de 7 (sete) dias corridos, contados da data da assinatura, nos termos do art. 49 do Código de Defesa do Consumidor (Lei nº 8.078/1990), mediante comunicação à CONTRATADA, sem qualquer custo, taxa ou penalidade. Exercido o direito de arrependimento dentro do prazo, os valores eventualmente pagos serão restituídos ao CONTRATANTE de forma imediata, integral e monetariamente atualizados, pelo mesmo meio de pagamento utilizado, no prazo máximo de 5 (cinco) dias úteis.",
  ],
  [
    "CLÁUSULA 12 – DA PROTEÇÃO DE DADOS PESSOAIS (LGPD)",
    "A CONTRATADA tratará os dados pessoais do CONTRATANTE para finalidades relacionadas à execução do contrato, atendimento, agendamento, cobrança, registro dos procedimentos, segurança e cumprimento de obrigações legais. Os dados relativos à saúde e à anamnese serão tratados com acesso restrito e medidas de segurança compatíveis com sua natureza sensível. O CONTRATANTE poderá exercer os direitos previstos na Lei nº 13.709/2018 (LGPD), inclusive solicitar informações sobre o tratamento de seus dados, correção de informações e revogação de consentimentos, observadas as hipóteses legais de conservação. A CONTRATADA não utilizará os dados pessoais para finalidades incompatíveis com aquelas informadas ao CONTRATANTE.",
  ],
  [
    "CLÁUSULA 13 – DO REGISTRO FOTOGRÁFICO E USO DE IMAGEM",
    "Fotografias poderão ser realizadas para registro técnico e acompanhamento da evolução do tratamento, quando necessárias e justificadas, com informação ao CONTRATANTE. O uso de fotografias, vídeos ou imagens para publicidade, redes sociais, campanhas comerciais ou divulgação institucional dependerá de autorização específica, destacada e independente deste contrato. A recusa à autorização de uso publicitário de imagem não impedirá a contratação nem a realização dos serviços. A autorização de uso de imagem poderá ser revogada mediante solicitação, respeitados os limites legais e os usos legitimamente realizados antes da revogação.",
  ],
  [
    "CLÁUSULA 14 – DAS COMUNICAÇÕES",
    "As comunicações relativas a agendamentos, pagamentos, orientações e assuntos contratuais poderão ocorrer pelos contatos informados pelo CONTRATANTE. O CONTRATANTE deverá manter seus dados de contato atualizados. As comunicações eletrônicas poderão ser utilizadas como meio de registro das solicitações e manifestações das partes.",
  ],
  [
    "CLÁUSULA 15 – DAS DISPOSIÇÕES GERAIS",
    "Este contrato não representa promessa de resultado estético específico, mas obrigação de prestação adequada do serviço, observadas as condições técnicas, os protocolos de segurança e os direitos do consumidor. Qualquer alteração de preço, região, quantidade de sessões ou condições comerciais dependerá de concordância expressa das partes. A eventual invalidade de alguma disposição contratual não prejudicará as demais cláusulas, desde que possam subsistir de forma independente. O presente contrato deverá ser disponibilizado ao CONTRATANTE, que declara ter tido oportunidade de ler e esclarecer suas dúvidas antes da assinatura.",
  ],
  [
    "CLÁUSULA 16 – DO FORO",
    "Fica assegurado ao CONTRATANTE o direito de recorrer ao foro legalmente competente, inclusive ao de seu domicílio, quando aplicável, conforme a legislação de proteção ao consumidor. E, por estarem de acordo, as partes assinam o presente instrumento.",
  ],
];

const soDigitos = (str) => (str || "").replace(/\D/g, "");
const normalizarTexto = (txt = "") =>
  txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const criarContratoVazio = () => ({
  plano: "", validadeAte: "", servicos: "", numSessoes: 0, valorUnitario: 0,
  desconto: 0, formaPagamento: "PIX", parcelas: 1,
  dataContrato: new Date().toISOString().split("T")[0], numeroNF: "",
  assinaturaEmpresa: ASSINATURA_EMPRESA_SVG, assinaturaContrato: "",
  leuContratoIntegra: false, aceiteTermos: false, dataHoraAssinatura: "", clienteNovo: true,
});
const criarFormularioVazio = () => ({
  crmStatus: "Novo Lead", anamneseStatus: "Pendente", responsavel: "SARA",
  proximoContato: "", observacoes: "", nome: "", sexo: "F", dataNasc: "", cpf: "",
  email: "", celular: "", profissao: "", endereco: "", numero: "", bairro: "", cidade: "Mamanguape",
  cep: "", comoConheceu: [], problemasDepilacao: [], problemasDepilacaoOutro: "",
  expostoSol15Dias: "", bronzeadoAtualmente: "", reacaoSol: "", historico: [],
  respostas: PERGUNTAS_CLINICAS.reduce((acc, p) => ({ ...acc, [p.id]: { valor: "", especificar: "" } }), {}),
  confirmacao: false, dataAssinatura: new Date().toISOString().split("T")[0],
  assinatura: "", contrato: criarContratoVazio(), sessoesRealizadas: [],
  pacotesCliente: [], pacoteAtivoId: "",
});

const obterPacotesCliente = (cliente) => {
  if (Array.isArray(cliente?.pacotesCliente) && cliente.pacotesCliente.length > 0) {
    return cliente.pacotesCliente;
  }
  const ct = cliente?.contrato || {};
  const sess = Array.isArray(cliente?.sessoesRealizadas) ? cliente.sessoesRealizadas : [];
  const temConteudo =
    (ct.plano || "").trim() ||
    Number(ct.numSessoes) > 0 ||
    Boolean(ct.assinaturaContrato) ||
    sess.length > 0;
  if (!temConteudo) return [];
  return [
    {
      id: "pct-principal",
      nome: ct.plano || "Pacote Principal",
      contrato: { ...criarContratoVazio(), ...ct },
      sessoesRealizadas: sess,
      criadoEm: ct.dataContrato || new Date().toISOString().split("T")[0],
    },
  ];
};

const obterPacoteAtivo = (cliente) => {
  const lista = obterPacotesCliente(cliente);
  if (!lista.length) return null;
  return lista.find((p) => p.id === cliente?.pacoteAtivoId) || lista[0];
};

const adicionarMinutosHora = (horaStr, minutos) => {
  const [h, m] = (horaStr || "08:00").split(":").map(Number);
  const total = Math.min(23 * 60 + 59, Math.max(0, (h || 0) * 60 + (m || 0) + minutos));
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

const formatarWhatsAppLink = (celular, mensagem = "") => {
  const digitos = soDigitos(celular);
  if (!digitos) return null;
  const numero = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
};

const whatsappWinRef = { current: null };

const abrirWhatsAppMesmaAba = (e, url) => {
  if (!url) return;
  if (e) e.preventDefault();
  try {
    if (whatsappWinRef.current && !whatsappWinRef.current.closed) {
      whatsappWinRef.current.location.href = url;
      whatsappWinRef.current.focus();
      return;
    }
  } catch {
    // Em abas já redirecionadas para web.whatsapp.com, o navegador bloqueia location.href cross-origin
  }
  whatsappWinRef.current = window.open(url, WHATSAPP_WINDOW_NAME, "noopener,noreferrer");
  whatsappWinRef.current?.focus?.();
};

const formatarEmailLink = (email, assunto = "", corpo = "") =>
  email ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}` : null;
const formatarBRL = (val) => Number(val || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const isPlanoExpirado = (validadeAte) => Boolean(validadeAte) && validadeAte < new Date().toISOString().split("T")[0];
const normalizarDataIso = (valor) => {
  if (!valor) return "";
  const str = String(valor).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const br = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  return "";
};
const formatarDataBR = (iso) => {
  const norm = normalizarDataIso(iso) || iso;
  if (!norm) return "-";
  const p = norm.split("-");
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
};
const parseIsoLocal = (iso) => {
  const norm = normalizarDataIso(iso) || iso;
  const [y, m, d] = (norm || "").split("-").map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
};
const formatarDiaSemanaDataBR = (iso) => {
  if (!iso) return "-";
  const dt = parseIsoLocal(iso);
  const diaSemana = dt.toLocaleDateString("pt-BR", { weekday: "long" });
  return `${diaSemana} • ${formatarDataBR(iso)}`;
};
const toIsoLocal = (dt) => {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
const somarDiasIso = (diasOffset) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + diasOffset);
  return toIsoLocal(dt);
};
const deslocarPeriodoIso = (iso, modo, delta) => {
  const dt = parseIsoLocal(iso);
  if (modo === "dia") dt.setDate(dt.getDate() + delta);
  else if (modo === "semana") dt.setDate(dt.getDate() + delta * 7);
  else dt.setMonth(dt.getMonth() + delta);
  return toIsoLocal(dt);
};
const somarDiasBase = (dataBaseIso, dias) => {
  const hojeIso = toIsoLocal(new Date());
  const baseStr = dataBaseIso && dataBaseIso >= hojeIso ? dataBaseIso : hojeIso;
  const dt = parseIsoLocal(baseStr);
  dt.setDate(dt.getDate() + dias);
  return toIsoLocal(dt);
};
const obterIntervaloMesAtual = () => {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
  return { inicio: toIsoLocal(inicio), fim: toIsoLocal(fim) };
};
const obterIntervaloMesAnterior = () => {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const fim = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
  return { inicio: toIsoLocal(inicio), fim: toIsoLocal(fim) };
};
const dataNoIntervalo = (dataIso, inicio, fim) => {
  const d = normalizarDataIso(dataIso);
  if (!d) return false;
  if (inicio && d < inicio) return false;
  if (fim && d > fim) return false;
  return true;
};
const timestampParaIso = (ts) => {
  if (!ts) return "";
  if (typeof ts === "string") return normalizarDataIso(ts);
  if (typeof ts?.toDate === "function") return toIsoLocal(ts.toDate());
  if (ts?.seconds) return toIsoLocal(new Date(ts.seconds * 1000));
  return "";
};

const tecnicaPadraoPorSala = (nomeSala) =>
  (nomeSala || "").includes("02") ? "IVANIA" : "HELOISA";

const normalizarTecnica = (nome) => {
  const limpo = (nome || "").trim();
  if (!limpo) return "";
  if (normalizarTexto(limpo) === "heloize") return "HELOISA";
  return limpo.toUpperCase();
};

const handleAssinaturaFallback = (e) => {
  const img = e.currentTarget;
  const etapa = Number(img.dataset.fallback || "0");
  if (etapa === 0) {
    img.dataset.fallback = "1";
    img.src = "./assinatura-befree.png";
  } else if (etapa === 1) {
    img.dataset.fallback = "2";
    img.src = "/public/assinatura-befree.png";
  }
};

async function prolongarValidadeNoFirebase(clienteId, nomeCliente, validadeAtual) {
  const entrada = window.prompt(
    `Prolongar validade de ${nomeCliente || "cliente"} (atual: ${formatarDataBR(validadeAtual)}).\nQuantos dias? (padrão: 30)`,
    "30"
  );
  if (!entrada) return null;
  const dias = parseInt(entrada.trim(), 10);
  if (isNaN(dias) || dias <= 0) {
    alert("Informe um número válido de dias.");
    return null;
  }
  const novaData = somarDiasBase(validadeAtual, dias);
  await updateDoc(doc(db, "clientes", clienteId), {
    "contrato.validadeAte": novaData,
    atualizadoEm: serverTimestamp(),
  });
  alert(`Validade atualizada para ${formatarDataBR(novaData)}.`);
  return novaData;
}

function SignaturePad({ value, onChange, disabled = false }) {
  const canvasRef = useRef(null);
  const [desenhando, setDesenhando] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = value;
    }
  }, [value]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const iniciar = (e) => {
    if (disabled) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setDesenhando(true);
  };
  const mover = (e) => {
    if (!desenhando || disabled) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };
  const finalizar = () => {
    if (!desenhando) return;
    setDesenhando(false);
    onChange(canvasRef.current.toDataURL("image/png"));
  };

  return (
    <div className="space-y-1.5">
      <div
        className={`border-2 border-dashed rounded-xl overflow-hidden touch-none ${
          disabled ? "border-slate-200 bg-slate-100 opacity-60" : "border-slate-300 bg-white"
        }`}
      >
        <canvas
          ref={canvasRef}
          width={600}
          height={160}
          className={`w-full h-36 ${disabled ? "cursor-not-allowed" : "cursor-crosshair"}`}
          onMouseDown={iniciar}
          onMouseMove={mover}
          onMouseUp={finalizar}
          onMouseLeave={finalizar}
          onTouchStart={iniciar}
          onTouchMove={mover}
          onTouchEnd={finalizar}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-500">
        <span>{disabled ? "Marque o aceite abaixo para liberar a assinatura" : "Assine acima"}</span>
        {!disabled && (
          <button type="button" onClick={() => onChange("")} className="text-rose-600 font-medium">
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}

function ContratoIntegralDocumento({
  cliente,
  contrato,
  onChangeContrato,
  onSave,
  salvando,
  tituloBotao = "Salvar Contrato e Venda",
  somenteLeituraEAssinatura = false,
}) {
  const [copiadoLink, setCopiadoLink] = useState(false);

  const numSessoes = Number(contrato.numSessoes) || 0;
  const valorUnitario = Number(contrato.valorUnitario) || 0;
  const desconto = Number(contrato.desconto) || 0;
  const parcelas = Math.max(1, Number(contrato.parcelas) || 1);
  const subtotal = numSessoes * valorUnitario;
  const totalFinal = Math.max(0, subtotal - desconto);
  const valorParcela = totalFinal / parcelas;
  const podeAssinar = Boolean(contrato.aceiteTermos);
  const linkContrato = cliente?.id
    ? `${window.location.origin}${window.location.pathname}?modo=contrato&clienteId=${cliente.id}`
    : "";

  const enderecoCliente = [
    cliente?.endereco,
    cliente?.numero ? `nº ${cliente.numero}` : "",
    cliente?.bairro,
    cliente?.cidade,
    cliente?.cep,
  ]
    .filter(Boolean)
    .join(", ");

  const textoAssinado = [
    "CONTRATO ASSINADO — BEFREE DEPILAÇÃO A LASER LTDA",
    `Contratante: ${cliente?.nome || "-"} | CPF: ${cliente?.cpf || "-"}`,
    `Plano: ${contrato.plano || "-"} | Sessões: ${numSessoes}`,
    `Serviços: ${contrato.servicos || "-"}`,
    `Total: ${formatarBRL(totalFinal)} | Pagamento: ${contrato.formaPagamento} (${parcelas}x de ${formatarBRL(valorParcela)})`,
    `Validade: ${formatarDataBR(contrato.validadeAte)}`,
    `Assinado em: ${contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR")}`,
    linkContrato ? `Link do contrato: ${linkContrato}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="bg-white rounded-2xl border border-slate-300 p-5 sm:p-7 text-xs text-slate-800 space-y-5 shadow-sm print:border-0 print:shadow-none">
      <div className="text-center border-b pb-4 space-y-1">
        <h2 className="font-bold text-base uppercase tracking-wide">
          Contrato de Prestação de Serviços Estéticos
        </h2>
        <p className="font-semibold text-teal-800 text-sm">
          Depilação por Luz Intensa Pulsada (IPL) — Instrumento Integral (16 Cláusulas)
        </p>
      </div>

      <div className="space-y-2 leading-relaxed border rounded-xl p-4 bg-white">
        <p className="font-bold uppercase text-[11px] text-slate-900">Qualificação das Partes</p>
        <p>
          <strong>CONTRATADA:</strong> BEFREE DEPILAÇÃO A LASER LTDA, inscrita no CNPJ nº 69.239.904/0001-70, com sede na Av. Getúlio Vargas, nº 198, Centro, Mamanguape/PB, CEP 58280-000.
        </p>
        <p>
          <strong>CONTRATANTE:</strong> {cliente?.nome || "________________"} — <strong>CPF:</strong> {cliente?.cpf || "________________"} — <strong>Data Nasc.:</strong> {formatarDataBR(cliente?.dataNasc)}
          <br />
          <strong>Endereço:</strong> {enderecoCliente || "________________"} — <strong>Tel./WhatsApp:</strong> {cliente?.celular || "________________"} — <strong>E-mail:</strong> {cliente?.email || "________________"}
        </p>
      </div>

      <div className="bg-slate-50 border rounded-xl p-4 space-y-1">
        <p className="font-bold uppercase text-[11px] text-slate-900 mb-1">
          Quadro-Resumo da Contratação
        </p>
        <p>
          <strong>Plano contratado:</strong> {contrato.plano || "-"} | <strong>Data:</strong> {formatarDataBR(contrato.dataContrato)} | <strong>Validade até:</strong> {formatarDataBR(contrato.validadeAte)} | <strong>Nº NF:</strong> {contrato.numeroNF || "-"}
        </p>
        <p><strong>Serviços:</strong> {contrato.servicos || "-"}</p>
        <p>
          <strong>Nº de sessões:</strong> {numSessoes} | <strong>Valor unitário:</strong> {formatarBRL(valorUnitario)} | <strong>Subtotal:</strong> {formatarBRL(subtotal)} | <strong>Desconto:</strong> {formatarBRL(desconto)}
        </p>
        <p>
          <strong>Total:</strong> {formatarBRL(totalFinal)} | <strong>Forma de pagamento:</strong> {contrato.formaPagamento} ({parcelas}x de {formatarBRL(valorParcela)})
        </p>
      </div>

      <div className="space-y-3 border rounded-xl p-4 bg-slate-50/60 text-[11.5px] leading-relaxed print:border-0 print:p-0">
        {CLAUSULAS_CONTRATO.map(([titulo, texto]) => (
          <p key={titulo} className="break-inside-avoid">
            <strong>{titulo} –</strong> {texto}
          </p>
        ))}
      </div>

      <p className="text-[11.5px] text-slate-700">
        Local: Mamanguape — Data: {formatarDataBR(contrato.dataContrato)}
      </p>

      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer print:hidden">
        <input
          type="checkbox"
          checked={Boolean(contrato.aceiteTermos)}
          onChange={(e) => {
            const marcado = e.target.checked;
            onChangeContrato?.("leuContratoIntegra", marcado);
            onChangeContrato?.("aceiteTermos", marcado);
            onChangeContrato?.(
              "dataHoraAssinatura",
              marcado ? contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR") : ""
            );
          }}
          className="mt-0.5 accent-teal-600"
        />
        <span className="text-[11px] text-teal-950 font-medium">
          Declaro que recebi informações sobre o procedimento de luz intensa pulsada, seus riscos, limitações, cuidados necessários e expectativas de resultado. Declaro também que tive oportunidade de esclarecer minhas dúvidas e que as informações prestadas na anamnese são verdadeiras.
        </span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border rounded-xl p-3 bg-slate-50 space-y-2">
          <p className="font-semibold text-xs">Assinatura da Empresa (Fixa)</p>
          <img
            src={contrato.assinaturaEmpresa || ASSINATURA_EMPRESA_SVG}
            alt="Assinatura Befree"
            onError={handleAssinaturaFallback}
            className="w-full h-28 object-contain bg-white border rounded-lg"
          />
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-xs">
            Assinatura do Contratante ({cliente?.nome || "Cliente"})
          </p>
          <SignaturePad
            value={contrato.assinaturaContrato}
            disabled={!podeAssinar}
            onChange={(sig) => onChangeContrato?.("assinaturaContrato", sig)}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t print:hidden">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            {contrato.assinaturaContrato ? "PDF Final Assinado" : "PDF Contrato"}
          </button>

          {linkContrato && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(linkContrato);
                setCopiadoLink(true);
                setTimeout(() => setCopiadoLink(false), 2000);
              }}
              className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5"
            >
              <Copy className="w-4 h-4" /> {copiadoLink ? "Link Copiado!" : "Copiar Link Contrato"}
            </button>
          )}

          {linkContrato && cliente?.celular && (
            <button
              type="button"
              onClick={() =>
                abrirWhatsAppMesmaAba(
                  null,
                  formatarWhatsAppLink(
                    cliente.celular,
                    `Olá ${cliente.nome}! Segue o contrato completo da Befree Mamanguape para leitura na íntegra e assinatura:\n${linkContrato}`
                  )
                )
              }
              className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" /> 1. Enviar p/ Assinar (WhatsApp)
            </button>
          )}

          {contrato.assinaturaContrato && cliente?.celular && (
            <button
              type="button"
              onClick={() =>
                abrirWhatsAppMesmaAba(
                  null,
                  formatarWhatsAppLink(
                    cliente.celular,
                    `Olá ${cliente.nome}! Contrato assinado:\n\n${textoAssinado}`
                  )
                )
              }
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" /> 2. WhatsApp Assinado
            </button>
          )}

          {contrato.assinaturaContrato && cliente?.email && (
            <a
              href={formatarEmailLink(cliente.email, "Contrato Assinado — Befree Mamanguape", textoAssinado)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Mail className="w-4 h-4" /> 2. E-mail Assinado
            </a>
          )}
        </div>

        {onSave && (
          <button
            type="button"
            disabled={
              salvando ||
              (!somenteLeituraEAssinatura && !cliente?.id) ||
              (Boolean(contrato.assinaturaContrato) && !podeAssinar)
            }
            onClick={onSave}
            className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold disabled:opacity-50 flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> {salvando ? "Salvando..." : tituloBotao}
          </button>
        )}
      </div>
    </div>
  );
}

function PaginaPublicaContrato({ clienteId, onVoltarCRM, user }) {
  const [cliente, setCliente] = useState(null);
  const [contrato, setContrato] = useState(criarContratoVazio());
  const [salvando, setSalvando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  useEffect(() => {
    (async () => {
      if (!clienteId) return;
      const snap = await getDoc(doc(db, "clientes", clienteId));
      if (snap.exists()) {
        const data = { id: snap.id, ...snap.data() };
        setCliente(data);
        const ativo = obterPacoteAtivo(data);
        setContrato({
          ...criarContratoVazio(),
          ...(ativo?.contrato || data.contrato || {}),
          assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
        });
      }
    })();
  }, [clienteId]);

  if (!cliente) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Carregando contrato...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-4">
        {concluido && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 text-center text-xs font-bold text-emerald-900">
            Contrato assinado com sucesso!
          </div>
        )}
        <ContratoIntegralDocumento
          cliente={cliente}
          contrato={contrato}
          onChangeContrato={(k, v) => setContrato((p) => ({ ...p, [k]: v }))}
          salvando={salvando}
          tituloBotao="Assinar Contrato"
          somenteLeituraEAssinatura={true}
          onSave={async () => {
            if (!contrato.aceiteTermos || !contrato.assinaturaContrato) {
              return alert("Marque o aceite e assine.");
            }
            setSalvando(true);
            try {
              const atualizado = {
                ...contrato,
                assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
                leuContratoIntegra: true,
                dataHoraAssinatura: new Date().toLocaleString("pt-BR"),
              };
              const lista = obterPacotesCliente(cliente);
              const alvoId = cliente.pacoteAtivoId || lista[0]?.id || "pct-principal";
              const novaLista = lista.length
                ? lista.map((p) => (p.id === alvoId ? { ...p, contrato: atualizado } : p))
                : [{ id: alvoId, nome: atualizado.plano || "Pacote", contrato: atualizado, sessoesRealizadas: cliente.sessoesRealizadas || [] }];
              await updateDoc(doc(db, "clientes", clienteId), {
                contrato: atualizado,
                pacotesCliente: novaLista,
                pacoteAtivoId: alvoId,
                crmStatus: "Fechado",
                atualizadoEm: serverTimestamp(),
              });
              setContrato(atualizado);
              setConcluido(true);
            } finally {
              setSalvando(false);
            }
          }}
        />
        {user && (
          <button
            onClick={onVoltarCRM}
            className="fixed bottom-4 right-4 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 print:hidden"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
        )}
      </div>
    </div>
  );
}

function ViewContratoVenda({ clientes, pacotes }) {
  const [clienteId, setClienteId] = useState(clientes[0]?.id || "");
  const [buscaCli, setBuscaCli] = useState("");
  const [contrato, setContrato] = useState(criarContratoVazio());
  const [salvando, setSalvando] = useState(false);
  const [historicoVendas, setHistoricoVendas] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, "vendas_contratos"), orderBy("criadoEm", "desc")),
      (s) => setHistoricoVendas(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, []);

  const clientesFiltrados = useMemo(
    () =>
      [...clientes]
        .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"))
        .filter(
          (c) =>
            !buscaCli.trim() ||
            `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(buscaCli.toLowerCase())
        ),
    [clientes, buscaCli]
  );

  useEffect(() => {
    if (clientesFiltrados.length === 0) return;
    const aindaNaLista = clientesFiltrados.some((c) => c.id === clienteId);
    if (!aindaNaLista) {
      setClienteId(clientesFiltrados[0].id);
    }
  }, [clientesFiltrados, clienteId]);

  const clienteSelecionado = clientes.find((c) => c.id === clienteId) || null;

  const pacotesDoCliente = useMemo(
    () => (clienteSelecionado ? obterPacotesCliente(clienteSelecionado) : []),
    [clienteSelecionado]
  );
  const [pacoteSelecionadoId, setPacoteSelecionadoId] = useState("");

  useEffect(() => {
    if (!clienteSelecionado) return;
    const ativo = obterPacoteAtivo(clienteSelecionado);
    setPacoteSelecionadoId(ativo?.id || "novo");
    setContrato({
      ...criarContratoVazio(),
      ...(ativo?.contrato || clienteSelecionado.contrato || {}),
      assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
    });
  }, [clienteId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selecionarPacote = (idPacote) => {
    setPacoteSelecionadoId(idPacote);
    if (idPacote === "novo") {
      setContrato({
        ...criarContratoVazio(),
        dataContrato: toIsoLocal(new Date()),
        assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
      });
      return;
    }
    const alvo = pacotesDoCliente.find((p) => p.id === idPacote);
    if (alvo) {
      setContrato({
        ...criarContratoVazio(),
        ...(alvo.contrato || {}),
        assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
      });
    }
  };

  const atualizarContrato = (k, v) => setContrato((p) => ({ ...p, [k]: v }));

  const iniciarNovaVenda = () => {
    setPacoteSelecionadoId("novo");
    setContrato({
      ...criarContratoVazio(),
      dataContrato: toIsoLocal(new Date()),
      assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
    });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border p-4 sm:p-5 space-y-4 shadow-sm print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-teal-800">Contrato e Venda</h2>
          <button
            type="button"
            onClick={iniciarNovaVenda}
            className="px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-amber-600"
          >
            <RotateCcw className="w-4 h-4" /> Nova Venda (Limpar Campos)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Buscar cliente</label>
            <input
              placeholder="Nome, CPF ou celular..."
              value={buscaCli}
              onChange={(e) => setBuscaCli(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Cliente selecionado</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 bg-white"
            >
              {clientesFiltrados.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} {c.cpf ? `• ${c.cpf}` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {clienteSelecionado && (
          <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 border rounded-xl p-3">
            <span className="font-bold text-slate-700">Pacote ativo:</span>
            <select
              value={pacoteSelecionadoId}
              onChange={(e) => selecionarPacote(e.target.value)}
              className="border rounded-lg px-3 py-1.5 bg-white flex-1 min-w-[220px]"
            >
              {pacotesDoCliente.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome || p.contrato?.plano || "Pacote"} • {(p.sessoesRealizadas || []).length}/{p.contrato?.numSessoes || 0} • Val.: {formatarDataBR(p.contrato?.validadeAte)} {p.contrato?.numeroNF ? `• NF ${p.contrato.numeroNF}` : ""}
                </option>
              ))}
              <option value="novo">+ Novo Pacote para este cliente</option>
            </select>
          </div>
        )}

        {pacotes.length > 0 && (
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-slate-600">Preencher com pacote cadastrado</label>
            <select
              defaultValue=""
              onChange={(e) => {
                const p = pacotes.find((x) => x.id === e.target.value);
                if (p) {
                  setContrato((prev) => ({
                    ...prev,
                    plano: p.nome || "",
                    servicos: p.servicos || "",
                    numSessoes: Number(p.numSessoes) || 1,
                    valorUnitario: Number(p.valorUnitario) || 0,
                    desconto: Number(p.descontoPadrao) || 0,
                  }));
                }
              }}
              className="w-full border border-teal-300 bg-teal-50/60 rounded-lg px-3 py-2 text-xs"
            >
              <option value="">— Preencher com pacote —</option>
              {pacotes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({p.numSessoes} sessões • {formatarBRL(p.valorUnitario)})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Plano</label>
            <input
              placeholder="Ex.: Anual Pass 3"
              value={contrato.plano}
              onChange={(e) => atualizarContrato("plano", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Data do Contrato</label>
            <input
              type="date"
              value={contrato.dataContrato}
              onChange={(e) => atualizarContrato("dataContrato", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Validade até</label>
            <input
              type="date"
              value={contrato.validadeAte}
              onChange={(e) => atualizarContrato("validadeAte", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="sm:col-span-3 space-y-1">
            <label className="font-semibold text-slate-600">Serviços / Regiões</label>
            <input
              placeholder="Ex.: Axila, virilha e perianal"
              value={contrato.servicos}
              onChange={(e) => atualizarContrato("servicos", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Nº de Sessões</label>
            <input
              type="number"
              min="0"
              value={contrato.numSessoes}
              onChange={(e) => atualizarContrato("numSessoes", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Valor Unitário (R$)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={contrato.valorUnitario}
              onChange={(e) => atualizarContrato("valorUnitario", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Desconto (R$)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={contrato.desconto}
              onChange={(e) => atualizarContrato("desconto", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Forma de Pagamento</label>
            <select
              value={contrato.formaPagamento}
              onChange={(e) => atualizarContrato("formaPagamento", e.target.value)}
              className="w-full border rounded-lg px-3 py-2 bg-white"
            >
              {FORMAS_PAGAMENTO.map((fp) => (
                <option key={fp}>{fp}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Parcelas</label>
            <input
              type="number"
              min="1"
              value={contrato.parcelas}
              onChange={(e) => atualizarContrato("parcelas", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Nº Nota Fiscal</label>
            <input
              placeholder="Ex.: 00123"
              value={contrato.numeroNF || ""}
              onChange={(e) => atualizarContrato("numeroNF", e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>
      </div>

      <ContratoIntegralDocumento
        cliente={clienteSelecionado}
        contrato={contrato}
        onChangeContrato={atualizarContrato}
        salvando={salvando}
        tituloBotao="Gerar e Salvar Venda / Contrato"
        onSave={async () => {
          if (!clienteSelecionado) return;
          if (contrato.assinaturaContrato && !contrato.aceiteTermos) {
            return alert("Confirme a leitura na íntegra.");
          }
          setSalvando(true);
          try {
            const idFinal =
              pacoteSelecionadoId && pacoteSelecionadoId !== "novo"
                ? pacoteSelecionadoId
                : `pct-${Date.now()}`;
            const payloadContrato = { ...contrato, assinaturaEmpresa: ASSINATURA_EMPRESA_SVG };
            const listaAtual = obterPacotesCliente(clienteSelecionado);
            const existe = listaAtual.some((p) => p.id === idFinal);
            const novaLista = existe
              ? listaAtual.map((p) =>
                  p.id === idFinal
                    ? { ...p, nome: payloadContrato.plano || p.nome, contrato: payloadContrato }
                    : p
                )
              : [
                  {
                    id: idFinal,
                    nome: payloadContrato.plano || "Novo Pacote",
                    contrato: payloadContrato,
                    sessoesRealizadas: [],
                    criadoEm: payloadContrato.dataContrato || toIsoLocal(new Date()),
                  },
                  ...listaAtual,
                ];
            const pacoteAtivoFinal = novaLista.find((p) => p.id === idFinal);
            const totalVenda = Math.max(
              0,
              (Number(contrato.numSessoes) || 0) * (Number(contrato.valorUnitario) || 0) -
                (Number(contrato.desconto) || 0)
            );
            await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
              pacotesCliente: novaLista,
              pacoteAtivoId: idFinal,
              contrato: pacoteAtivoFinal.contrato,
              sessoesRealizadas: pacoteAtivoFinal.sessoesRealizadas || [],
              crmStatus: contrato.assinaturaContrato
                ? "Fechado"
                : clienteSelecionado.crmStatus || "Orçamento Enviado",
              atualizadoEm: serverTimestamp(),
            });
            await addDoc(collection(db, "vendas_contratos"), {
              clienteId: clienteSelecionado.id,
              pacoteId: idFinal,
              clienteNome: clienteSelecionado.nome,
              cpf: clienteSelecionado.cpf || "",
              totalVenda,
              contrato: payloadContrato,
              criadoEm: serverTimestamp(),
            });
            setPacoteSelecionadoId(idFinal);
            alert("Venda e contrato salvos no pacote ativo!");
          } finally {
            setSalvando(false);
          }
        }}
      />

      {historicoVendas.length > 0 && (
        <div className="bg-white rounded-2xl border p-4 space-y-2 text-xs print:hidden">
          <h3 className="font-bold text-slate-800">Vendas / Contratos Registrados</h3>
          <div className="divide-y">
            {historicoVendas.slice(0, 10).map((v) => (
              <div key={v.id} className="py-2 flex flex-wrap justify-between gap-2">
                <span>
                  <strong>{v.clienteNome}</strong> • {v.contrato?.plano || "Pacote"} • {formatarDataBR(v.contrato?.dataContrato)}
                </span>
                <span className="font-bold text-teal-800">{formatarBRL(v.totalVenda)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ViewAcrescentarPacote({ clientes, userEmail }) {
  const hoje = toIsoLocal(new Date());
  const [buscaCli, setBuscaCli] = useState("");
  const [clienteId, setClienteId] = useState(clientes[0]?.id || "");
  const [area, setArea] = useState("");
  const [sessoesAdicionais, setSessoesAdicionais] = useState(1);
  const [dataLancamento, setDataLancamento] = useState(hoje);
  const [observacao, setObservacao] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [acrescimos, setAcrescimos] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, "acrescimos_pacotes"), orderBy("criadoEm", "desc")),
      (s) => setAcrescimos(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, []);

  const clientesFiltrados = useMemo(
    () =>
      [...clientes]
        .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"))
        .filter(
          (c) =>
            !buscaCli.trim() ||
            normalizarTexto(`${c.nome || ""} ${c.cpf || ""} ${c.celular || ""}`).includes(
              normalizarTexto(buscaCli)
            )
        ),
    [clientes, buscaCli]
  );

  useEffect(() => {
    if (!clientesFiltrados.length) return;
    if (!clientesFiltrados.some((c) => c.id === clienteId)) {
      setClienteId(clientesFiltrados[0].id);
    }
  }, [clientesFiltrados, clienteId]);

  const clienteSelecionado = clientes.find((c) => c.id === clienteId) || null;

  const handleAcrescentar = async (e) => {
    e.preventDefault();
    if (!clienteSelecionado) return alert("Selecione uma cliente.");
    const qtd = Math.max(1, Number(sessoesAdicionais) || 0);
    const areaLimpa = area.trim() || "Área";

    setSalvando(true);
    try {
      const listaAtual = obterPacotesCliente(clienteSelecionado);
      const alvoId = clienteSelecionado.pacoteAtivoId || listaAtual[0]?.id || `pct-${Date.now()}`;
      const existente = listaAtual.find((p) => p.id === alvoId);

      const contratoBase = existente?.contrato || clienteSelecionado.contrato || criarContratoVazio();
      const servicosAtual = (contratoBase.servicos || "").trim();
      const servicosAtualizados = servicosAtual
        ? normalizarTexto(servicosAtual).includes(normalizarTexto(areaLimpa))
          ? servicosAtual
          : `${servicosAtual}, ${areaLimpa}`
        : areaLimpa;

      const contratoAtualizado = {
        ...contratoBase,
        plano: contratoBase.plano || `Pacote ${areaLimpa}`,
        servicos: servicosAtualizados,
        numSessoes: (Number(contratoBase.numSessoes) || 0) + qtd,
        assinaturaEmpresa: contratoBase.assinaturaEmpresa || ASSINATURA_EMPRESA_SVG,
      };

      const novaLista = existente
        ? listaAtual.map((p) =>
            p.id === alvoId
              ? {
                  ...p,
                  nome: p.nome || contratoAtualizado.plano,
                  contrato: contratoAtualizado,
                }
              : p
          )
        : [
            {
              id: alvoId,
              nome: contratoAtualizado.plano,
              contrato: contratoAtualizado,
              sessoesRealizadas: clienteSelecionado.sessoesRealizadas || [],
              criadoEm: dataLancamento || hoje,
            },
            ...listaAtual,
          ];

      await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
        pacotesCliente: novaLista,
        pacoteAtivoId: alvoId,
        contrato: contratoAtualizado,
        atualizadoEm: serverTimestamp(),
      });

      const mesRef = (dataLancamento || hoje).slice(0, 7);
      await addDoc(collection(db, "acrescimos_pacotes"), {
        clienteId: clienteSelecionado.id,
        clienteNome: clienteSelecionado.nome || "",
        area: areaLimpa,
        sessoesAdicionadas: qtd,
        data: dataLancamento || hoje,
        mes: mesRef,
        observacao: observacao.trim(),
        semValor: true,
        responsavel: userEmail || "Sistema",
        criadoEm: serverTimestamp(),
      });

      setArea("");
      setSessoesAdicionais(1);
      setObservacao("");
      alert(`Adicionadas ${qtd} sessão(ões) em ${areaLimpa} para ${clienteSelecionado.nome} (sem valor).`);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAcrescentar}
        className="bg-white rounded-2xl border p-4 sm:p-5 space-y-4 shadow-sm text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-teal-800 flex items-center gap-1.5">
              <PackagePlus className="w-5 h-5" /> Acrescentar Pacote / Sessões (Sem Valor)
            </h2>
            <p className="text-[11px] text-slate-500">
              Adiciona sessões por área na ficha da cliente sem gerar cobrança, venda ou movimento no Caixa.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 font-bold text-[11px]">
            Sem Valor Gerado
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Buscar cliente</label>
            <input
              value={buscaCli}
              onChange={(e) => setBuscaCli(e.target.value)}
              placeholder="Nome, CPF ou celular..."
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Cliente *</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 bg-white"
            >
              {clientesFiltrados.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} {c.cpf ? `• ${c.cpf}` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 space-y-1">
            <label className="font-semibold text-slate-600">Área / Região *</label>
            <input
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Ex.: Axilas, Virilha, Buço"
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Quantas sessões *</label>
            <input
              type="number"
              min="1"
              required
              value={sessoesAdicionais}
              onChange={(e) => setSessoesAdicionais(Math.max(1, Number(e.target.value) || 1))}
              className="w-full border rounded-lg px-3 py-2 font-bold text-teal-900"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600">Data</label>
            <input
              type="date"
              value={dataLancamento}
              onChange={(e) => setDataLancamento(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Observação (opcional)</label>
          <input
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Ex.: Bonificação, cortesia ou reposição"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={salvando || !clienteSelecionado}
            className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold disabled:opacity-50 flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> {salvando ? "Adicionando..." : "Acrescentar Sessões"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border p-4 space-y-2 text-xs">
        <h3 className="font-bold text-slate-800">Últimos Acréscimos Sem Valor</h3>
        {acrescimos.length === 0 ? (
          <p className="text-slate-500">Nenhum acréscimo registrado ainda.</p>
        ) : (
          <div className="divide-y">
            {acrescimos.slice(0, 15).map((item) => (
              <div key={item.id} className="py-2 flex flex-wrap justify-between gap-2">
                <span>
                  <strong>{item.clienteNome}</strong> • Área: <strong>{item.area}</strong> •{" "}
                  <span className="text-purple-800 font-bold">+{item.sessoesAdicionadas} sessão(ões)</span>
                </span>
                <span className="text-slate-500">{formatarDataBR(item.data)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ViewMaquinas({ registrosMaquinas = [] }) {
  const [mesMaq, setMesMaq] = useState(new Date().toISOString().slice(0, 7));
  const [s1, setS1] = useState("");
  const [s2, setS2] = useState("");
  const [feedback, setFeedback] = useState("");
  const listaMaquinas = Array.isArray(registrosMaquinas) ? registrosMaquinas : [];

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-4 py-2.5 text-xs font-semibold">
          {feedback}
        </div>
      )}
      <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
        <h2 className="text-base font-bold text-teal-800 flex items-center gap-1.5">
          <Cpu className="w-5 h-5" /> Controle de Máquinas (Pulsos Mensais)
        </h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await addDoc(collection(db, "maquinas"), {
              mes: mesMaq,
              pulsosSala1: Number(s1) || 0,
              pulsosSala2: Number(s2) || 0,
              criadoEm: serverTimestamp(),
            });
            setS1("");
            setS2("");
            setFeedback("Leitura registrada.");
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2"
        >
          <input
            type="month"
            value={mesMaq}
            onChange={(e) => setMesMaq(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            required
            placeholder="Pulsos Máquina Sala 1"
            value={s1}
            onChange={(e) => setS1(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            required
            placeholder="Pulsos Máquina Sala 2"
            value={s2}
            onChange={(e) => setS2(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <button type="submit" className="rounded-xl bg-teal-600 text-white font-bold">
            Registrar Fim do Mês
          </button>
        </form>
        <div className="divide-y">
          {listaMaquinas.map((r) => (
            <div key={r.id} className="py-2 flex justify-between">
              <span>
                <strong>{r.mes}</strong> • Sala 1: {Number(r.pulsosSala1 || 0).toLocaleString("pt-BR")} | Sala 2:{" "}
                {Number(r.pulsosSala2 || 0).toLocaleString("pt-BR")}
              </span>
              <button
                type="button"
                onClick={() => deleteDoc(doc(db, "maquinas", r.id))}
                className="text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ViewAdmin({ clientes = [], pacotes = [], atendentes = [], userEmail = "" }) {
  const hoje = toIsoLocal(new Date());
  const [sub, setSub] = useState("atendentes");
  const [nomeAt, setNomeAt] = useState("");
  const [nomePac, setNomePac] = useState("");
  const [sessPac, setSessPac] = useState(12);
  const [valPac, setValPac] = useState(0);
  const [limpando, setLimpando] = useState(false);
  const [apagandoDup, setApagandoDup] = useState(false);
  const [auditoriaDup, setAuditoriaDup] = useState(null);
  const [feedback, setFeedback] = useState("");
  const inputCsvRef = useRef(null);
  const inputPacRef = useRef(null);
  const inputPagSeguroRef = useRef(null);

  // PagSeguro (dentro da aba Admin)
  const [pagResumo, setPagResumo] = useState({ saldo: "", vendasAReceber: "" });
  const [salvandoResumoPag, setSalvandoResumoPag] = useState(false);
  const [lancamentosPag, setLancamentosPag] = useState([]);
  const [pagData, setPagData] = useState(hoje);
  const [pagTipo, setPagTipo] = useState("Saldo Inicial");
  const [pagDescricao, setPagDescricao] = useState("");
  const [pagBruto, setPagBruto] = useState("");
  const [pagTaxa, setPagTaxa] = useState("0");
  const [pagLiquido, setPagLiquido] = useState("");
  const [filtroPag, setFiltroPag] = useState("");

  const listaClientes = Array.isArray(clientes) ? clientes : [];
  const listaPacotes = Array.isArray(pacotes) ? pacotes : [];
  const listaAtendentes = Array.isArray(atendentes) ? atendentes : [];

  useEffect(() => {
    const unsubResumo = onSnapshot(doc(db, "pagseguro_resumo", "mamanguape"), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setPagResumo({
          saldo: d.saldo !== undefined && d.saldo !== null ? String(d.saldo) : "",
          vendasAReceber:
            d.vendasAReceber !== undefined && d.vendasAReceber !== null
              ? String(d.vendasAReceber)
              : "",
        });
      }
    });
    const unsubLanc = onSnapshot(
      query(collection(db, "pagseguro_lancamentos"), orderBy("criadoEm", "desc")),
      (s) => setLancamentosPag(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => {
      unsubResumo();
      unsubLanc();
    };
  }, []);

  const parseNumeroBR = (val) => {
    if (typeof val === "number") return Number.isFinite(val) ? val : 0;
    const limpo = String(val || "")
      .replace(/R\$/gi, "")
      .replace(/\s+/g, "")
      .trim();
    if (!limpo) return 0;
    if (limpo.includes(",") && limpo.includes(".")) {
      return Number(limpo.replace(/\./g, "").replace(",", ".")) || 0;
    }
    return Number(limpo.replace(",", ".")) || 0;
  };

  const totaisPagSeguro = useMemo(() => {
    let saldoInicial = 0;
    let brutoTotal = 0;
    let taxaTotal = 0;
    let liquidoTotal = 0;
    let saidasTotal = 0;

    for (const item of lancamentosPag) {
      if (item.anulado) continue;
      const tipo = item.tipo || "Venda";
      const bruto = Number(item.valorBruto) || 0;
      const taxa = Number(item.taxa) || 0;
      const liquido =
        item.valorLiquido !== undefined && item.valorLiquido !== null
          ? Number(item.valorLiquido) || 0
          : bruto - taxa;

      if (tipo === "Saldo Inicial") {
        saldoInicial += liquido || bruto;
      } else if (tipo === "Saída") {
        saidasTotal += Math.abs(liquido || bruto);
      } else {
        brutoTotal += bruto;
        taxaTotal += taxa;
        liquidoTotal += liquido;
      }
    }

    const saldoCalculado = saldoInicial + liquidoTotal - saidasTotal;
    return {
      saldoInicial,
      brutoTotal,
      taxaTotal,
      liquidoTotal,
      saidasTotal,
      saldoCalculado,
    };
  }, [lancamentosPag]);

  const lancamentosPagFiltrados = useMemo(() => {
    const termo = normalizarTexto(filtroPag);
    return lancamentosPag.filter((item) => {
      if (!termo) return true;
      return normalizarTexto(
        `${item.data || ""} ${item.tipo || ""} ${item.descricao || ""}`
      ).includes(termo);
    });
  }, [lancamentosPag, filtroPag]);

  const salvarResumoPagSeguro = async (e) => {
    e.preventDefault();
    setSalvandoResumoPag(true);
    try {
      await setDoc(
        doc(db, "pagseguro_resumo", "mamanguape"),
        {
          saldo: parseNumeroBR(pagResumo.saldo),
          vendasAReceber: parseNumeroBR(pagResumo.vendasAReceber),
          atualizadoPor: userEmail || EMAIL_ADMIN,
          atualizadoEm: serverTimestamp(),
        },
        { merge: true }
      );
      setFeedback("Resumo do PagSeguro (Saldo e Vendas a Receber) salvo.");
    } finally {
      setSalvandoResumoPag(false);
    }
  };

  const lancarPagSeguro = async (e) => {
    e.preventDefault();
    const brutoNum = parseNumeroBR(pagBruto);
    const taxaNum = pagTipo === "Venda" ? parseNumeroBR(pagTaxa) : 0;
    const liquidoNum =
      pagTipo === "Saída"
        ? -Math.abs(parseNumeroBR(pagLiquido || pagBruto))
        : pagLiquido !== ""
        ? parseNumeroBR(pagLiquido)
        : brutoNum - taxaNum;

    await addDoc(collection(db, "pagseguro_lancamentos"), {
      data: pagData || hoje,
      tipo: pagTipo,
      descricao: pagDescricao.trim() || pagTipo,
      valorBruto: pagTipo === "Saída" ? -Math.abs(brutoNum) : brutoNum,
      taxa: taxaNum,
      valorLiquido: liquidoNum,
      anulado: false,
      criadoPor: userEmail || EMAIL_ADMIN,
      criadoEm: serverTimestamp(),
    });
    setPagDescricao("");
    setPagBruto("");
    setPagTaxa("0");
    setPagLiquido("");
    setFeedback(`Lançamento (${pagTipo}) registrado no PagSeguro.`);
  };

  const importarCSVpagSeguro = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const texto = await file.text();
      const linhas = texto.split(/\r?\n/).filter((l) => l.trim());
      if (linhas.length < 2) {
        setFeedback("CSV do PagSeguro vazio ou sem linhas de dados.");
        e.target.value = "";
        return;
      }

      const sep = linhas[0].includes(";") ? ";" : ",";
      const splitLinha = (linha) =>
        linha
          .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
          .map((v) => v.replace(/^"|"$/g, "").trim());

      const cabecalho = splitLinha(linhas[0]).map((h) => normalizarTexto(h));
      const idxData = cabecalho.findIndex((c) => c.includes("data da transacao") || c.includes("data"));
      const idxForma = cabecalho.findIndex((c) => c.includes("forma de pagamento") || c.includes("tipo"));
      const idxBruto = cabecalho.findIndex((c) => c.includes("valor bruto") || c.includes("bruto"));
      const idxTaxa = cabecalho.findIndex((c) => c.includes("valor taxa") || c.includes("taxa"));
      const idxLiquido = cabecalho.findIndex((c) => c.includes("valor liquido") || c.includes("liquido"));
      const idxStatus = cabecalho.findIndex((c) => c.includes("status"));
      const idxComprador = cabecalho.findIndex((c) => c.includes("nome comprador") || c.includes("nome cliente"));

      let importados = 0;
      for (let i = 1; i < linhas.length; i++) {
        const cols = splitLinha(linhas[i]);
        if (!cols.length || cols.every((c) => !c)) continue;

        const statusRaw = idxStatus >= 0 ? cols[idxStatus] : "";
        if (normalizarTexto(statusRaw).includes("cancelad")) continue;

        const dataRaw = (cols[idxData >= 0 ? idxData : 5] || "").split(" ")[0];
        const dataIso = normalizarDataIso(dataRaw) || hoje;
        const formaRaw = cols[idxForma >= 0 ? idxForma : 9] || "Venda";
        const compradorRaw = idxComprador >= 0 ? cols[idxComprador] : "";
        const bruto = parseNumeroBR(cols[idxBruto >= 0 ? idxBruto : 11]);
        const taxa = Math.abs(parseNumeroBR(cols[idxTaxa >= 0 ? idxTaxa : 12]));
        const liquido =
          idxLiquido >= 0 && cols[idxLiquido] !== ""
            ? parseNumeroBR(cols[idxLiquido])
            : bruto - taxa;

        const ehSaida =
          normalizarTexto(formaRaw).includes("saque") ||
          normalizarTexto(formaRaw).includes("transfer") ||
          normalizarTexto(formaRaw).includes("saida") ||
          liquido < 0;

        await addDoc(collection(db, "pagseguro_lancamentos"), {
          data: dataIso,
          tipo: ehSaida ? "Saída" : "Venda",
          descricao: compradorRaw ? `${formaRaw} - ${compradorRaw}` : formaRaw,
          valorBruto: bruto,
          taxa,
          valorLiquido: liquido,
          origem: "CSV",
          anulado: false,
          criadoPor: userEmail || EMAIL_ADMIN,
          criadoEm: serverTimestamp(),
        });
        importados++;
      }

      setFeedback(`Relatório PagSeguro importado: ${importados} transação(ões).`);
    } catch (err) {
      setFeedback(`Erro ao importar CSV PagSeguro: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  };

  const calcularSessoesAbertas = (c) => {
    const compradas = Number(c?.contrato?.numSessoes) || 0;
    const realizadas = Array.isArray(c?.sessoesRealizadas) ? c.sessoesRealizadas.length : 0;
    return Math.max(0, compradas - realizadas);
  };

  const auditarDuplicados = () => {
    const porCpf = new Map();
    for (const c of listaClientes) {
      const cpf = soDigitos(c?.cpf);
      if (!cpf) continue;
      if (!porCpf.has(cpf)) porCpf.set(cpf, []);
      porCpf.get(cpf).push({
        id: c.id,
        nome: c.nome || "Sem nome",
        cpf,
        abertas: calcularSessoesAbertas(c),
        compradas: Number(c?.contrato?.numSessoes) || 0,
        realizadas: Array.isArray(c?.sessoesRealizadas) ? c.sessoesRealizadas.length : 0,
      });
    }

    const gruposRepetidos = [];
    const candidatosApagar = [];
    const semAbertasRevisar = [];

    for (const [cpf, itens] of porCpf.entries()) {
      if (itens.length <= 1) continue;
      const comAbertas = itens.filter((i) => i.abertas > 0);
      if (comAbertas.length > 0) {
        const remover = itens.filter((i) => i.abertas === 0);
        candidatosApagar.push(...remover);
        gruposRepetidos.push({ cpf, itens, status: "ok", removerCount: remover.length });
      } else {
        semAbertasRevisar.push({ cpf, itens });
        gruposRepetidos.push({ cpf, itens, status: "revisar", removerCount: 0 });
      }
    }

    setAuditoriaDup({ gruposRepetidos, candidatosApagar, semAbertasRevisar });
    setFeedback(
      `Auditoria: ${gruposRepetidos.length} CPF(s) repetido(s) • ${candidatosApagar.length} duplicata(s) sem sessões em aberto • ${semAbertasRevisar.length} p/ revisão manual.`
    );
  };

  const apagarDuplicadosSemSessoes = async () => {
    const relatorio = auditoriaDup;
    if (!relatorio || !relatorio.candidatosApagar.length) {
      setFeedback("Execute 'Auditar Duplicados' primeiro ou não há duplicatas elegíveis.");
      return;
    }
    if (
      !window.confirm(
        `Apagar ${relatorio.candidatosApagar.length} ficha(s) duplicada(s) sem sessões em aberto? As fichas com sessões em aberto serão mantidas.`
      )
    ) {
      return;
    }
    setApagandoDup(true);
    setFeedback("");
    try {
      let removidos = 0;
      for (const item of relatorio.candidatosApagar) {
        await deleteDoc(doc(db, "clientes", item.id));
        removidos++;
      }
      setAuditoriaDup(null);
      setFeedback(`Concluído: ${removidos} duplicata(s) removida(s).`);
    } catch (err) {
      setFeedback(`Erro ao apagar duplicados: ${err.message}`);
    } finally {
      setApagandoDup(false);
    }
  };

  const mesclarDuplicadosPorCpf = async () => {
    if (!auditoriaDup || !auditoriaDup.gruposRepetidos.length) {
      setFeedback("Execute 'Auditar Duplicados' primeiro.");
      return;
    }
    if (
      !window.confirm(
        `Agrupar os pacotes de ${auditoriaDup.gruposRepetidos.length} CPF(s) repetido(s) num único nome cada?`
      )
    ) {
      return;
    }
    setApagandoDup(true);
    setFeedback("");
    try {
      let gruposMesclados = 0;
      for (const g of auditoriaDup.gruposRepetidos) {
        const docs = g.itens
          .map((it) => listaClientes.find((c) => c.id === it.id))
          .filter(Boolean);
        if (docs.length <= 1) continue;

        const ordenado = [...docs].sort(
          (a, b) => calcularSessoesAbertas(b) - calcularSessoesAbertas(a)
        );
        const principal = ordenado[0];
        const outros = ordenado.slice(1);

        const pacotesUnificados = [
          ...obterPacotesCliente(principal),
          ...outros.flatMap((o) =>
            obterPacotesCliente(o).map((p, idx) => ({
              ...p,
              id: `pct-${o.id}-${idx}`,
            }))
          ),
        ];

        await updateDoc(doc(db, "clientes", principal.id), {
          pacotesCliente: pacotesUnificados,
          pacoteAtivoId: pacotesUnificados[0]?.id || "",
          contrato: pacotesUnificados[0]?.contrato || principal.contrato || criarContratoVazio(),
          sessoesRealizadas: pacotesUnificados[0]?.sessoesRealizadas || principal.sessoesRealizadas || [],
          atualizadoEm: serverTimestamp(),
        });

        for (const o of outros) {
          await deleteDoc(doc(db, "clientes", o.id));
        }
        gruposMesclados++;
      }
      setAuditoriaDup(null);
      setFeedback(
        `Concluído: ${gruposMesclados} CPF(s) consolidado(s) com todos os pacotes preservados.`
      );
    } catch (err) {
      setFeedback(`Erro ao mesclar: ${err.message}`);
    } finally {
      setApagandoDup(false);
    }
  };

  const limparZeroDoze = async () => {
    const alvos = listaClientes.filter((c) => {
      const ct = c?.contrato || {};
      return (
        !(ct.plano || "").trim() &&
        !ct.assinaturaContrato &&
        !(Number(ct.valorUnitario) > 0) &&
        Number(ct.numSessoes) === 12 &&
        !(Array.isArray(c?.sessoesRealizadas) && c.sessoesRealizadas.length > 0)
      );
    });
    if (!alvos.length) return setFeedback("Nenhum pacote 0/12 encontrado.");
    if (!window.confirm(`Zerar ${alvos.length} ficha(s) sem plano?`)) return;
    setLimpando(true);
    setFeedback("");
    try {
      for (const c of alvos) {
        await updateDoc(doc(db, "clientes", c.id), {
          "contrato.numSessoes": 0,
          atualizadoEm: serverTimestamp(),
        });
      }
      setFeedback(`Concluído: ${alvos.length} ficha(s) zeradas.`);
    } finally {
      setLimpando(false);
    }
  };

  const importarCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const linhas = (await file.text()).split(/\r?\n/).filter((l) => l.trim());
    const sep = linhas[0]?.includes(";") ? ";" : ",";
    const cpfs = new Set(listaClientes.map((c) => soDigitos(c?.cpf)).filter(Boolean));
    let add = 0;
    for (let i = 1; i < linhas.length; i++) {
      const cols = linhas[i]
        .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
        .map((v) => v.replace(/^"|"$/g, "").trim());
      const [nome, cpf, email, celular, cidade] = cols;
      const cpfDig = soDigitos(cpf);
      if (!nome || (cpfDig && cpfs.has(cpfDig))) continue;
      await addDoc(collection(db, "clientes"), {
        ...criarFormularioVazio(),
        nome,
        cpf: cpf || "",
        email: email || "",
        celular: celular || "",
        cidade: cidade || "Mamanguape",
        criadoEm: serverTimestamp(),
      });
      if (cpfDig) cpfs.add(cpfDig);
      add++;
    }
    setFeedback(`Importados: ${add} cliente(s).`);
    e.target.value = "";
  };

  const importarPacotes = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const linhas = (await file.text()).split(/\r?\n/).filter((l) => l.trim());
    const sep = linhas[0]?.includes(";") ? ";" : ",";
    const porCpf = Object.fromEntries(
      listaClientes.filter((c) => soDigitos(c?.cpf)).map((c) => [soDigitos(c.cpf), c])
    );
    let upd = 0;
    for (let i = 1; i < linhas.length; i++) {
      const cols = linhas[i]
        .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
        .map((v) => v.replace(/^"|"$/g, "").trim());
      const [nome, cpf, produto, realStr, totalStr, , , validadeIso] = cols;
      const alvo = porCpf[soDigitos(cpf)];
      if (!nome || !alvo) continue;
      const sessoes = Array.from({ length: Math.max(0, Number(realStr) || 0) }, (_, idx) => ({
        id: `imp-${i}-${idx}`,
        data: "",
        profissional: "Saldo Inicial",
        regiao: produto || "Pacote",
        pulsos: 0,
      }));
      const contratoImportado = {
        ...criarContratoVazio(),
        plano: produto || "Pacote",
        servicos: produto || "",
        numSessoes: Math.max(0, Number(totalStr) || 0),
        validadeAte: validadeIso || "",
        clienteNovo: false,
      };
      const pacotesAtualizados = [
        {
          id: `pct-imp-${i}`,
          nome: contratoImportado.plano,
          contrato: contratoImportado,
          sessoesRealizadas: sessoes,
          criadoEm: toIsoLocal(new Date()),
        },
        ...obterPacotesCliente(alvo),
      ];
      await updateDoc(doc(db, "clientes", alvo.id), {
        contrato: contratoImportado,
        sessoesRealizadas: sessoes,
        pacotesCliente: pacotesAtualizados,
        pacoteAtivoId: pacotesAtualizados[0].id,
        atualizadoEm: serverTimestamp(),
      });
      upd++;
    }
    setFeedback(`Pacotes atualizados: ${upd}.`);
    e.target.value = "";
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            ["atendentes", "Atendentes"],
            ["importar_csv", "Importar CSV"],
            ["importar_pacotes", "Importar Pacotes"],
            ["pacotes", "Pacotes"],
            ["pagseguro", "PagSeguro"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFeedback("");
                setSub(id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                sub === id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={auditarDuplicados}
            className="px-3 py-2 rounded-xl border border-sky-300 bg-sky-50 text-sky-900 text-xs font-semibold"
          >
            Auditar Duplicados
          </button>
          {auditoriaDup && auditoriaDup.gruposRepetidos.length > 0 && (
            <button
              type="button"
              onClick={mesclarDuplicadosPorCpf}
              disabled={apagandoDup}
              className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
            >
              {apagandoDup
                ? "Mesclando..."
                : `Agrupar Pacotes (${auditoriaDup.gruposRepetidos.length} CPFs)`}
            </button>
          )}
          {auditoriaDup && auditoriaDup.candidatosApagar.length > 0 && (
            <button
              type="button"
              onClick={apagarDuplicadosSemSessoes}
              disabled={apagandoDup}
              className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              {apagandoDup
                ? "Apagando..."
                : `Apagar Duplicados s/ Sessões (${auditoriaDup.candidatosApagar.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={limparZeroDoze}
            disabled={limpando}
            className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> {limpando ? "Limpando..." : "Limpar 0/12"}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-4 py-2.5 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {auditoriaDup && (
        <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
          <h3 className="font-bold text-slate-800">Resultado da Auditoria de CPF Duplicado</h3>
          {auditoriaDup.gruposRepetidos.length === 0 ? (
            <p className="text-slate-500">Nenhum CPF repetido encontrado.</p>
          ) : (
            <div className="space-y-2">
              {auditoriaDup.gruposRepetidos.map((g) => (
                <div key={g.cpf} className="border rounded-xl p-3 space-y-1.5 bg-slate-50">
                  <div className="flex justify-between font-bold">
                    <span>CPF: {g.cpf}</span>
                    <span className={g.status === "ok" ? "text-teal-700" : "text-amber-700"}>
                      {g.status === "ok"
                        ? `Manter abertas • Apagar ${g.removerCount}`
                        : "Revisar manual (0 sessões em aberto)"}
                    </span>
                  </div>
                  {g.itens.map((it) => (
                    <div key={it.id} className="flex justify-between text-[11px] text-slate-700">
                      <span>
                        {it.nome} <span className="text-slate-400">({it.id})</span>
                      </span>
                      <span>
                        {it.realizadas}/{it.compradas} • <strong>{it.abertas} em aberto</strong>
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {sub === "atendentes" && (
        <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!nomeAt.trim()) return;
              await addDoc(collection(db, "atendentes"), {
                nome: nomeAt.trim().toUpperCase(),
                funcao: "Técnica",
                ativo: true,
                criadoEm: serverTimestamp(),
              });
              setNomeAt("");
              setFeedback("Atendente adicionada.");
            }}
            className="flex gap-2"
          >
            <input
              value={nomeAt}
              onChange={(e) => setNomeAt(e.target.value)}
              placeholder="Nome da atendente"
              className="flex-1 border rounded-lg px-3 py-2"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold">
              Adicionar
            </button>
          </form>
          <div className="divide-y">
            {listaAtendentes.map((a) => (
              <div key={a.id} className="py-2 flex justify-between">
                <span>{a.nome}</span>
                <button
                  type="button"
                  onClick={() => deleteDoc(doc(db, "atendentes", a.id))}
                  className="text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === "importar_csv" && (
        <div className="bg-white rounded-2xl border p-5 text-xs">
          <input ref={inputCsvRef} type="file" accept=".csv" className="hidden" onChange={importarCSV} />
          <button
            type="button"
            onClick={() => inputCsvRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
          >
            Selecionar CSV de Clientes
          </button>
        </div>
      )}

      {sub === "importar_pacotes" && (
        <div className="bg-white rounded-2xl border p-5 text-xs">
          <input ref={inputPacRef} type="file" accept=".csv" className="hidden" onChange={importarPacotes} />
          <button
            type="button"
            onClick={() => inputPacRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
          >
            Selecionar CSV de Pacotes
          </button>
        </div>
      )}

      {sub === "pacotes" && (
        <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!nomePac.trim()) return;
              await addDoc(collection(db, "pacotes"), {
                nome: nomePac.trim(),
                numSessoes: Number(sessPac) || 0,
                valorUnitario: Number(valPac) || 0,
                criadoEm: serverTimestamp(),
              });
              setNomePac("");
              setFeedback("Pacote salvo.");
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2"
          >
            <input
              value={nomePac}
              onChange={(e) => setNomePac(e.target.value)}
              placeholder="Nome do pacote"
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="number"
              value={sessPac}
              onChange={(e) => setSessPac(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="number"
              step="0.01"
              value={valPac}
              onChange={(e) => setValPac(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />
            <button type="submit" className="rounded-xl bg-teal-600 text-white font-bold">
              Salvar Pacote
            </button>
          </form>
          <div className="divide-y">
            {listaPacotes.map((p) => (
              <div key={p.id} className="py-2 flex justify-between">
                <span>
                  <strong>{p.nome}</strong> • {p.numSessoes} sessões • {formatarBRL(p.valorUnitario)}
                </span>
                <button
                  type="button"
                  onClick={() => deleteDoc(doc(db, "pacotes", p.id))}
                  className="text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === "pagseguro" && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={salvarResumoPagSeguro}
            className="bg-white rounded-2xl border p-4 space-y-3 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-teal-800">PagSeguro • Resumo Manual</h2>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={inputPagSeguroRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={importarCSVpagSeguro}
                />
                <button
                  type="button"
                  onClick={() => inputPagSeguroRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Importar Relatório CSV
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Saldo (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={pagResumo.saldo}
                  onChange={(e) => setPagResumo((p) => ({ ...p, saldo: e.target.value }))}
                  placeholder="0,00"
                  className="w-full border rounded-lg px-3 py-2 font-bold text-teal-900 bg-teal-50/40"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Vendas a Receber (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={pagResumo.vendasAReceber}
                  onChange={(e) =>
                    setPagResumo((p) => ({ ...p, vendasAReceber: e.target.value }))
                  }
                  placeholder="0,00"
                  className="w-full border rounded-lg px-3 py-2 font-bold text-sky-900 bg-sky-50/40"
                />
              </div>
              <button
                type="submit"
                disabled={salvandoResumoPag}
                className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold"
              >
                {salvandoResumoPag ? "Salvando..." : "Salvar Saldo e Vendas a Receber"}
              </button>
            </div>

            {(() => {
              const saldoInfo = parseNumeroBR(pagResumo.saldo);
              const vendasReceberInfo = parseNumeroBR(pagResumo.vendasAReceber);
              const totalInformado = saldoInfo + vendasReceberInfo;
              const saldoRelatorios = totaisPagSeguro.saldoCalculado;
              const diferenca = totalInformado - saldoRelatorios;
              const bateu = Math.abs(diferenca) < 0.01;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t">
                  <div className="bg-slate-50 border rounded-xl p-3">
                    <p className="text-slate-600 font-semibold">
                      Total (Saldo + Vendas a Receber)
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      {formatarBRL(totalInformado)}
                    </p>
                  </div>

                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                    <p className="text-indigo-800 font-semibold">
                      Saldo dos Relatórios (Inicial + Líq. − Saídas)
                    </p>
                    <p className="text-sm font-bold text-indigo-950">
                      {formatarBRL(saldoRelatorios)}
                    </p>
                  </div>

                  <div
                    className={`border rounded-xl p-3 ${
                      bateu
                        ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                        : "bg-rose-50 border-rose-300 text-rose-950"
                    }`}
                  >
                    <p className="font-semibold">
                      {bateu ? "Conciliação: Bateu ✓" : "Diferença (a conferir)"}
                    </p>
                    <p className="text-sm font-bold">
                      {bateu ? formatarBRL(0) : formatarBRL(diferenca)}
                    </p>
                  </div>
                </div>
              );
            })()}
          </form>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="bg-white border rounded-xl p-3">
              <p className="text-slate-500">Saldo Inicial</p>
              <p className="font-bold text-slate-900">{formatarBRL(totaisPagSeguro.saldoInicial)}</p>
            </div>
            <div className="bg-white border rounded-xl p-3">
              <p className="text-slate-500">Valor Bruto</p>
              <p className="font-bold text-slate-900">{formatarBRL(totaisPagSeguro.brutoTotal)}</p>
            </div>
            <div className="bg-white border rounded-xl p-3">
              <p className="text-slate-500">Taxas</p>
              <p className="font-bold text-amber-800">{formatarBRL(totaisPagSeguro.taxaTotal)}</p>
            </div>
            <div className="bg-white border rounded-xl p-3">
              <p className="text-slate-500">Valor Líquido</p>
              <p className="font-bold text-emerald-800">{formatarBRL(totaisPagSeguro.liquidoTotal)}</p>
            </div>
            <div className="bg-white border rounded-xl p-3">
              <p className="text-slate-500">Saídas</p>
              <p className="font-bold text-rose-700">{formatarBRL(totaisPagSeguro.saidasTotal)}</p>
            </div>
          </div>

          <form
            onSubmit={lancarPagSeguro}
            className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end"
          >
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Data</label>
              <input
                type="date"
                required
                value={pagData}
                onChange={(e) => setPagData(e.target.value)}
                className="w-full border rounded-lg px-2.5 py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Tipo de Transação</label>
              <select
                value={pagTipo}
                onChange={(e) => setPagTipo(e.target.value)}
                className="w-full border rounded-lg px-2.5 py-2 bg-white"
              >
                <option value="Saldo Inicial">Saldo Inicial</option>
                <option value="Venda">Venda</option>
                <option value="Saída">Saída</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Descrição</label>
              <input
                value={pagDescricao}
                onChange={(e) => setPagDescricao(e.target.value)}
                placeholder="Ex.: Débito / Pix / Saque"
                className="w-full border rounded-lg px-2.5 py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Valor Bruto</label>
              <input
                type="number"
                step="0.01"
                required
                value={pagBruto}
                onChange={(e) => setPagBruto(e.target.value)}
                placeholder="0,00"
                className="w-full border rounded-lg px-2.5 py-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Taxa</label>
              <input
                type="number"
                step="0.01"
                value={pagTaxa}
                onChange={(e) => setPagTaxa(e.target.value)}
                placeholder="0,00"
                className="w-full border rounded-lg px-2.5 py-2"
              />
            </div>
            <div className="flex gap-1.5">
              <div className="flex-1 space-y-1">
                <label className="font-semibold text-slate-600">Valor Líquido</label>
                <input
                  type="number"
                  step="0.01"
                  value={pagLiquido}
                  onChange={(e) => setPagLiquido(e.target.value)}
                  placeholder="Auto"
                  className="w-full border rounded-lg px-2.5 py-2"
                />
              </div>
              <button
                type="submit"
                className="self-end px-3.5 py-2 rounded-xl bg-teal-600 text-white font-bold"
              >
                Lançar
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border overflow-x-auto">
            <div className="p-3 border-b flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-800">
                Relatório PagSeguro ({lancamentosPagFiltrados.length})
              </span>
              <input
                value={filtroPag}
                onChange={(e) => setFiltroPag(e.target.value)}
                placeholder="Filtrar data, tipo ou descrição..."
                className="border rounded-lg px-3 py-1.5 w-60"
              />
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100 border-b">
                  <th className="p-2.5">Data</th>
                  <th className="p-2.5">Tipo de Transação</th>
                  <th className="p-2.5">Valor Bruto</th>
                  <th className="p-2.5">Taxa</th>
                  <th className="p-2.5">Valor Líquido</th>
                  <th className="p-2.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {lancamentosPagFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-slate-500">
                      Nenhum lançamento do PagSeguro encontrado.
                    </td>
                  </tr>
                ) : (
                  lancamentosPagFiltrados.map((item) => {
                    const bruto = Number(item.valorBruto) || 0;
                    const taxa = Number(item.taxa) || 0;
                    const liquido =
                      item.valorLiquido !== undefined && item.valorLiquido !== null
                        ? Number(item.valorLiquido) || 0
                        : bruto - taxa;
                    return (
                      <tr
                        key={item.id}
                        className={`border-b ${item.anulado ? "bg-slate-50 text-slate-400" : ""}`}
                      >
                        <td className="p-2.5">{formatarDataBR(item.data)}</td>
                        <td className="p-2.5 font-semibold">
                          {item.tipo || "Venda"}
                          {item.descricao ? ` • ${item.descricao}` : ""}
                          {item.anulado && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px]">
                              Anulado
                            </span>
                          )}
                        </td>
                        <td className="p-2.5">{formatarBRL(bruto)}</td>
                        <td className="p-2.5">{formatarBRL(taxa)}</td>
                        <td className="p-2.5 font-bold text-emerald-800">
                          {formatarBRL(liquido)}
                        </td>
                        <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              updateDoc(doc(db, "pagseguro_lancamentos", item.id), {
                                anulado: !item.anulado,
                              })
                            }
                            className="px-2 py-1 rounded bg-amber-100 text-amber-900 font-semibold"
                          >
                            {item.anulado ? "Reativar" : "Anular"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDoc(doc(db, "pagseguro_lancamentos", item.id))}
                            className="p-1 rounded bg-rose-50 text-rose-600"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function FormularioAnamnese({ dados, setDados, onSave, salvando, modoPublico = false, onCancel }) {
  const [aba, setAba] = useState(0);
  const abas = ["1. Dados", "2. Depilação", "3. Histórico", "4. Questionário", "5. Assinatura"];
  const toggleLista = (c, i) =>
    setDados({
      ...dados,
      [c]: (dados[c] || []).includes(i)
        ? dados[c].filter((x) => x !== i)
        : [...(dados[c] || []), i],
    });
  const setResposta = (id, k, v) =>
    setDados({
      ...dados,
      respostas: {
        ...dados.respostas,
        [id]: { ...(dados.respostas?.[id] || {}), [k]: v },
      },
    });

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {abas.map((n, i) => (
          <button
            key={n}
            type="button"
            onClick={() => setAba(i)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold ${
              aba === i ? "bg-teal-600 text-white" : "bg-slate-100"
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border p-4 space-y-3">
        {aba === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
            <input
              required
              placeholder="Nome *"
              value={dados.nome || ""}
              onChange={(e) => setDados({ ...dados, nome: e.target.value })}
              className="sm:col-span-6 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="CPF *"
              value={dados.cpf || ""}
              onChange={(e) => setDados({ ...dados, cpf: e.target.value })}
              className="sm:col-span-3 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Celular *"
              value={dados.celular || ""}
              onChange={(e) => setDados({ ...dados, celular: e.target.value })}
              className="sm:col-span-3 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="E-mail"
              value={dados.email || ""}
              onChange={(e) => setDados({ ...dados, email: e.target.value })}
              className="sm:col-span-6 border rounded-lg px-3 py-2 text-sm"
            />

            <input
              placeholder="Endereço (rua, av.)"
              value={dados.endereco || ""}
              onChange={(e) => setDados({ ...dados, endereco: e.target.value })}
              className="sm:col-span-4 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Nº"
              value={dados.numero || ""}
              onChange={(e) => setDados({ ...dados, numero: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="CEP"
              value={dados.cep || ""}
              onChange={(e) => setDados({ ...dados, cep: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Bairro"
              value={dados.bairro || ""}
              onChange={(e) => setDados({ ...dados, bairro: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Cidade"
              value={dados.cidade || "Mamanguape"}
              onChange={(e) => setDados({ ...dados, cidade: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm"
            />

            <div className="sm:col-span-6 flex flex-wrap gap-1.5">
              {COMO_CONHECEU.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => toggleLista("comoConheceu", o)}
                  className={`px-3 py-1 rounded-full text-xs border ${
                    (dados.comoConheceu || []).includes(o)
                      ? "bg-teal-50 border-teal-500"
                      : "bg-white"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}

        {aba === 1 && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            {PROBLEMAS_DEPILACAO.map((o) => (
              <label key={o} className="flex gap-2">
                <input
                  type="checkbox"
                  checked={(dados.problemasDepilacao || []).includes(o)}
                  onChange={() => toggleLista("problemasDepilacao", o)}
                />
                {o}
              </label>
            ))}
          </div>
        )}

        {aba === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {HISTORICO_ATUAL.map((i) => (
              <label key={i} className="flex gap-2">
                <input
                  type="checkbox"
                  checked={(dados.historico || []).includes(i)}
                  onChange={() => toggleLista("historico", i)}
                />
                {i}
              </label>
            ))}
          </div>
        )}

        {aba === 3 && (
          <div className="space-y-2 text-xs">
            {PERGUNTAS_CLINICAS.map((p) => (
              <div key={p.id} className="flex justify-between border-b pb-1">
                <span>{p.label}</span>
                <div className="flex gap-1">
                  {["Sim", "Não"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setResposta(p.id, "valor", v)}
                      className={`px-2 py-0.5 border rounded ${
                        dados.respostas?.[p.id]?.valor === v
                          ? "bg-teal-600 text-white"
                          : "bg-white"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {aba === 4 && (
          <div className="space-y-3">
            <label className="flex gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={Boolean(dados.confirmacao)}
                onChange={(e) => setDados({ ...dados, confirmacao: e.target.checked })}
              />
              Confirmo a veracidade.
            </label>
            <SignaturePad
              value={dados.assinatura}
              onChange={(s) => setDados({ ...dados, assinatura: s })}
            />
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <div>
          {aba > 0 && (
            <button
              type="button"
              onClick={() => setAba(aba - 1)}
              className="px-4 py-2 rounded-xl border text-xs"
            >
              <ChevronLeft className="w-4 h-4 inline" /> Anterior
            </button>
          )}
          {onCancel && !modoPublico && (
            <button
              type="button"
              onClick={onCancel}
              className="ml-2 text-xs text-slate-500"
            >
              Cancelar
            </button>
          )}
        </div>
        {aba < 4 ? (
          <button
            type="button"
            onClick={() => setAba(aba + 1)}
            className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold"
          >
            Próximo <ChevronRight className="w-4 h-4 inline" />
          </button>
        ) : (
          <button
            type="button"
            disabled={salvando || !dados.nome || !dados.celular}
            onClick={onSave}
            className="px-6 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold disabled:opacity-50"
          >
            <Save className="w-4 h-4 inline mr-1" />
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        )}
      </div>
    </div>
  );
}

function ViewAgenda({ clientes, atendentes }) {
  const hoje = toIsoLocal(new Date());
  const amanha = somarDiasIso(1);
  const emDoisDias = somarDiasIso(2);
  const formAgendaRef = useRef(null);
  const [dataFiltro, setDataFiltro] = useState(hoje);
  const [modoVisualizacao, setModoVisualizacao] = useState("dia");
  const [buscaNomeAgenda, setBuscaNomeAgenda] = useState("");
  const [buscaClienteAgenda, setBuscaClienteAgenda] = useState("");
  const [agendamentos, setAgendamentos] = useState([]);
  const [editandoAgId, setEditandoAgId] = useState(null);
  const [sala, setSala] = useState("SALA 01");
  const [clienteId, setClienteId] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [celular, setCelular] = useState("");
  const [data, setData] = useState(hoje);
  const [horaInicio, setHoraInicio] = useState("08:00");
  const [horaFim, setHoraFim] = useState("08:30");
  const [areasSelecionadas, setAreasSelecionadas] = useState([]);
  const [areaExtra, setAreaExtra] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [tecnica, setTecnica] = useState("HELOISA");
  const [avisoEnviado, setAvisoEnviado] = useState({ doisDias: "", umDia: "", noDia: "" });

  const opcoesTecnicas = useMemo(() => {
    const todas = [...TECNICAS_PADRAO];
    const cadastradas = Array.isArray(atendentes)
      ? atendentes.map((a) => normalizarTexto(a?.nome)).filter(Boolean)
      : [];
    for (const nomeNorm of cadastradas) {
      if (nomeNorm === "heloize") continue;
      const rotulo = nomeNorm === "heloisa" ? "HELOISA" : nomeNorm.toUpperCase();
      if (!todas.some((n) => normalizarTexto(n) === normalizarTexto(rotulo))) {
        todas.push(rotulo);
      }
    }
    return todas;
  }, [atendentes]);

  const clientesOrdenados = useMemo(
    () => [...clientes].sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR")),
    [clientes]
  );

  const clientesFiltradosAgenda = useMemo(() => {
    const termo = normalizarTexto(buscaClienteAgenda);
    if (!termo) return clientesOrdenados;
    return clientesOrdenados.filter((c) =>
      normalizarTexto(`${c.nome || ""} ${c.cpf || ""} ${c.celular || ""}`).includes(termo)
    );
  }, [clientesOrdenados, buscaClienteAgenda]);

  const mapaClientesPorId = useMemo(
    () => Object.fromEntries(clientes.map((c) => [c.id, c])),
    [clientes]
  );

  const resolverCelularAgendamento = (ag) => {
    if (ag?.celular) return ag.celular;
    if (ag?.clienteId && mapaClientesPorId[ag.clienteId]?.celular) {
      return mapaClientesPorId[ag.clienteId].celular;
    }
    const alvo = clientes.find(
      (c) => normalizarTexto(c.nome || "") === normalizarTexto(ag?.clienteNome || "")
    );
    return alvo?.celular || "";
  };

  // Modal de baixa ao concluir sessão (por área + pacotes da cliente)
  const [baixaAgendamento, setBaixaAgendamento] = useState(null);
  const [fototipo, setFototipo] = useState("III");
  const [profissionalBaixa, setProfissionalBaixa] = useState("");
  const [areasBaixaLista, setAreasBaixaLista] = useState([]);
  const [pacoteBaixaId, setPacoteBaixaId] = useState("");
  const [salvandoBaixa, setSalvandoBaixa] = useState(false);
  const [erroBaixa, setErroBaixa] = useState("");

  const criarLinhaArea = (nomeArea = "", energia = "", pulsos = "", sessoesAbater = 1) => ({
    id: `area-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    area: nomeArea,
    energia,
    pulsos,
    sessoesAbater: Math.max(1, Number(sessoesAbater) || 1),
  });

  useEffect(
    () =>
      onSnapshot(query(collection(db, "agendamentos"), orderBy("data", "asc")), (s) =>
        setAgendamentos(s.docs.map((d) => ({ id: d.id, ...d.data() })))
      ),
    []
  );

  const toggleAreaAgenda = (nomeArea) => {
    setAreasSelecionadas((prev) =>
      prev.includes(nomeArea) ? prev.filter((x) => x !== nomeArea) : [...prev, nomeArea]
    );
  };

  const montarRegiaoFinal = () => {
    const extras = areaExtra
      .split(/[,/+\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const combinadas = [...areasSelecionadas];
    for (const ex of extras) {
      if (!combinadas.some((a) => normalizarTexto(a) === normalizarTexto(ex))) {
        combinadas.push(ex);
      }
    }
    return combinadas.join(", ") || "Área";
  };

  const clienteBaixa = useMemo(() => {
    if (!baixaAgendamento) return null;
    return (
      clientes.find((c) => c.id === baixaAgendamento.clienteId) ||
      clientes.find(
        (c) =>
          (c.nome || "").trim().toLowerCase() ===
          (baixaAgendamento.clienteNome || "").trim().toLowerCase()
      ) ||
      null
    );
  }, [baixaAgendamento, clientes]);

  const pacotesClienteBaixa = useMemo(() => {
    if (!clienteBaixa) return [];
    return obterPacotesCliente(clienteBaixa).map((pct) => {
      const compradas = Number(pct.contrato?.numSessoes) || 0;
      const usadas = (pct.sessoesRealizadas || []).reduce(
        (acc, s) => acc + (Number(s?.sessoesAbatidas) || 1),
        0
      );
      return {
        ...pct,
        compradas,
        usadas,
        restantes: Math.max(0, compradas - usadas),
      };
    });
  }, [clienteBaixa]);

  const limparFormularioAgenda = () => {
    setEditandoAgId(null);
    setClienteId("");
    setClienteNome("");
    setCelular("");
    setBuscaClienteAgenda("");
    setAreasSelecionadas([]);
    setAreaExtra("");
    setObservacoes("");
    setTecnica(tecnicaPadraoPorSala(sala));
  };

  const iniciarEdicaoAgendamento = (ag) => {
    const partes = (ag.regiao || "")
      .split(/[,/+\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const conhecidas = partes.filter((p) =>
      AREAS_FOTODEPILACAO.some((af) => normalizarTexto(af) === normalizarTexto(p))
    );
    const outras = partes.filter(
      (p) => !AREAS_FOTODEPILACAO.some((af) => normalizarTexto(af) === normalizarTexto(p))
    );
    const salaAg = ag.sala || "SALA 01";
    const tecNorm = normalizarTecnica(ag.tecnica);
    const tecValida = opcoesTecnicas.includes(tecNorm) ? tecNorm : tecnicaPadraoPorSala(salaAg);

    setEditandoAgId(ag.id);
    setSala(salaAg);
    setClienteId(ag.clienteId || "");
    setClienteNome(ag.clienteNome || "");
    setBuscaClienteAgenda(ag.clienteNome || "");
    setCelular(resolverCelularAgendamento(ag));
    setData(ag.data || hoje);
    setHoraInicio(ag.horaInicio || ag.hora || "08:00");
    setHoraFim(ag.horaFim || adicionarMinutosHora(ag.horaInicio || ag.hora || "08:00", 30));
    setAreasSelecionadas(conhecidas);
    setAreaExtra(outras.join(", "));
    setObservacoes(ag.observacoes || "");
    setTecnica(tecValida);
    formAgendaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const salvarAgendamento = async (e) => {
    e.preventDefault();
    const nomeFinal = clienteNome.trim() || mapaClientesPorId[clienteId]?.nome || "";
    if (!nomeFinal) {
      alert("Selecione uma cliente antes de agendar.");
      return;
    }
    const regiaoFinal = montarRegiaoFinal();
    const tecNorm = normalizarTecnica(tecnica);
    const tecnicaFinal = opcoesTecnicas.includes(tecNorm)
      ? tecNorm
      : tecnicaPadraoPorSala(sala);
    const payload = {
      sala,
      clienteId: clienteId || null,
      clienteNome: nomeFinal.trim(),
      celular: celular.trim(),
      data,
      hora: horaInicio,
      horaInicio,
      horaFim: horaFim || adicionarMinutosHora(horaInicio, 30),
      regiao: regiaoFinal,
      observacoes: observacoes.trim(),
      tecnica: tecnicaFinal,
    };
    if (editandoAgId) {
      await updateDoc(doc(db, "agendamentos", editandoAgId), {
        ...payload,
        atualizadoEm: serverTimestamp(),
      });
    } else {
      await addDoc(collection(db, "agendamentos"), {
        ...payload,
        status: "Agendado",
        criadoEm: serverTimestamp(),
      });
    }
    limparFormularioAgenda();
  };

  const abrirModalBaixa = (ag) => {
    const partes = (ag.regiao || "")
      .split(/[,/+\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const docCli =
      clientes.find((c) => c.id === ag.clienteId) ||
      clientes.find(
        (c) => (c.nome || "").trim().toLowerCase() === (ag.clienteNome || "").trim().toLowerCase()
      );
    const ativoCli = docCli ? obterPacoteAtivo(docCli) : null;
    const tecNorm = normalizarTecnica(ag.tecnica);
    const tecnicaAg = opcoesTecnicas.includes(tecNorm)
      ? tecNorm
      : tecnicaPadraoPorSala(ag.sala);
    setErroBaixa("");
    setPacoteBaixaId(ativoCli?.id || docCli?.pacoteAtivoId || "pct-principal");
    setBaixaAgendamento(ag);
    setFototipo("III");
    setProfissionalBaixa(tecnicaAg);
    setAreasBaixaLista(
      partes.length > 0 ? partes.map((nome) => criarLinhaArea(nome, "", "", 1)) : [criarLinhaArea("Área", "", "", 1)]
    );
  };

  const confirmarBaixaSessao = async (e) => {
    e.preventDefault();
    if (!baixaAgendamento) return;

    const linhasIncompletas = areasBaixaLista.some(
      (item) => !(item.energia || "").trim() || !(Number(item.pulsos) > 0)
    );
    if (linhasIncompletas) {
      setErroBaixa("Preencha Pulsos (> 0) e Energia em todas as áreas para encerrar a sessão.");
      return;
    }

    setErroBaixa("");
    setSalvandoBaixa(true);
    try {
      const linhasValidas = areasBaixaLista.map((item) => ({
        area: (item.area || "").trim() || "Área",
        energia: (item.energia || "").trim(),
        pulsos: Number(item.pulsos) || 0,
        sessoesAbater: Math.max(1, Number(item.sessoesAbater) || 1),
      }));

      const totalPulsos = linhasValidas.reduce((acc, l) => acc + l.pulsos, 0);
      const totalSessoesAbatidas = linhasValidas.reduce((acc, l) => acc + l.sessoesAbater, 0);
      const resumoAreas = linhasValidas.map((l) => l.area).join(", ");
      const profFinal = profissionalBaixa || tecnicaPadraoPorSala(baixaAgendamento.sala);

      await updateDoc(doc(db, "agendamentos", baixaAgendamento.id), {
        status: "Concluído",
        baixaRegistrada: true,
        tecnica: profFinal,
        regiao: resumoAreas || baixaAgendamento.regiao || "Área",
        atualizadoEm: serverTimestamp(),
      });

      const clienteDoc = clienteBaixa;

      const novasEntradas = linhasValidas.map((l, idx) => ({
        id: `sess-${Date.now()}-${idx}`,
        data: baixaAgendamento.data || hoje,
        horaInicio: baixaAgendamento.horaInicio || baixaAgendamento.hora || "",
        horaFim: baixaAgendamento.horaFim || "",
        sala: baixaAgendamento.sala || "SALA 01",
        profissional: profFinal,
        regiao: l.area,
        fototipo,
        energia: l.energia,
        pulsos: l.pulsos,
        sessoesAbatidas: l.sessoesAbater,
      }));

      if (clienteDoc) {
        const lista = obterPacotesCliente(clienteDoc);
        const alvoId = pacoteBaixaId || clienteDoc.pacoteAtivoId || lista[0]?.id || "pct-principal";
        const novaLista = lista.length
          ? lista.map((p) =>
              p.id === alvoId
                ? {
                    ...p,
                    sessoesRealizadas: [...(p.sessoesRealizadas || []), ...novasEntradas],
                  }
                : p
            )
          : [
              {
                id: alvoId,
                nome: clienteDoc.contrato?.plano || "Pacote Principal",
                contrato: clienteDoc.contrato || criarContratoVazio(),
                sessoesRealizadas: [...(clienteDoc.sessoesRealizadas || []), ...novasEntradas],
                criadoEm: hoje,
              },
            ];
        const pacoteAtualizado = novaLista.find((p) => p.id === alvoId);
        await updateDoc(doc(db, "clientes", clienteDoc.id), {
          pacotesCliente: novaLista,
          pacoteAtivoId: alvoId,
          sessoesRealizadas: pacoteAtualizado?.sessoesRealizadas || [],
          atualizadoEm: serverTimestamp(),
        });
      }

      setBaixaAgendamento(null);
      alert(
        `Sessão concluída! Total de pulsos: ${totalPulsos} • Sessões abatidas no pacote: ${totalSessoesAbatidas}.`
      );
    } finally {
      setSalvandoBaixa(false);
    }
  };

  const registrarEnvioMensagem = async (ag, tipo) => {
    const campo =
      tipo === "doisDias"
        ? "enviado2Dias"
        : tipo === "umDia"
        ? "enviado1Dia"
        : "avisoManhaEnviado";
    await updateDoc(doc(db, "agendamentos", ag.id), { [campo]: true });
    setAvisoEnviado((prev) => ({ ...prev, [tipo]: ag.clienteNome || "Cliente" }));
    setTimeout(() => {
      setAvisoEnviado((prev) => (prev[tipo] === (ag.clienteNome || "Cliente") ? { ...prev, [tipo]: "" } : prev));
    }, 4000);
  };

  const montarMensagemDoisDiasAntes = (ag) => {
    const horaAg = ag.horaInicio || ag.hora || "";
    return [
      `Olá, estamos passando para lembrar que sua sessão está agendada para - ${formatarDataBR(ag.data)}${horaAg ? ` às ${horaAg}` : ""}`,
      `*Pedimos que a confirmação seja feita até amanhã, às 12h00.*`,
      `Caso não haja confirmação dentro desse prazo, o seu horário será automaticamente reagendado, para melhor organização da nossa agenda.`,
      `*Aguardamos sua confirmação!*`,
    ].join("\n");
  };

  const montarMensagemUmDiaAntes = () => {
    return ["Bom dia", "Posso confirmar?!"].join("\n");
  };

  const montarMensagemDoDiaConfirmado = (ag) => {
    const horaAg = ag.horaInicio || ag.hora || "";
    return `Bom dia! 🌼\nNós da equipe BeFree Clinic teremos o prazer de atender você hoje ${formatarDataBR(ag.data)} às ${horaAg}!`;
  };

  const doisDiasAntes = agendamentos.filter((a) => a.data === emDoisDias && a.status !== "Cancelado");
  const umDiaAntesPendentes = agendamentos.filter(
    (a) => a.data === amanha && a.status !== "Confirmado" && a.status !== "Cancelado"
  );
  const confirmadosManha = agendamentos.filter(
    (a) => a.data === hoje && a.status === "Confirmado"
  );
  const termoBusca = normalizarTexto(buscaNomeAgenda);

  const diasDaSemana = useMemo(() => {
    const base = parseIsoLocal(dataFiltro);
    const diaSemana = base.getDay();
    const inicio = new Date(base);
    inicio.setDate(base.getDate() - diaSemana);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(inicio);
      d.setDate(inicio.getDate() + i);
      return toIsoLocal(d);
    });
  }, [dataFiltro]);

  const diasDoMes = useMemo(() => {
    const base = parseIsoLocal(dataFiltro);
    const ano = base.getFullYear();
    const mes = base.getMonth();
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDiasMes = new Date(ano, mes + 1, 0).getDate();
    const celulas = [];
    for (let i = 0; i < primeiroDiaSemana; i++) celulas.push(null);
    for (let d = 1; d <= totalDiasMes; d++) {
      celulas.push(toIsoLocal(new Date(ano, mes, d)));
    }
    return celulas;
  }, [dataFiltro]);

  const tituloPeriodo = useMemo(() => {
    if (modoVisualizacao === "dia") return formatarDiaSemanaDataBR(dataFiltro);
    if (modoVisualizacao === "semana") {
      return `${formatarDataBR(diasDaSemana[0])} – ${formatarDataBR(diasDaSemana[6])}`;
    }
    const base = parseIsoLocal(dataFiltro);
    return base.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }, [modoVisualizacao, dataFiltro, diasDaSemana]);

  const listaDoDia = agendamentos
    .filter((a) => {
      if (a.data !== dataFiltro) return false;
      if (!termoBusca) return true;
      return normalizarTexto(a.clienteNome || "").includes(termoBusca);
    })
    .sort((a, b) => (a.hora || "").localeCompare(b.hora || ""));

  const agendamentosFiltradosPeriodo = useMemo(() => {
    return agendamentos
      .filter((a) => {
        if (!termoBusca) return true;
        return normalizarTexto(a.clienteNome || "").includes(termoBusca);
      })
      .sort((a, b) => (a.hora || "").localeCompare(b.hora || ""));
  }, [agendamentos, termoBusca]);

  const renderCartaoAgendamento = (a) => {
    const zapLink = formatarWhatsAppLink(
      resolverCelularAgendamento(a),
      `Olá ${a.clienteNome}! Tudo bem? Falamos da Befree Mamanguape sobre sua sessão de ${formatarDataBR(a.data)} às ${a.horaInicio || a.hora}.`
    );
    return (
      <div
        key={a.id}
        className={`rounded-lg border p-2 text-[11px] space-y-1 ${
          STATUS_AGENDAMENTO_CORES[a.status] || STATUS_AGENDAMENTO_CORES.Agendado
        }`}
      >
        <div className="flex justify-between items-start gap-1">
          <span className="font-bold">
            {a.horaInicio || a.hora}
            {a.horaFim ? `–${a.horaFim}` : ""} • {a.clienteNome}
          </span>
          <div className="flex gap-1 shrink-0 items-center">
            {zapLink ? (
              <button
                type="button"
                onClick={() => abrirWhatsAppMesmaAba(null, zapLink)}
                className="p-0.5 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                title="Abrir WhatsApp da cliente"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span
                className="p-0.5 bg-white/50 text-slate-400 rounded cursor-not-allowed"
                title="Sem celular cadastrado"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </span>
            )}
            <button
              type="button"
              onClick={() => iniciarEdicaoAgendamento(a)}
              className="p-0.5 bg-white/80 rounded hover:bg-white"
              title="Editar"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => deleteDoc(doc(db, "agendamentos", a.id))}
              className="p-0.5 bg-white/80 rounded text-rose-700"
              title="Excluir"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <p className="truncate">
          <strong>Áreas:</strong> {a.regiao}
        </p>
        {a.tecnica && (
          <p className="text-[10px] opacity-90 truncate">
            <strong>Técnica:</strong> {a.tecnica}
          </p>
        )}
        {a.observacoes && (
          <p className="text-[10px] opacity-90 break-words">
            <strong>Obs.:</strong> {a.observacoes}
          </p>
        )}
        <select
          translate="no"
          value={a.status || "Agendado"}
          onChange={async (e) => {
            const novoStatus = e.target.value;
            if (novoStatus === "Concluído") {
              abrirModalBaixa(a);
            } else {
              await updateDoc(doc(db, "agendamentos", a.id), { status: novoStatus });
            }
          }}
          className="w-full border rounded px-1.5 py-0.5 text-[10px] bg-white"
        >
          {Object.keys(STATUS_AGENDAMENTO_CORES).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2 text-xs">
          <h3 className="font-bold text-sky-950 flex items-center gap-1.5">
            <BellRing className="w-4 h-4" /> 2 Dias Antes ({formatarDataBR(emDoisDias)})
          </h3>
          {avisoEnviado.doisDias && (
            <div className="bg-sky-900 text-white rounded-lg px-2.5 py-1.5 text-[11px] font-semibold">
              Mensagem enviada para {avisoEnviado.doisDias}.
            </div>
          )}
          {doisDiasAntes.length === 0 ? (
            <p className="text-[11px] text-sky-900/70">Sem agendamentos para daqui a 2 dias.</p>
          ) : (
            doisDiasAntes.map((a) => {
              const zap = formatarWhatsAppLink(
                resolverCelularAgendamento(a),
                montarMensagemDoisDiasAntes(a)
              );
              return (
                <div key={a.id} className="bg-white rounded-xl border p-2.5 flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <p className="truncate"><strong>{a.clienteNome}</strong> • {a.hora}</p>
                    {a.enviado2Dias && (
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-bold">
                        Enviada
                      </span>
                    )}
                  </div>
                  {zap && (
                    <button
                      type="button"
                      onClick={() => {
                        abrirWhatsAppMesmaAba(null, zap);
                        registrarEnvioMensagem(a, "doisDias");
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold shrink-0"
                    >
                      Confirmar
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2 text-xs">
          <h3 className="font-bold text-amber-950 flex items-center gap-1.5">
            <BellRing className="w-4 h-4" /> 1 Dia Antes — Sem Confirmar ({formatarDataBR(amanha)})
          </h3>
          {avisoEnviado.umDia && (
            <div className="bg-amber-900 text-white rounded-lg px-2.5 py-1.5 text-[11px] font-semibold">
              Mensagem enviada para {avisoEnviado.umDia}.
            </div>
          )}
          {umDiaAntesPendentes.length === 0 ? (
            <p className="text-[11px] text-amber-900/70">Todas as clientes de amanhã já confirmaram.</p>
          ) : (
            umDiaAntesPendentes.map((a) => {
              const zap = formatarWhatsAppLink(
                resolverCelularAgendamento(a),
                montarMensagemUmDiaAntes()
              );
              return (
                <div key={a.id} className="bg-white rounded-xl border p-2.5 flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <p className="truncate"><strong>{a.clienteNome}</strong> • {a.hora}</p>
                    {a.enviado1Dia && (
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                        Enviada
                      </span>
                    )}
                  </div>
                  {zap && (
                    <button
                      type="button"
                      onClick={() => {
                        abrirWhatsAppMesmaAba(null, zap);
                        registrarEnvioMensagem(a, "umDia");
                      }}
                      className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold shrink-0"
                    >
                      Cobrar
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2 text-xs">
          <h3 className="font-bold text-emerald-950 flex items-center gap-1.5">
            <BellRing className="w-4 h-4" /> No Dia — Confirmadas ({formatarDataBR(hoje)})
          </h3>
          {avisoEnviado.noDia && (
            <div className="bg-emerald-900 text-white rounded-lg px-2.5 py-1.5 text-[11px] font-semibold">
              Mensagem enviada para {avisoEnviado.noDia}.
            </div>
          )}
          {confirmadosManha.length === 0 ? (
            <p className="text-[11px] text-emerald-900/70">Sem clientes confirmadas para hoje.</p>
          ) : (
            confirmadosManha.map((a) => {
              const zap = formatarWhatsAppLink(
                resolverCelularAgendamento(a),
                montarMensagemDoDiaConfirmado(a)
              );
              return (
                <div key={a.id} className="bg-white rounded-xl border p-2.5 flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <p className="truncate"><strong>{a.clienteNome}</strong> • {a.hora}</p>
                    {a.avisoManhaEnviado && (
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                        Enviada
                      </span>
                    )}
                  </div>
                  {zap && (
                    <button
                      type="button"
                      onClick={() => {
                        abrirWhatsAppMesmaAba(null, zap);
                        registrarEnvioMensagem(a, "noDia");
                      }}
                      className="px-2.5 py-1 rounded bg-teal-600 text-white font-semibold shrink-0"
                    >
                      Avisar
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <form
        ref={formAgendaRef}
        onSubmit={salvarAgendamento}
        className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs"
      >
        <div className="sm:col-span-2 space-y-1">
          <label className="font-semibold text-slate-600">Cliente (buscar e selecionar)</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={buscaClienteAgenda}
              onChange={(e) => setBuscaClienteAgenda(e.target.value)}
              placeholder="Buscar nome, CPF ou celular..."
              className="w-full border rounded-lg px-3 py-2 bg-slate-50"
            />
            <select
              value={clienteId}
              onChange={(e) => {
                const idEscolhido = e.target.value;
                setClienteId(idEscolhido);
                const c = clientes.find((x) => x.id === idEscolhido);
                if (c) {
                  setClienteNome(c.nome || "");
                  setCelular(c.celular || "");
                } else {
                  setClienteNome("");
                }
              }}
              className="w-full border rounded-lg px-3 py-2 bg-white"
            >
              <option value="">Selecionar cliente...</option>
              {clientesFiltradosAgenda.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} {c.cpf ? `• ${c.cpf}` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Celular</label>
          <input placeholder="Celular" value={celular} onChange={(e) => setCelular(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Sala</label>
          <select
            value={sala}
            onChange={(e) => {
              const novaSala = e.target.value;
              setSala(novaSala);
              if (!editandoAgId) {
                setTecnica(tecnicaPadraoPorSala(novaSala));
              }
            }}
            className="w-full border rounded-lg px-3 py-2 font-bold text-teal-900 bg-teal-50/50"
          >
            {SALAS_AGENDA.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Técnica</label>
          <select
            value={tecnica}
            onChange={(e) => setTecnica(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 bg-white font-semibold text-slate-800"
          >
            {opcoesTecnicas.map((nomeTec) => (
              <option key={nomeTec} value={nomeTec}>
                {nomeTec}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Data</label>
          <input type="date" required value={data} onChange={(e) => setData(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Início</label>
          <input
            type="time"
            min="08:00"
            max="18:00"
            required
            value={horaInicio}
            onChange={(e) => {
              const val = e.target.value;
              setHoraInicio(val);
              setHoraFim(adicionarMinutosHora(val, 30));
            }}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Término</label>
          <input
            type="time"
            min="08:00"
            max="18:30"
            required
            value={horaFim}
            onChange={(e) => setHoraFim(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div className="sm:col-span-2 space-y-1">
          <label className="font-semibold text-slate-600">Áreas selecionadas</label>
          <div className="border rounded-lg px-3 py-2 bg-slate-50 min-h-[34px] text-slate-700 font-medium">
            {montarRegiaoFinal() === "Área" && !areasSelecionadas.length && !areaExtra.trim()
              ? "Nenhuma área selecionada"
              : montarRegiaoFinal()}
          </div>
        </div>

        <div className="sm:col-span-5 space-y-2 border rounded-xl p-3 bg-slate-50/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-700">Áreas para fotodepilação (uma ou mais)</span>
            {areasSelecionadas.length > 0 && (
              <button
                type="button"
                onClick={() => setAreasSelecionadas([])}
                className="text-[11px] text-rose-600 font-semibold"
              >
                Limpar áreas
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {AREAS_FOTODEPILACAO.map((nomeArea) => {
              const ativa = areasSelecionadas.includes(nomeArea);
              return (
                <button
                  key={nomeArea}
                  type="button"
                  onClick={() => toggleAreaAgenda(nomeArea)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                    ativa
                      ? "bg-teal-600 text-white border-teal-700"
                      : "bg-white text-slate-700 border-slate-300 hover:border-teal-400"
                  }`}
                >
                  {nomeArea}
                </button>
              );
            })}
          </div>
          <input
            value={areaExtra}
            onChange={(e) => setAreaExtra(e.target.value)}
            placeholder="Outra área (opcional, ex.: Barba, Costas)"
            className="w-full border rounded-lg px-3 py-1.5 bg-white text-xs"
          />
        </div>

        <div className="sm:col-span-5 space-y-1">
          <label className="font-semibold text-slate-600">Observações</label>
          <input
            placeholder="Observações do agendamento (pode preencher ou alterar ao editar)..."
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div className="sm:col-span-5 flex flex-wrap justify-end gap-2">
          {editandoAgId && (
            <button
              type="button"
              onClick={limparFormularioAgenda}
              className="px-4 py-2.5 rounded-xl border font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar edição
            </button>
          )}
          <button className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold">
            {editandoAgId ? "Salvar Alterações" : `Agendar em ${sala}`}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-slate-800 capitalize">
              Agenda • {tituloPeriodo}
            </h3>
            <div className="inline-flex rounded-lg border bg-white p-0.5 text-xs">
              {[
                ["dia", "Dia"],
                ["semana", "Semana"],
                ["mes", "Mês"],
              ].map(([id, rotulo]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setModoVisualizacao(id)}
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    modoVisualizacao === id ? "bg-teal-600 text-white" : "text-slate-700"
                  }`}
                >
                  {rotulo}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                value={buscaNomeAgenda}
                onChange={(e) => setBuscaNomeAgenda(e.target.value)}
                placeholder="Pesquisar nome..."
                className="border rounded-lg pl-8 pr-2.5 py-1 text-xs bg-white w-44"
              />
            </div>
            <button
              type="button"
              onClick={() => setDataFiltro((prev) => deslocarPeriodoIso(prev, modoVisualizacao, -1))}
              className="p-1.5 rounded-lg border bg-white text-slate-700 hover:bg-slate-100"
              title="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="border rounded-lg px-2.5 py-1 text-xs bg-white"
            />
            <button
              type="button"
              onClick={() => setDataFiltro(hoje)}
              className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => setDataFiltro((prev) => deslocarPeriodoIso(prev, modoVisualizacao, 1))}
              className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"
              title="Próximo"
            >
              Próximo <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {modoVisualizacao === "dia" && (
          <div className="min-w-[980px]">
            <div className="grid grid-cols-[68px_1fr_1fr_1fr_1fr] border-b bg-slate-100/80 text-xs font-bold">
              <div className="p-2.5 text-center text-slate-500 border-r">Hora</div>
              {SALAS_AGENDA.map((nomeSala, idx) => (
                <div
                  key={nomeSala}
                  className={`p-2.5 text-center ${
                    idx < SALAS_AGENDA.length - 1 ? "border-r" : ""
                  } ${nomeSala.includes("ENCAIXES") ? "text-amber-900 bg-amber-50/50" : "text-teal-900"}`}
                >
                  {nomeSala}
                </div>
              ))}
            </div>

            <div className="divide-y">
              {HORARIOS_GRADE.map((slot) => {
                const prefixo = slot.slice(0, 2);
                const ehCheia = slot.endsWith(":00");
                return (
                  <div key={slot} className="grid grid-cols-[68px_1fr_1fr_1fr_1fr] min-h-[54px]">
                    <div className="p-2 text-right pr-2.5 text-[11px] font-semibold text-slate-500 border-r bg-slate-50/50">
                      {slot}
                    </div>
                    {SALAS_AGENDA.map((nomeSala, idx) => {
                      const itens = listaDoDia.filter((a) => {
                        const s = a.sala || "SALA 01";
                        if (s !== nomeSala) return false;
                        const h = a.horaInicio || a.hora || "00:00";
                        return ehCheia
                          ? h.startsWith(`${prefixo}:`) && Number(h.slice(3, 5)) < 30
                          : h.startsWith(`${prefixo}:`) && Number(h.slice(3, 5)) >= 30;
                      });
                      return (
                        <div
                          key={nomeSala}
                          className={`p-1.5 space-y-1.5 ${
                            idx < SALAS_AGENDA.length - 1 ? "border-r" : ""
                          } ${nomeSala.includes("ENCAIXES") ? "bg-amber-50/15" : "bg-white"}`}
                        >
                          {itens.map((a) => renderCartaoAgendamento(a))}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {modoVisualizacao === "semana" && (
          <div className="min-w-[980px] grid grid-cols-7 divide-x">
            {diasDaSemana.map((diaIso) => {
              const dt = parseIsoLocal(diaIso);
              const itensDia = agendamentosFiltradosPeriodo.filter((a) => a.data === diaIso);
              return (
                <div key={diaIso} className="min-h-[280px] flex flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      setDataFiltro(diaIso);
                      setModoVisualizacao("dia");
                    }}
                    className={`p-2 text-center border-b text-xs font-bold hover:bg-teal-50 ${
                      diaIso === hoje ? "bg-teal-50 text-teal-900" : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="capitalize">
                      {dt.toLocaleDateString("pt-BR", { weekday: "short" })}
                    </div>
                    <div>{formatarDataBR(diaIso).slice(0, 5)}</div>
                  </button>
                  <div className="p-1.5 space-y-1.5 flex-1 bg-white">
                    {itensDia.map((a) => renderCartaoAgendamento(a))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {modoVisualizacao === "mes" && (
          <div className="min-w-[780px]">
            <div className="grid grid-cols-7 border-b bg-slate-100/80 text-xs font-bold text-slate-600">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                <div key={d} className="p-2 text-center border-r last:border-r-0">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 divide-x divide-y">
              {diasDoMes.map((diaIso, idx) => {
                if (!diaIso) {
                  return <div key={`empty-${idx}`} className="min-h-[115px] bg-slate-50/50" />;
                }
                const itensDia = agendamentosFiltradosPeriodo.filter((a) => a.data === diaIso);
                const diaNum = diaIso.slice(8, 10);
                return (
                  <div
                    key={diaIso}
                    className={`min-h-[115px] p-1.5 space-y-1 ${
                      diaIso === hoje ? "bg-teal-50/50" : "bg-white"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <button
                        type="button"
                        onClick={() => {
                          setDataFiltro(diaIso);
                          setModoVisualizacao("dia");
                        }}
                        className={`text-xs font-bold px-1.5 py-0.5 rounded hover:bg-teal-100 ${
                          diaIso === hoje ? "bg-teal-600 text-white" : "text-slate-700"
                        }`}
                      >
                        {diaNum}
                      </button>
                      {itensDia.length > 0 && (
                        <span className="text-[10px] text-slate-500 font-semibold">
                          {itensDia.length}
                        </span>
                      )}
                    </div>
                    {itensDia.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        onClick={() => iniciarEdicaoAgendamento(a)}
                        className={`rounded border px-1.5 py-0.5 text-[10px] truncate cursor-pointer ${
                          STATUS_AGENDAMENTO_CORES[a.status] || STATUS_AGENDAMENTO_CORES.Agendado
                        }`}
                        title={`${a.horaInicio || a.hora} • ${a.clienteNome} • ${a.regiao}`}
                      >
                        <strong>{a.horaInicio || a.hora}</strong> {a.clienteNome}
                      </div>
                    ))}
                    {itensDia.length > 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          setDataFiltro(diaIso);
                          setModoVisualizacao("dia");
                        }}
                        className="text-[10px] text-teal-700 font-bold"
                      >
                        +{itensDia.length - 3} mais
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {baixaAgendamento && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={confirmarBaixaSessao}
            className="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-4 text-xs shadow-lg max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b pb-2.5">
              <div>
                <h3 className="font-bold text-sm text-teal-900">
                  Baixa de Sessão — {baixaAgendamento.clienteNome}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {baixaAgendamento.sala || "SALA 01"} • {formatarDataBR(baixaAgendamento.data)} •{" "}
                  {baixaAgendamento.horaInicio || baixaAgendamento.hora}
                </p>
              </div>
              <button type="button" onClick={() => setBaixaAgendamento(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {erroBaixa && (
              <div className="bg-rose-50 border border-rose-300 text-rose-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold">
                {erroBaixa}
              </div>
            )}

            <div className="border rounded-xl p-3 bg-teal-50/50 border-teal-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-teal-950">Pacotes da cliente</span>
                {!clienteBaixa && (
                  <span className="text-[11px] text-amber-800 font-medium">
                    Ficha não vinculada — baixa ficará só na agenda
                  </span>
                )}
              </div>

              {pacotesClienteBaixa.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {pacotesClienteBaixa.map((pct) => {
                    const selecionado = (pacoteBaixaId || pacotesClienteBaixa[0]?.id) === pct.id;
                    return (
                      <button
                        key={pct.id}
                        type="button"
                        onClick={() => setPacoteBaixaId(pct.id)}
                        className={`text-left rounded-lg border p-2.5 transition ${
                          selecionado
                            ? "bg-white border-teal-600 ring-1 ring-teal-600"
                            : "bg-white/70 border-slate-200 hover:border-teal-300"
                        }`}
                      >
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-bold text-slate-800 truncate">
                            {pct.nome || pct.contrato?.plano || "Pacote"}
                          </span>
                          {selecionado && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-600 text-white">
                              Ativo p/ baixa
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1">
                          Compradas: <strong>{pct.compradas}</strong> • Usadas:{" "}
                          <strong>{pct.usadas}</strong> • Restam:{" "}
                          <strong className="text-teal-800">{pct.restantes}</strong>
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Validade: {formatarDataBR(pct.contrato?.validadeAte)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                clienteBaixa && (
                  <p className="text-[11px] text-slate-600">
                    Nenhum pacote encontrado na ficha desta cliente.
                  </p>
                )
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Fototipo</label>
                <select
                  value={fototipo}
                  onChange={(e) => setFototipo(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 bg-white"
                >
                  {["I", "II", "III", "IV", "V", "VI"].map((ft) => (
                    <option key={ft}>{ft}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Técnica / Atendente</label>
                <select
                  required
                  value={profissionalBaixa}
                  onChange={(e) => setProfissionalBaixa(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 bg-white"
                >
                  <option value="">Selecionar técnica...</option>
                  {opcoesTecnicas.map((nomeTec) => (
                    <option key={nomeTec} value={nomeTec}>
                      {nomeTec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Áreas, Energia, Pulsos e Abatimento</span>
                <button
                  type="button"
                  onClick={() => setAreasBaixaLista((prev) => [...prev, criarLinhaArea("", "", "", 1)])}
                  className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-300 text-teal-800 font-semibold"
                >
                  + Adicionar área
                </button>
              </div>

              {areasBaixaLista.map((item, idx) => (
                <div
                  key={item.id}
                  className="border rounded-xl p-3 bg-slate-50 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                >
                  <div className="sm:col-span-4 space-y-1">
                    <label className="font-semibold text-slate-600">Área {idx + 1}</label>
                    <input
                      required
                      value={item.area}
                      onChange={(e) =>
                        setAreasBaixaLista((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, area: e.target.value } : x))
                        )
                      }
                      placeholder="Ex.: Axilas"
                      className="w-full border rounded-lg px-2.5 py-1.5 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="font-semibold text-slate-600">Energia *</label>
                    <input
                      required
                      value={item.energia}
                      onChange={(e) => {
                        setErroBaixa("");
                        setAreasBaixaLista((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, energia: e.target.value } : x))
                        );
                      }}
                      placeholder="Ex.: 14 J/cm²"
                      className="w-full border rounded-lg px-2.5 py-1.5 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-semibold text-slate-600">Pulsos *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={item.pulsos}
                      onChange={(e) => {
                        setErroBaixa("");
                        setAreasBaixaLista((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, pulsos: e.target.value } : x))
                        );
                      }}
                      placeholder="0"
                      className="w-full border rounded-lg px-2.5 py-1.5 bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-semibold text-slate-600">Abater</label>
                    <input
                      type="number"
                      min="1"
                      value={item.sessoesAbater}
                      onChange={(e) =>
                        setAreasBaixaLista((prev) =>
                          prev.map((x) =>
                            x.id === item.id
                              ? { ...x, sessoesAbater: Math.max(1, Number(e.target.value) || 1) }
                              : x
                          )
                        )
                      }
                      className="w-full border rounded-lg px-2.5 py-1.5 bg-white font-bold text-teal-900"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    {areasBaixaLista.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setAreasBaixaLista((prev) => prev.filter((x) => x.id !== item.id))}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="Remover área"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
              <span className="font-semibold text-slate-700">
                Total a abater:{" "}
                <strong className="text-teal-800">
                  {areasBaixaLista.reduce((acc, x) => acc + (Number(x.sessoesAbater) || 1), 0)}{" "}
                  sessão(ões)
                </strong>
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setBaixaAgendamento(null)}
                  className="px-4 py-2 rounded-xl border font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoBaixa}
                  className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold"
                >
                  {salvandoBaixa ? "A abater..." : "Concluir e Abater Pacote"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ViewCaixa({ movimentacoes }) {
  const hoje = toIsoLocal(new Date());
  const [editandoId, setEditandoId] = useState(null);
  const [dataMov, setDataMov] = useState(hoje);
  const [tipo, setTipo] = useState("Entrada");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [salvando, setSalvando] = useState(false);

  const listaOrdenada = useMemo(() => {
    const arr = Array.isArray(movimentacoes) ? [...movimentacoes] : [];
    return arr.sort((a, b) => {
      const da = normalizarDataIso(a.data) || "";
      const dbData = normalizarDataIso(b.data) || "";
      if (da !== dbData) return da.localeCompare(dbData);
      return String(a.id || "").localeCompare(String(b.id || ""));
    });
  }, [movimentacoes]);

  const resumo = useMemo(() => {
    let entradas = 0;
    let saidas = 0;
    const linhasComSaldo = listaOrdenada.map((m) => {
      const anulado = Boolean(m.anulado) || m.status === "Anulado";
      const val = Number(m.valor) || 0;
      if (!anulado) {
        if (m.tipo === "Saída") saidas += val;
        else entradas += val;
      }
      return {
        ...m,
        anulado,
        saldoAcumulado: entradas - saidas,
      };
    });
    return {
      entradas,
      saidas,
      saldo: entradas - saidas,
      linhas: linhasComSaldo.reverse(),
    };
  }, [listaOrdenada]);

  const limparForm = () => {
    setEditandoId(null);
    setDataMov(hoje);
    setTipo("Entrada");
    setDescricao("");
    setValor("");
  };

  const iniciarEdicao = (m) => {
    setEditandoId(m.id);
    setDataMov(normalizarDataIso(m.data) || hoje);
    setTipo(m.tipo === "Saída" ? "Saída" : "Entrada");
    setDescricao(m.descricao || "");
    setValor(String(m.valor ?? ""));
  };

  const salvarMovimento = async (e) => {
    e.preventDefault();
    if (!descricao.trim()) return;
    setSalvando(true);
    try {
      const payload = {
        data: dataMov || hoje,
        tipo,
        descricao: descricao.trim(),
        valor: Number(valor) || 0,
      };
      if (editandoId) {
        await updateDoc(doc(db, "caixa", editandoId), {
          ...payload,
          atualizadoEm: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "caixa"), {
          ...payload,
          status: "Ativo",
          anulado: false,
          criadoEm: serverTimestamp(),
        });
      }
      limparForm();
    } finally {
      setSalvando(false);
    }
  };

  const alternarAnular = async (m) => {
    const novoAnulado = !Boolean(m.anulado || m.status === "Anulado");
    if (novoAnulado && !window.confirm(`Anular o lançamento "${m.descricao}"?`)) return;
    await updateDoc(doc(db, "caixa", m.id), {
      anulado: novoAnulado,
      status: novoAnulado ? "Anulado" : "Ativo",
      atualizadoEm: serverTimestamp(),
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
          <p className="text-emerald-800 font-semibold">Entradas</p>
          <p className="text-base font-bold text-emerald-950">{formatarBRL(resumo.entradas)}</p>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5">
          <p className="text-rose-800 font-semibold">Saídas</p>
          <p className="text-base font-bold text-rose-950">{formatarBRL(resumo.saidas)}</p>
        </div>
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3.5">
          <p className="text-teal-800 font-semibold">Saldo Atual</p>
          <p className="text-base font-bold text-teal-950">{formatarBRL(resumo.saldo)}</p>
        </div>
      </div>

      <form
        onSubmit={salvarMovimento}
        className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs"
      >
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Data</label>
          <input
            type="date"
            required
            value={dataMov}
            onChange={(e) => setDataMov(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 bg-white"
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Tipo</label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 bg-white"
          >
            <option>Entrada</option>
            <option>Saída</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Descrição</label>
          <input
            required
            placeholder="Descrição"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-600">Valor</label>
          <input
            type="number"
            step="0.01"
            required
            placeholder="Valor"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={salvando}
            className="flex-1 rounded-xl bg-teal-600 text-white font-bold py-2 px-3"
          >
            {salvando ? "Salvando..." : editandoId ? "Salvar" : "Lançar"}
          </button>
          {editandoId && (
            <button
              type="button"
              onClick={limparForm}
              className="rounded-xl border px-3 py-2 font-semibold text-slate-700"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border divide-y text-xs overflow-x-auto">
        {resumo.linhas.length === 0 ? (
          <p className="p-4 text-center text-slate-500">Nenhum movimento no caixa.</p>
        ) : (
          resumo.linhas.map((m) => (
            <div
              key={m.id}
              className={`p-3 flex flex-wrap items-center justify-between gap-3 ${
                m.anulado ? "bg-slate-50 text-slate-400" : ""
              }`}
            >
              <div className="min-w-[220px]">
                <span className="font-semibold text-slate-600 mr-2">
                  {formatarDataBR(m.data)}
                </span>
                <span className={m.anulado ? "line-through" : "font-medium text-slate-800"}>
                  {m.descricao}
                </span>
                <span className="ml-2 text-[11px] opacity-80">({m.tipo})</span>
                {m.anulado && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                    Anulado
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p
                    className={`font-bold ${
                      m.anulado
                        ? "line-through text-slate-400"
                        : m.tipo === "Saída"
                        ? "text-rose-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {m.tipo === "Saída" ? "- " : "+ "}
                    {formatarBRL(m.valor)}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Saldo: <strong>{formatarBRL(m.saldoAcumulado)}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => iniciarEdicao(m)}
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                  title="Editar lançamento"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => alternarAnular(m)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${
                    m.anulado
                      ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                      : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                  }`}
                >
                  {m.anulado ? "Reativar" : "Anular"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ViewRelatorios({ clientes }) {
  const hoje = toIsoLocal(new Date());
  const mesAtualIntervalo = obterIntervaloMesAtual();
  const [subAba, setSubAba] = useState("vendas");
  const [dataInicio, setDataInicio] = useState(mesAtualIntervalo.inicio);
  const [dataFim, setDataFim] = useState(mesAtualIntervalo.fim);
  const [presetPeriodo, setPresetPeriodo] = useState("mes_atual");
  const [buscaSessoes, setBuscaSessoes] = useState("");
  const [buscaPorCliente, setBuscaPorCliente] = useState("");
  const [buscaSemAgenda, setBuscaSemAgenda] = useState("");
  const [notas, setNotas] = useState({});
  const [acrescimosMes, setAcrescimosMes] = useState([]);
  const [vendasContratos, setVendasContratos] = useState([]);
  const [agendamentosRel, setAgendamentosRel] = useState([]);
  const [sessaoEditModal, setSessaoEditModal] = useState(null);
  const [salvandoSessaoEdit, setSalvandoSessaoEdit] = useState(false);

  useEffect(() => {
    const unsubA = onSnapshot(
      query(collection(db, "acrescimos_pacotes"), orderBy("criadoEm", "desc")),
      (s) => setAcrescimosMes(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubV = onSnapshot(
      query(collection(db, "vendas_contratos"), orderBy("criadoEm", "desc")),
      (s) => setVendasContratos(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubAg = onSnapshot(
      query(collection(db, "agendamentos"), orderBy("data", "asc")),
      (s) => setAgendamentosRel(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => {
      unsubA();
      unsubV();
      unsubAg();
    };
  }, []);

  const selecionarSubAbaRelatorio = (novaAba) => {
    setSubAba(novaAba);
    if (novaAba === "por_cliente") {
      setPresetPeriodo("clientes_dezembro");
      setDataInicio(DATA_INICIO_CLIENTES_PADRAO);
      setDataFim(hoje);
    }
  };

  const aplicarPreset = (preset) => {
    setPresetPeriodo(preset);
    if (preset === "hoje") {
      setDataInicio(hoje);
      setDataFim(hoje);
    } else if (preset === "mes_atual") {
      const iv = obterIntervaloMesAtual();
      setDataInicio(iv.inicio);
      setDataFim(iv.fim);
    } else if (preset === "mes_anterior") {
      const iv = obterIntervaloMesAnterior();
      setDataInicio(iv.inicio);
      setDataFim(iv.fim);
    }
  };

  const salvarEdicaoSessaoCliente = async (e) => {
    e.preventDefault();
    if (!sessaoEditModal) return;
    setSalvandoSessaoEdit(true);
    try {
      const { clienteId, pacoteId, sessaoIndex, form } = sessaoEditModal;
      const cli = clientes.find((c) => c.id === clienteId);
      if (!cli) return;

      const lista = obterPacotesCliente(cli);
      const alvoId = pacoteId || cli.pacoteAtivoId || lista[0]?.id || "pct-principal";

      const sessaoAtualizada = {
        ...(lista.find((p) => p.id === alvoId)?.sessoesRealizadas?.[sessaoIndex] || {}),
        data: normalizarDataIso(form.data) || form.data || "",
        regiao: (form.regiao || "").trim() || "Área",
        sala: (form.sala || "").trim() || "",
        pulsos: Number(form.pulsos) || 0,
        energia: (form.energia || "").trim(),
        fototipo: (form.fototipo || "").trim() || "III",
        profissional: (form.profissional || "").trim() || "",
        sessoesAbatidas: Math.max(1, Number(form.sessoesAbatidas) || 1),
      };

      const novaLista = lista.map((p) => {
        if (p.id !== alvoId) return p;
        const atuais = Array.isArray(p.sessoesRealizadas) ? [...p.sessoesRealizadas] : [];
        if (sessaoIndex >= 0 && sessaoIndex < atuais.length) {
          atuais[sessaoIndex] = sessaoAtualizada;
        } else {
          atuais.push(sessaoAtualizada);
        }
        return { ...p, sessoesRealizadas: atuais };
      });

      const pctAtivo = novaLista.find((p) => p.id === (cli.pacoteAtivoId || alvoId));

      await updateDoc(doc(db, "clientes", clienteId), {
        pacotesCliente: novaLista,
        sessoesRealizadas: pctAtivo?.sessoesRealizadas || cli.sessoesRealizadas || [],
        atualizadoEm: serverTimestamp(),
      });

      setSessaoEditModal(null);
      alert("Sessão corrigida com sucesso!");
    } finally {
      setSalvandoSessaoEdit(false);
    }
  };

  const vendasDoPeriodo = useMemo(
    () =>
      clientes
        .filter((c) => {
          const ct = c.contrato || {};
          const v = Math.max(
            0,
            (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0) -
              (Number(ct.desconto) || 0)
          );
          return (v > 0 || Boolean(ct.assinaturaContrato)) && dataNoIntervalo(ct.dataContrato, dataInicio, dataFim);
        })
        .map((c) => ({
          id: c.id,
          nome: c.nome || "",
          plano: c.contrato?.plano || "Pacote",
          data: c.contrato?.dataContrato,
          valorPago: Math.max(
            0,
            (Number(c.contrato?.numSessoes) || 0) * (Number(c.contrato?.valorUnitario) || 0) -
              (Number(c.contrato?.desconto) || 0)
          ),
          numeroNF: c.contrato?.numeroNF || "",
        }))
        .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
    [clientes, dataInicio, dataFim]
  );

  const sessoesAdicionadasDoPeriodo = useMemo(
    () =>
      acrescimosMes
        .filter((r) => {
          const dataRef = r.data || (r.mes ? `${r.mes}-01` : "");
          return dataNoIntervalo(dataRef, dataInicio, dataFim);
        })
        .sort((a, b) => (a.clienteNome || "").localeCompare(b.clienteNome || "", "pt-BR")),
    [acrescimosMes, dataInicio, dataFim]
  );

  const relatorioAreasPulsos = useMemo(() => {
    const termo = normalizarTexto(buscaSessoes);
    const temFiltroDatas = Boolean(dataInicio || dataFim);
    const itens = [];
    for (const c of clientes) {
      const pacotesCli = obterPacotesCliente(c);
      const sessoesVistas = new Set();
      const todasSessoes = [
        ...pacotesCli.flatMap((p) => (Array.isArray(p.sessoesRealizadas) ? p.sessoesRealizadas : [])),
        ...(Array.isArray(c.sessoesRealizadas) ? c.sessoesRealizadas : []),
      ];
      for (const s of todasSessoes) {
        if (!s) continue;
        const chaveUnica = s.id || `${s.data}-${s.regiao}-${s.pulsos}-${s.profissional}`;
        if (sessoesVistas.has(chaveUnica)) continue;
        sessoesVistas.add(chaveUnica);
        const regiao = s.regiao || "Área";
        const profissional = s.profissional || "-";
        const nomeCliente = c.nome || "";
        const bateTexto =
          !termo || normalizarTexto(`${nomeCliente} ${regiao} ${profissional}`).includes(termo);
        if (!bateTexto) continue;
        const dataSessao = normalizarDataIso(s.data);
        if (temFiltroDatas && !termo && !dataNoIntervalo(dataSessao, dataInicio, dataFim)) {
          continue;
        }
        itens.push({
          chave: `${c.id}-${chaveUnica}`,
          data: dataSessao || s.data || "",
          clienteNome: nomeCliente,
          regiao,
          pulsos: Number(s.pulsos) || 0,
          energia: s.energia || "-",
          fototipo: s.fototipo || "-",
          profissional,
        });
      }
    }
    return itens.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
  }, [clientes, dataInicio, dataFim, buscaSessoes]);

  const totalPulsosPeriodo = useMemo(
    () => relatorioAreasPulsos.reduce((acc, item) => acc + (Number(item.pulsos) || 0), 0),
    [relatorioAreasPulsos]
  );

  const mediaPulsosPeriodo = useMemo(() => {
    if (!relatorioAreasPulsos.length) return 0;
    return totalPulsosPeriodo / relatorioAreasPulsos.length;
  }, [relatorioAreasPulsos, totalPulsosPeriodo]);

  const comprasClientesNovos = useMemo(() => {
    const porId = new Set(clientes.map((c) => c.id));
    const porCpf = new Set(clientes.map((c) => soDigitos(c.cpf)).filter(Boolean));
    const clienteCriadoPorId = Object.fromEntries(
      clientes.map((c) => [c.id, timestampParaIso(c.criadoEm)])
    );

    const itens = [];
    for (const v of vendasContratos) {
      const dataVenda = normalizarDataIso(v.contrato?.dataContrato) || timestampParaIso(v.criadoEm);
      if (!dataNoIntervalo(dataVenda, dataInicio, dataFim)) continue;
      const cpfDig = soDigitos(v.cpf || v.contrato?.cpf);
      const naoEstaNaBase =
        (!v.clienteId || !porId.has(v.clienteId)) && (!cpfDig || !porCpf.has(cpfDig));
      const dataCriacaoCli = v.clienteId ? clienteCriadoPorId[v.clienteId] : "";
      const ehNovoContrato =
        naoEstaNaBase ||
        Boolean(v.contrato?.clienteNovo) ||
        (Boolean(dataCriacaoCli) && dataCriacaoCli === dataVenda);

      if (!ehNovoContrato) continue;

      itens.push({
        id: v.id,
        data: dataVenda,
        nome: v.clienteNome || "-",
        cpf: v.cpf || "-",
        plano: v.contrato?.plano || "Pacote",
        valor: Number(v.totalVenda) || 0,
        situacao: naoEstaNaBase ? "Não está na base" : "Cliente novo",
      });
    }

    if (itens.length === 0) {
      for (const c of clientes) {
        const ct = c.contrato || {};
        const dataCompra = normalizarDataIso(ct.dataContrato);
        if (!ct.clienteNovo || !dataNoIntervalo(dataCompra, dataInicio, dataFim)) continue;
        itens.push({
          id: `cli-${c.id}`,
          data: dataCompra,
          nome: c.nome || "-",
          cpf: c.cpf || "-",
          plano: ct.plano || "Pacote",
          valor: Math.max(
            0,
            (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0) -
              (Number(ct.desconto) || 0)
          ),
          situacao: "Cliente novo",
        });
      }
    }

    return itens.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
  }, [vendasContratos, clientes, dataInicio, dataFim]);

  const relatorioPorCliente = useMemo(() => {
    const termo = normalizarTexto(buscaPorCliente);
    const resultado = [];

    for (const c of clientes) {
      const nomeCliente = c.nome || "";
      const cpfCliente = c.cpf || "";
      const celularCliente = c.celular || "";

      if (
        termo &&
        !normalizarTexto(`${nomeCliente} ${cpfCliente} ${celularCliente}`).includes(termo)
      ) {
        continue;
      }

      const pacotesCli = obterPacotesCliente(c);
      const pacotesFiltrados = [];

      for (const pct of pacotesCli) {
        const ct = pct.contrato || {};
        const dataCompra = normalizarDataIso(ct.dataContrato || pct.criadoEm);
        const sessoesTodas = Array.isArray(pct.sessoesRealizadas) ? pct.sessoesRealizadas : [];

        const sessoesComIndice = sessoesTodas.map((s, idx) => ({ s, idx }));
        const sessoesNoPeriodo = sessoesComIndice.filter(({ s }) =>
          dataNoIntervalo(s?.data, dataInicio, dataFim)
        );
        const compraNoPeriodo = dataNoIntervalo(dataCompra, dataInicio, dataFim);

        if (!compraNoPeriodo && sessoesNoPeriodo.length === 0) continue;

        const compradas = Number(ct.numSessoes) || 0;
        const usadasTotal = sessoesTodas.reduce(
          (acc, s) => acc + (Number(s?.sessoesAbatidas) || 1),
          0
        );
        const valorTotal = Math.max(
          0,
          compradas * (Number(ct.valorUnitario) || 0) - (Number(ct.desconto) || 0)
        );

        pacotesFiltrados.push({
          id: pct.id,
          nome: pct.nome || ct.plano || "Pacote",
          servicos: ct.servicos || "-",
          dataCompra,
          validadeAte: ct.validadeAte || "",
          compradas,
          usadasTotal,
          restantes: Math.max(0, compradas - usadasTotal),
          valorTotal,
          numeroNF: ct.numeroNF || "",
          sessoes: sessoesNoPeriodo.sort((a, b) =>
            (normalizarDataIso(b.s?.data) || "").localeCompare(normalizarDataIso(a.s?.data) || "")
          ),
        });
      }

      if (pacotesFiltrados.length > 0) {
        resultado.push({
          id: c.id,
          nome: nomeCliente,
          cpf: cpfCliente,
          celular: celularCliente,
          pacotes: pacotesFiltrados,
        });
      }
    }

    return resultado.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [clientes, buscaPorCliente, dataInicio, dataFim]);

  const clientesSemAgendamento = useMemo(() => {
    const idsAgendados = new Set();
    const nomesAgendados = new Set();

    for (const ag of agendamentosRel) {
      if (ag.status === "Cancelado" || ag.status === "Concluído") continue;
      const dataAg = normalizarDataIso(ag.data);
      if (dataAg && dataAg < hoje) continue;
      if (ag.clienteId) idsAgendados.add(ag.clienteId);
      if (ag.clienteNome) nomesAgendados.add(normalizarTexto(ag.clienteNome));
    }

    const termo = normalizarTexto(buscaSemAgenda);
    const lista = [];

    for (const c of clientes) {
      const temAg =
        idsAgendados.has(c.id) || nomesAgendados.has(normalizarTexto(c.nome || ""));
      if (temAg) continue;

      const pacotesCli = obterPacotesCliente(c);
      const ativos = pacotesCli.filter((pct) => {
        const ct = pct.contrato || {};
        const compradas = Number(ct.numSessoes) || 0;
        const usadas = (pct.sessoesRealizadas || []).reduce(
          (acc, s) => acc + (Number(s?.sessoesAbatidas) || 1),
          0
        );
        return compradas > 0 && compradas - usadas > 0 && !isPlanoExpirado(ct.validadeAte);
      });

      if (!ativos.length) continue;

      const nome = c.nome || "";
      const cpf = c.cpf || "";
      const celular = c.celular || "";
      if (termo && !normalizarTexto(`${nome} ${cpf} ${celular}`).includes(termo)) continue;

      const resumoPacotes = ativos.map((pct) => {
        const ct = pct.contrato || {};
        const compradas = Number(ct.numSessoes) || 0;
        const usadas = (pct.sessoesRealizadas || []).reduce(
          (acc, s) => acc + (Number(s?.sessoesAbatidas) || 1),
          0
        );
        return {
          id: pct.id,
          nome: pct.nome || ct.plano || "Pacote",
          restantes: Math.max(0, compradas - usadas),
          compradas,
          validadeAte: ct.validadeAte || "",
        };
      });

      lista.push({
        id: c.id,
        nome,
        cpf,
        celular,
        pacotesAtivos: resumoPacotes,
      });
    }

    return lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [clientes, agendamentosRel, buscaSemAgenda, hoje]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border p-3.5 flex flex-wrap items-end justify-between gap-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {[
            ["hoje", "Hoje"],
            ["mes_atual", "Mês Atual"],
            ["mes_anterior", "Mês Anterior"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => aplicarPreset(id)}
              className={`px-3 py-1.5 rounded-lg font-bold border ${
                presetPeriodo === id
                  ? "bg-teal-600 text-white border-teal-700"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <label className="font-semibold text-slate-600 block">De</label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => {
                setPresetPeriodo("intervalo");
                setDataInicio(e.target.value);
              }}
              className="border rounded-lg px-2.5 py-1.5 bg-white"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600 block">Até</label>
            <input
              type="date"
              value={dataFim}
              onChange={(e) => {
                setPresetPeriodo("intervalo");
                setDataFim(e.target.value);
              }}
              className="border rounded-lg px-2.5 py-1.5 bg-white"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => selecionarSubAbaRelatorio("vendas")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "vendas" ? "bg-teal-600 text-white" : "bg-white border"
          }`}
        >
          Vendas (NF) ({vendasDoPeriodo.length})
        </button>
        <button
          onClick={() => selecionarSubAbaRelatorio("adicionadas")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "adicionadas" ? "bg-purple-700 text-white" : "bg-white border"
          }`}
        >
          Sessões Adicionadas (s/ Valor) ({sessoesAdicionadasDoPeriodo.length})
        </button>
        <button
          onClick={() => selecionarSubAbaRelatorio("areas_pulsos")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "areas_pulsos" ? "bg-sky-700 text-white" : "bg-white border"
          }`}
        >
          Áreas e Pulsos ({relatorioAreasPulsos.length})
        </button>
        <button
          onClick={() => selecionarSubAbaRelatorio("clientes_novos")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "clientes_novos" ? "bg-emerald-700 text-white" : "bg-white border"
          }`}
        >
          Clientes Novos (Compras) ({comprasClientesNovos.length})
        </button>
        <button
          onClick={() => selecionarSubAbaRelatorio("por_cliente")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "por_cliente" ? "bg-indigo-700 text-white" : "bg-white border"
          }`}
        >
          Clientes ({relatorioPorCliente.length})
        </button>
        <button
          onClick={() => selecionarSubAbaRelatorio("sem_agendamento")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "sem_agendamento" ? "bg-amber-700 text-white" : "bg-white border"
          }`}
        >
          Clientes s/ Agendamento ({clientesSemAgendamento.length})
        </button>
      </div>

      {subAba === "vendas" && (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-100 border-b">
                <th className="p-2.5">Data</th>
                <th className="p-2.5">Cliente</th>
                <th className="p-2.5">Plano</th>
                <th className="p-2.5">Valor</th>
                <th className="p-2.5">Nota Fiscal</th>
              </tr>
            </thead>
            <tbody>
              {vendasDoPeriodo.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    Nenhuma venda no período selecionado.
                  </td>
                </tr>
              ) : (
                vendasDoPeriodo.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="p-2.5">{formatarDataBR(v.data)}</td>
                    <td className="p-2.5 font-semibold">{v.nome}</td>
                    <td className="p-2.5">{v.plano}</td>
                    <td className="p-2.5 font-bold text-teal-800">{formatarBRL(v.valorPago)}</td>
                    <td className="p-2.5 flex gap-1.5">
                      <input
                        value={notas[v.id] !== undefined ? notas[v.id] : v.numeroNF}
                        onChange={(e) => setNotas((p) => ({ ...p, [v.id]: e.target.value }))}
                        className="border rounded px-2 py-1 w-28"
                        placeholder="Nº NF"
                      />
                      <button
                        onClick={() =>
                          updateDoc(doc(db, "clientes", v.id), {
                            "contrato.numeroNF": (notas[v.id] ?? v.numeroNF).trim(),
                          })
                        }
                        className="px-2.5 py-1 rounded bg-teal-600 text-white font-semibold"
                      >
                        Salvar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {subAba === "adicionadas" && (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-purple-50 border-b text-purple-950">
                <th className="p-2.5">Data</th>
                <th className="p-2.5">Nome</th>
                <th className="p-2.5">Área</th>
                <th className="p-2.5">Sessões Adicionadas</th>
                <th className="p-2.5">Observação</th>
              </tr>
            </thead>
            <tbody>
              {sessoesAdicionadasDoPeriodo.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    Nenhuma sessão adicionada sem valor neste período.
                  </td>
                </tr>
              ) : (
                sessoesAdicionadasDoPeriodo.map((r) => (
                  <tr key={r.id} className="border-b">
                    <td className="p-2.5">{formatarDataBR(r.data || r.mes)}</td>
                    <td className="p-2.5 font-semibold">{r.clienteNome}</td>
                    <td className="p-2.5">{r.area}</td>
                    <td className="p-2.5 font-bold text-purple-800">+{r.sessoesAdicionadas}</td>
                    <td className="p-2.5 text-slate-600">{r.observacao || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {subAba === "areas_pulsos" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={buscaSessoes}
                onChange={(e) => setBuscaSessoes(e.target.value)}
                placeholder="Filtrar por nome, área ou atendente..."
                className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-xs"
              />
            </div>
            <div className="bg-sky-50 border border-sky-200 text-sky-950 rounded-xl px-3.5 py-2 text-xs font-bold flex flex-wrap gap-3">
              <span>Total de sessões: {relatorioAreasPulsos.length}</span>
              <span>Total de pulsos: {totalPulsosPeriodo.toLocaleString("pt-BR")}</span>
              <span>
                Média de pulsos:{" "}
                {mediaPulsosPeriodo.toLocaleString("pt-BR", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl border overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-sky-50 border-b text-sky-950">
                  <th className="p-2.5">Data</th>
                  <th className="p-2.5">Cliente</th>
                  <th className="p-2.5">Área</th>
                  <th className="p-2.5">Pulsos</th>
                  <th className="p-2.5">Energia</th>
                  <th className="p-2.5">Fototipo</th>
                  <th className="p-2.5">Atendente</th>
                </tr>
              </thead>
              <tbody>
                {relatorioAreasPulsos.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-slate-500">
                      Nenhuma área/sessão registada para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  relatorioAreasPulsos.map((item) => (
                    <tr key={item.chave} className="border-b">
                      <td className="p-2.5">{formatarDataBR(item.data)}</td>
                      <td className="p-2.5 font-semibold">{item.clienteNome}</td>
                      <td className="p-2.5">{item.regiao}</td>
                      <td className="p-2.5 font-bold text-sky-900">
                        {item.pulsos.toLocaleString("pt-BR")}
                      </td>
                      <td className="p-2.5">{item.energia}</td>
                      <td className="p-2.5">{item.fototipo}</td>
                      <td className="p-2.5 font-medium">{item.profissional}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subAba === "clientes_novos" && (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-emerald-50 border-b text-emerald-950">
                <th className="p-2.5">Data</th>
                <th className="p-2.5">Cliente</th>
                <th className="p-2.5">CPF</th>
                <th className="p-2.5">Plano</th>
                <th className="p-2.5">Valor</th>
                <th className="p-2.5">Situação</th>
              </tr>
            </thead>
            <tbody>
              {comprasClientesNovos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-slate-500">
                    Nenhuma compra de cliente novo registada neste período.
                  </td>
                </tr>
              ) : (
                comprasClientesNovos.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2.5">{formatarDataBR(item.data)}</td>
                    <td className="p-2.5 font-semibold">{item.nome}</td>
                    <td className="p-2.5">{item.cpf}</td>
                    <td className="p-2.5">{item.plano}</td>
                    <td className="p-2.5 font-bold text-emerald-800">
                      {formatarBRL(item.valor)}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.situacao === "Não está na base"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-900"
                        }`}
                      >
                        {item.situacao}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {subAba === "por_cliente" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={buscaPorCliente}
              onChange={(e) => setBuscaPorCliente(e.target.value)}
              placeholder="Filtrar por nome da cliente, CPF ou celular (combina com o intervalo de datas)..."
              className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-xs"
            />
          </div>

          {relatorioPorCliente.length === 0 ? (
            <div className="bg-white rounded-xl border p-6 text-center text-xs text-slate-500">
              Nenhuma cliente encontrada com pacotes ou sessões para os filtros selecionados.
            </div>
          ) : (
            <div className="space-y-4">
              {relatorioPorCliente.map((cli) => (
                <div key={cli.id} className="bg-white rounded-2xl border overflow-hidden shadow-sm">
                  <div className="px-4 py-3 bg-indigo-50 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-sm text-indigo-950">{cli.nome}</span>
                      <span className="ml-2 text-indigo-800/80">
                        {cli.cpf || "Sem CPF"} {cli.celular ? `• ${cli.celular}` : ""}
                      </span>
                    </div>
                    <span className="font-bold text-indigo-900">
                      {cli.pacotes.length} pacote(s)
                    </span>
                  </div>

                  <div className="p-4 space-y-4">
                    {cli.pacotes.map((pct) => (
                      <div key={pct.id} className="border rounded-xl overflow-hidden text-xs">
                        <div className="px-3.5 py-2.5 bg-slate-50 border-b flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-800">{pct.nome}</p>
                            <p className="text-[11px] text-slate-600">
                              <strong>Áreas:</strong> {pct.servicos} •{" "}
                              <strong>Compra:</strong> {formatarDataBR(pct.dataCompra)} •{" "}
                              <strong>Validade:</strong> {formatarDataBR(pct.validadeAte)}
                              {pct.numeroNF ? ` • NF ${pct.numeroNF}` : ""}
                            </p>
                          </div>
                          <div className="text-right space-y-0.5">
                            <p className="font-bold text-teal-800">
                              {pct.usadasTotal}/{pct.compradas} sessões ({pct.restantes} rest.)
                            </p>
                            <p className="text-[11px] text-slate-600 font-semibold">
                              Valor: {formatarBRL(pct.valorTotal)}
                            </p>
                          </div>
                        </div>

                        {pct.sessoes.length === 0 ? (
                          <p className="p-3 text-[11px] text-slate-500">
                            Nenhuma sessão realizada registada neste pacote no período selecionado.
                          </p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-[11px] text-left">
                              <thead>
                                <tr className="bg-white border-b text-slate-500">
                                  <th className="p-2">Data</th>
                                  <th className="p-2">Área</th>
                                  <th className="p-2">Sala</th>
                                  <th className="p-2">Pulsos</th>
                                  <th className="p-2">Energia</th>
                                  <th className="p-2">Fototipo</th>
                                  <th className="p-2">Atendente</th>
                                  <th className="p-2">Abatidas</th>
                                  <th className="p-2 text-right">Corrigir</th>
                                </tr>
                              </thead>
                              <tbody>
                                {pct.sessoes.map(({ s, idx }) => (
                                  <tr key={s.id || idx} className="border-b last:border-b-0">
                                    <td className="p-2">{formatarDataBR(s.data)}</td>
                                    <td className="p-2 font-semibold">{s.regiao || "-"}</td>
                                    <td className="p-2">{s.sala || "-"}</td>
                                    <td className="p-2 font-bold text-sky-900">
                                      {Number(s.pulsos || 0).toLocaleString("pt-BR")}
                                    </td>
                                    <td className="p-2">{s.energia || "-"}</td>
                                    <td className="p-2">{s.fototipo || "-"}</td>
                                    <td className="p-2">{s.profissional || "-"}</td>
                                    <td className="p-2 font-bold text-teal-800">
                                      {Number(s.sessoesAbatidas) || 1}
                                    </td>
                                    <td className="p-2 text-right">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setSessaoEditModal({
                                            clienteId: cli.id,
                                            clienteNome: cli.nome,
                                            pacoteId: pct.id,
                                            pacoteNome: pct.nome,
                                            sessaoIndex: idx,
                                            form: {
                                              data: normalizarDataIso(s.data) || hoje,
                                              regiao: s.regiao || "",
                                              sala: s.sala || "",
                                              pulsos: String(s.pulsos ?? 0),
                                              energia: s.energia || "",
                                              fototipo: s.fototipo || "III",
                                              profissional: s.profissional || "",
                                              sessoesAbatidas: String(s.sessoesAbatidas ?? 1),
                                            },
                                          })
                                        }
                                        className="px-2 py-1 rounded bg-indigo-50 text-indigo-800 font-semibold hover:bg-indigo-100 inline-flex items-center gap-1"
                                        title="Corrigir sessão"
                                      >
                                        <Edit3 className="w-3 h-3" /> Editar
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subAba === "sem_agendamento" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={buscaSemAgenda}
              onChange={(e) => setBuscaSemAgenda(e.target.value)}
              placeholder="Filtrar clientes com pacote ativo e sem agendamento..."
              className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <div className="bg-white rounded-xl border overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-amber-50 border-b text-amber-950">
                  <th className="p-2.5">Cliente</th>
                  <th className="p-2.5">CPF / Celular</th>
                  <th className="p-2.5">Pacotes Ativos</th>
                  <th className="p-2.5 text-right">WhatsApp</th>
                </tr>
              </thead>
              <tbody>
                {clientesSemAgendamento.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-500">
                      Todas as clientes com pacote ativo já possuem agendamento.
                    </td>
                  </tr>
                ) : (
                  clientesSemAgendamento.map((cli) => {
                    const zapLink = formatarWhatsAppLink(
                      cli.celular,
                      `Olá ${cli.nome}! Notamos que seu pacote na BeFree Mamanguape ainda tem sessões disponíveis. Vamos agendar o seu próximo horário?`
                    );
                    return (
                      <tr key={cli.id} className="border-b">
                        <td className="p-2.5 font-semibold text-slate-900">{cli.nome}</td>
                        <td className="p-2.5 text-slate-600">
                          {cli.cpf || "Sem CPF"} {cli.celular ? `• ${cli.celular}` : ""}
                        </td>
                        <td className="p-2.5">
                          <div className="flex flex-wrap gap-1.5">
                            {cli.pacotesAtivos.map((pct) => (
                              <span
                                key={pct.id}
                                className="px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-900 text-[11px] font-semibold"
                              >
                                {pct.nome} • {pct.restantes}/{pct.compradas} rest.
                                {pct.validadeAte ? ` (val. ${formatarDataBR(pct.validadeAte)})` : ""}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-2.5 text-right">
                          {zapLink ? (
                            <button
                              type="button"
                              onClick={() => abrirWhatsAppMesmaAba(null, zapLink)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Chamar
                            </button>
                          ) : (
                            <span className="text-slate-400">Sem celular</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sessaoEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={salvarEdicaoSessaoCliente}
            className="bg-white w-full max-w-lg rounded-2xl p-5 space-y-3 text-xs shadow-lg"
          >
            <div className="flex justify-between items-center border-b pb-2.5">
              <div>
                <h3 className="font-bold text-sm text-indigo-950">
                  Corrigir Sessão — {sessaoEditModal.clienteNome}
                </h3>
                <p className="text-[11px] text-slate-500">{sessaoEditModal.pacoteNome}</p>
              </div>
              <button type="button" onClick={() => setSessaoEditModal(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Data</label>
                <input
                  type="date"
                  required
                  value={sessaoEditModal.form.data}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, data: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Área</label>
                <input
                  required
                  value={sessaoEditModal.form.regiao}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, regiao: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Sessões Abatidas</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={sessaoEditModal.form.sessoesAbatidas}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: {
                        ...prev.form,
                        sessoesAbatidas: Math.max(1, Number(e.target.value) || 1),
                      },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2 font-bold text-teal-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Pulsos</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={sessaoEditModal.form.pulsos}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, pulsos: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Energia</label>
                <input
                  value={sessaoEditModal.form.energia}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, energia: e.target.value },
                    }))
                  }
                  placeholder="Ex.: 14 J/cm²"
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Fototipo</label>
                <select
                  value={sessaoEditModal.form.fototipo}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, fototipo: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2 bg-white"
                >
                  {["I", "II", "III", "IV", "V", "VI"].map((ft) => (
                    <option key={ft}>{ft}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Sala</label>
                <input
                  value={sessaoEditModal.form.sala}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, sala: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Atendente</label>
                <input
                  value={sessaoEditModal.form.profissional}
                  onChange={(e) =>
                    setSessaoEditModal((prev) => ({
                      ...prev,
                      form: { ...prev.form, profissional: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setSessaoEditModal(null)}
                className="px-4 py-2 rounded-xl border font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvandoSessaoEdit}
                className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-bold"
              >
                {salvandoSessaoEdit ? "Salvando..." : "Salvar Correção"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [emailLogin, setEmailLogin] = useState("");
  const [senhaLogin, setSenhaLogin] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const params = new URLSearchParams(window.location.search);
  const [modoCliente, setModoCliente] = useState(params.get("modo") === "cliente");
  const [modoContratoId, setModoContratoId] = useState(params.get("modo") === "contrato" ? params.get("clienteId") || "" : "");
  const [enviadoPublico, setEnviadoPublico] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState("agenda");
  const [clientes, setClientes] = useState([]);
  const [pacotes, setPacotes] = useState([]);
  const [atendentes, setAtendentes] = useState([]);
  const [movimentacoesCaixa, setMovimentacoesCaixa] = useState([]);
  const [registrosMaquinas, setRegistrosMaquinas] = useState([]);
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [modalLinkAberto, setModalLinkAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formDados, setFormDados] = useState(criarFormularioVazio());
  const [salvando, setSalvando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const isAdmin = (user?.email || "").trim().toLowerCase() === EMAIL_ADMIN;

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setCarregandoAuth(false); }), []);
  useEffect(() => {
    if (!user && abaAtiva === "admin") setAbaAtiva("agenda");
    if (user && !isAdmin && abaAtiva === "admin") setAbaAtiva("agenda");
  }, [user, isAdmin, abaAtiva]);
  useEffect(() => {
    if (!user || modoCliente || modoContratoId) return;
    const unsubC = onSnapshot(query(collection(db, "clientes"), orderBy("criadoEm", "desc")), (s) => setClientes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubP = onSnapshot(query(collection(db, "pacotes"), orderBy("criadoEm", "desc")), (s) => setPacotes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubA = onSnapshot(query(collection(db, "atendentes"), orderBy("criadoEm", "desc")), (s) => setAtendentes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubX = onSnapshot(query(collection(db, "caixa"), orderBy("criadoEm", "desc")), (s) => setMovimentacoesCaixa(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubM = onSnapshot(query(collection(db, "maquinas"), orderBy("mes", "desc")), (s) => setRegistrosMaquinas(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { unsubC(); unsubP(); unsubA(); unsubX(); unsubM(); };
  }, [user, modoCliente, modoContratoId]);

  if (modoContratoId) return <PaginaPublicaContrato clienteId={modoContratoId} user={user} onVoltarCRM={() => { setModoContratoId(""); window.history.pushState({}, "", window.location.pathname); }} />;

  const cpfJaExiste = (cpf, ignorarId = null) => {
    const dig = soDigitos(cpf);
    return Boolean(dig) && clientes.some((c) => c.id !== ignorarId && soDigitos(c.cpf) === dig);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin("");
    try { await signInWithEmailAndPassword(auth, emailLogin, senhaLogin); } catch { setErroLogin("E-mail ou senha incorretos."); }
  };

  const linkPublico = `${window.location.origin}${window.location.pathname}?modo=cliente`;

  if (modoCliente) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-teal-800 text-center mb-4">Befree • Mamanguape</h1>
          {enviadoPublico ? <div className="bg-white rounded-2xl border p-8 text-center space-y-3"><CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" /><p className="font-bold">Ficha enviada!</p></div> : (
            <FormularioAnamnese dados={formDados} setDados={setFormDados} salvando={salvando} modoPublico={true} onSave={async () => {
              if (!formDados.nome || !formDados.celular) return;
              if (cpfJaExiste(formDados.cpf)) return alert("CPF já cadastrado.");
              setSalvando(true);
              try { await addDoc(collection(db, "clientes"), { ...formDados, anamneseStatus: "Preenchida pelo Cliente", criadoEm: serverTimestamp(), atualizadoEm: serverTimestamp() }); setEnviadoPublico(true); } finally { setSalvando(false); }
            }} />
          )}
          {user && <button onClick={() => setModoCliente(false)} className="fixed bottom-4 right-4 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5"><ArrowLeft className="w-4 h-4" /> Voltar</button>}
        </div>
      </div>
    );
  }

  if (carregandoAuth) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Carregando...</div>;
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white w-full max-w-sm rounded-2xl border p-7 space-y-4">
          <h1 className="text-xl font-bold text-teal-800 text-center">Befree CRM</h1>
          {erroLogin && <p className="text-xs text-rose-600">{erroLogin}</p>}
          <input type="email" required placeholder="E-mail" value={emailLogin} onChange={(e) => setEmailLogin(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
          <input type="password" required placeholder="Senha" value={senhaLogin} onChange={(e) => setSenhaLogin(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Entrar</button>
        </form>
      </div>
    );
  }

  const navItems = [
    { id: "agenda", label: "Agenda", icon: Calendar },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "contrato_venda", label: "Contrato e Venda", icon: FileText },
    { id: "acrescentar_pacote", label: "Acrescentar Pacote", icon: PackagePlus },
    { id: "maquinas", label: "Máquinas", icon: Cpu },
    { id: "caixa", label: "Caixa", icon: Wallet },
    { id: "relatorios", label: "Relatórios", icon: BarChart3 },
    ...(isAdmin ? [{ id: "admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  const clientesFiltrados = clientes.filter((c) => `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(busca.toLowerCase())).sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-20 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h1 className="text-lg font-bold text-teal-800">Befree • Mamanguape</h1><p className="text-[11px] text-slate-500">{user.email}</p></div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setModalLinkAberto(true)} className="px-3 py-2 rounded-xl border bg-teal-50 text-teal-800 text-xs font-semibold flex items-center gap-1"><Link2 className="w-4 h-4" /> Link Anamnese</button>
              <button onClick={() => { setEditandoId(null); setFormDados(criarFormularioVazio()); setModalAberto(true); }} className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"><Plus className="w-4 h-4" /> Novo Cliente</button>
              <button onClick={() => signOut(auth)} className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"><LogOut className="w-4 h-4" /></button>
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto pb-1">
            {navItems.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setAbaAtiva(id)} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${abaAtiva === id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"}`}><Icon className="w-4 h-4" /> {label}</button>)}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5">
        {abaAtiva === "agenda" && <ViewAgenda clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "contrato_venda" && <ViewContratoVenda clientes={clientes} pacotes={pacotes} />}
        {abaAtiva === "acrescentar_pacote" && <ViewAcrescentarPacote clientes={clientes} userEmail={user.email} />}
        {abaAtiva === "maquinas" && <ViewMaquinas registrosMaquinas={registrosMaquinas} />}
        {abaAtiva === "caixa" && <ViewCaixa movimentacoes={movimentacoesCaixa} />}
        {abaAtiva === "relatorios" && <ViewRelatorios clientes={clientes} />}
        {abaAtiva === "admin" && isAdmin && <ViewAdmin clientes={clientes} pacotes={pacotes} atendentes={atendentes} userEmail={user.email} />}
        {abaAtiva === "clientes" && (
          <div className="space-y-4">
            <div className="relative"><Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, CPF ou celular..." className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-sm" /></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clientesFiltrados.map((c) => {
                const pacotesCli = obterPacotesCliente(c);
                const ativo = obterPacoteAtivo(c);
                const expirado = isPlanoExpirado(ativo?.contrato?.validadeAte || c.contrato?.validadeAte);
                return (
                  <div key={c.id} className={`bg-white rounded-2xl border p-4 space-y-2 ${expirado ? "border-rose-300" : "border-slate-200"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-slate-800">{c.nome}</p>
                        <p className="text-xs text-slate-500">{c.cpf || "Sem CPF"} • {c.celular}</p>
                        {pacotesCli.length > 0 && (
                          <p className="text-[11px] text-teal-800 font-medium mt-1">
                            {pacotesCli.length} pacote(s) • Ativo: {ativo?.nome || ativo?.contrato?.plano || "Pacote"}
                          </p>
                        )}
                      </div>
                      {expirado && (
                        <button
                          onClick={() => prolongarValidadeNoFirebase(c.id, c.nome, ativo?.contrato?.validadeAte || c.contrato?.validadeAte)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold flex items-center gap-1"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" /> Prolongar
                        </button>
                      )}
                    </div>
                    <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                      <button onClick={() => { setEditandoId(c.id); setFormDados({ ...criarFormularioVazio(), ...c }); setModalAberto(true); }} className="p-1.5 rounded-lg bg-slate-100 text-slate-700"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => deleteDoc(doc(db, "clientes", c.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {modalAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-slate-50 w-full max-w-3xl rounded-2xl p-5 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center"><h2 className="font-bold text-slate-800">{editandoId ? "Editar Cliente" : "Novo Cliente"}</h2><button onClick={() => setModalAberto(false)}><X className="w-5 h-5" /></button></div>
            <FormularioAnamnese dados={formDados} setDados={setFormDados} salvando={salvando} onCancel={() => setModalAberto(false)} onSave={async () => {
              if (!formDados.nome || !formDados.celular) return;
              if (cpfJaExiste(formDados.cpf, editandoId)) return alert("CPF já cadastrado.");
              setSalvando(true);
              try {
                const payload = { ...formDados, anamneseStatus: formDados.assinatura ? "Preenchida" : formDados.anamneseStatus, atualizadoEm: serverTimestamp() };
                if (editandoId) await updateDoc(doc(db, "clientes", editandoId), payload);
                else await addDoc(collection(db, "clientes"), { ...payload, criadoEm: serverTimestamp() });
                setModalAberto(false);
              } finally { setSalvando(false); }
            }} />
          </div>
        </div>
      )}

      {modalLinkAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-bold text-sm">Link Público de Anamnese</h3><button onClick={() => setModalLinkAberto(false)}><X className="w-5 h-5" /></button></div>
            <div className="flex gap-2">
              <input readOnly value={linkPublico} className="flex-1 border rounded-lg px-3 py-2 text-xs bg-slate-50" />
              <button onClick={() => { navigator.clipboard.writeText(linkPublico); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }} className="px-3 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> {copiado ? "Copiado!" : "Copiar"}</button>
            </div>
            <button onClick={() => { setModalLinkAberto(false); setModoCliente(true); }} className="w-full py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5"><Eye className="w-4 h-4" /> Testar Anamnese</button>
          </div>
        </div>
      )}
    </div>
  );
}

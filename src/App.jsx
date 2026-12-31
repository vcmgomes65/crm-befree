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
  Merge,
  Cake,
  Store,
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
  "Buço", "Mento", "Face", "Axila", "Virilha", "Perianal", "Linha alba",
  "Meia perna", "Pernas completas", "Faixa de coxa", "Peito", "Aréola",
  "Abdômen", "Dorsal", "Lombar", "Nuca", "Glúteos", "Faixa glúteos", "Braço",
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

const FERIADOS_NACIONAIS_FIXOS = {
  "01-01": "Confraternização Universal",
  "04-21": "Tiradentes",
  "05-01": "Dia do Trabalho",
  "09-07": "Independência do Brasil",
  "10-12": "Nossa Senhora Aparecida",
  "11-02": "Finados",
  "11-15": "Proclamação da República",
  "11-20": "Consciência Negra",
  "12-25": "Natal",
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
  txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").toLowerCase().trim();
const deduplicarAgendamentosPorId = (lista = []) => {
  const mapa = new Map();
  for (const item of lista) {
    if (!item?.id) continue;
    mapa.set(item.id, item);
  }
  return Array.from(mapa.values());
};

const criarContratoVazio = () => ({
  plano: "", validadeAte: "", servicos: "", numSessoes: 0, valorUnitario: 99,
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

const chavePessoaCliente = (cliente) => {
  const cpfDig = soDigitos(cliente?.cpf || "");
  if (cpfDig.length >= 11) return `cpf:${cpfDig}`;
  const nomeNorm = normalizarTexto(cliente?.nome || "");
  const foneDig = soDigitos(cliente?.celular || "");
  if (nomeNorm && foneDig.length >= 8) return `nf:${nomeNorm}|${foneDig}`;
  if (nomeNorm) return `n:${nomeNorm}`;
  return `id:${cliente?.id || ""}`;
};

const consolidarClientesDuplicados = (lista = []) => {
  const grupos = new Map();
  const ordem = [];

  for (const c of lista) {
    if (!c?.id) continue;
    const chave = chavePessoaCliente(c);
    if (!grupos.has(chave)) {
      grupos.set(chave, []);
      ordem.push(chave);
    }
    grupos.get(chave).push(c);
  }

  return ordem.map((chave) => {
    const docsGrupo = grupos.get(chave);
    if (docsGrupo.length === 1) {
      const unico = docsGrupo[0];
      return { ...unico, idsMesclados: [unico.id] };
    }

    const principal = [...docsGrupo].sort((a, b) => {
      const pacA = obterPacotesCliente(a).length;
      const pacB = obterPacotesCliente(b).length;
      if (pacB !== pacA) return pacB - pacA;
      const cpfA = soDigitos(a.cpf).length;
      const cpfB = soDigitos(b.cpf).length;
      if (cpfB !== cpfA) return cpfB - cpfA;
      return String(a.id).localeCompare(String(b.id));
    })[0];

    const pacotesMap = new Map();
    for (const d of docsGrupo) {
      const listaPac = obterPacotesCliente(d);
      for (const pct of listaPac) {
        const keyPac = pct.id || `${pct.nome || "pct"}_${pct.contrato?.dataContrato || ""}`;
        if (!pacotesMap.has(keyPac)) {
          pacotesMap.set(keyPac, {
            ...pct,
            id: pct.id || keyPac,
            sessoesRealizadas: [...(pct.sessoesRealizadas || [])],
          });
        } else {
          const existente = pacotesMap.get(keyPac);
          const sessIds = new Set((existente.sessoesRealizadas || []).map((s, i) => s.id || `${s.data}_${s.regiao}_${i}`));
          for (const s of pct.sessoesRealizadas || []) {
            const sKey = s.id || `${s.data}_${s.regiao}`;
            if (!sessIds.has(sKey)) {
              existente.sessoesRealizadas.push(s);
              sessIds.add(sKey);
            }
          }
          if (!existente.contrato?.assinaturaContrato && pct.contrato?.assinaturaContrato) {
            existente.contrato = { ...existente.contrato, ...pct.contrato };
          }
        }
      }
    }

    const pacotesConsolidados = Array.from(pacotesMap.values());
    const ativo =
      pacotesConsolidados.find((p) => p.id === principal.pacoteAtivoId) ||
      pacotesConsolidados[0] ||
      null;

    return {
      ...principal,
      dataNasc: principal.dataNasc || docsGrupo.find((d) => d.dataNasc)?.dataNasc || "",
      cpf: principal.cpf || docsGrupo.find((d) => soDigitos(d.cpf).length >= 11)?.cpf || "",
      celular: principal.celular || docsGrupo.find((d) => soDigitos(d.celular).length >= 8)?.celular || "",
      email: principal.email || docsGrupo.find((d) => d.email)?.email || "",
      pacotesCliente: pacotesConsolidados,
      pacoteAtivoId: ativo?.id || principal.pacoteAtivoId || "",
      contrato: ativo?.contrato || principal.contrato || criarContratoVazio(),
      sessoesRealizadas: ativo?.sessoesRealizadas || principal.sessoesRealizadas || [],
      idsMesclados: docsGrupo.map((d) => d.id),
    };
  });
};

const obterPacoteAtivo = (cliente) => {
  const lista = obterPacotesCliente(cliente);
  if (!lista.length) return null;
  return lista.find((p) => p.id === cliente?.pacoteAtivoId) || lista[0];
};

const montarDocPublicoId = (clienteId, pacoteId = "") =>
  pacoteId ? `${clienteId}_${pacoteId}` : clienteId;

async function publicarContratoPublico(cliente, pacoteId, contratoObj) {
  if (!cliente?.id) return;
  const idPac = pacoteId || cliente.pacoteAtivoId || "pct-principal";
  const docId = montarDocPublicoId(cliente.id, idPac);
  const payloadContrato = { ...criarContratoVazio(), ...(contratoObj || {}), assinaturaEmpresa: ASSINATURA_EMPRESA_SVG };
  await setDoc(
    doc(db, "contratos_publicos", docId),
    {
      clienteId: cliente.id,
      pacoteId: idPac,
      clienteNome: cliente.nome || "",
      cpf: cliente.cpf || "",
      celular: cliente.celular || "",
      email: cliente.email || "",
      endereco: cliente.endereco || "",
      numero: cliente.numero || "",
      bairro: cliente.bairro || "",
      cidade: cliente.cidade || "",
      cep: cliente.cep || "",
      contrato: payloadContrato,
      assinado: Boolean(payloadContrato.assinaturaContrato),
      assinadoEm: payloadContrato.dataHoraAssinatura || "",
      atualizadoEm: serverTimestamp(),
    },
    { merge: true }
  );
}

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
const dataNoIntervalo = (dataIso, inicio, fim) => {
  const d = normalizarDataIso(dataIso);
  if (!d) return false;
  if (inicio && d < inicio) return false;
  if (fim && d > fim) return false;
  return true;
};

const tecnicaPadraoPorSala = (nomeSala) =>
  (nomeSala || "").includes("02") ? "IVANIA" : "HELOISA";

const normalizarTecnica = (nome) => {
  const limpo = (nome || "").trim();
  if (!limpo) return "";
  if (normalizarTexto(limpo) === "heloize") return "HELOISA";
  return limpo.toUpperCase();
};

const calcularPascoaIso = (ano) => {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return toIsoLocal(new Date(ano, mes - 1, dia));
};

const obterFeriadosDoAno = (ano) => {
  const mapa = {};
  for (const [mmdd, nome] of Object.entries(FERIADOS_NACIONAIS_FIXOS)) {
    mapa[`${ano}-${mmdd}`] = nome;
  }
  const pascoa = parseIsoLocal(calcularPascoaIso(ano));
  const carnaval = new Date(pascoa); carnaval.setDate(pascoa.getDate() - 47);
  const sextaSanta = new Date(pascoa); sextaSanta.setDate(pascoa.getDate() - 2);
  const corpusChristi = new Date(pascoa); corpusChristi.setDate(pascoa.getDate() + 60);

  mapa[toIsoLocal(carnaval)] = "Carnaval";
  mapa[toIsoLocal(sextaSanta)] = "Sexta-feira Santa";
  mapa[toIsoLocal(corpusChristi)] = "Corpus Christi";
  return mapa;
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
    ctx.beginPath(); ctx.moveTo(pos.x, pos.y);
    setDesenhando(true);
  };
  const mover = (e) => {
    if (!desenhando || disabled) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y); ctx.stroke();
  };
  const finalizar = () => {
    if (!desenhando) return;
    setDesenhando(false);
    onChange(canvasRef.current.toDataURL("image/png"));
  };

  return (
    <div className="space-y-1.5">
      <div className={`border-2 border-dashed rounded-xl overflow-hidden touch-none ${disabled ? "border-slate-200 bg-slate-100 opacity-60" : "border-slate-300 bg-white"}`}>
        <canvas
          ref={canvasRef} width={600} height={160}
          className={`w-full h-36 ${disabled ? "cursor-not-allowed" : "cursor-crosshair"}`}
          onMouseDown={iniciar} onMouseMove={mover} onMouseUp={finalizar} onMouseLeave={finalizar}
          onTouchStart={iniciar} onTouchMove={mover} onTouchEnd={finalizar}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-500">
        <span>{disabled ? "Marque o aceite abaixo para liberar a assinatura" : "Assine acima"}</span>
        {!disabled && <button type="button" onClick={() => onChange("")} className="text-rose-600 font-medium">Limpar</button>}
      </div>
    </div>
  );
}

function ContratoIntegralDocumento({
  cliente, contrato, onChangeContrato, onSave, salvando,
  tituloBotao = "Salvar Contrato e Venda", somenteLeituraEAssinatura = false,
  ocultarControlesAposAssinatura = false, pacoteId = "",
}) {
  const [copiadoLink, setCopiadoLink] = useState(false);

  const numSessoes = Math.max(0, Number(contrato.numSessoes) || 0);
  const valorUnitario = contrato.valorUnitario === "" || contrato.valorUnitario == null ? 99 : Math.max(0, Number(contrato.valorUnitario) || 0);
  const desconto = Math.max(0, Number(contrato.desconto) || 0);
  const parcelas = Math.max(1, Number(contrato.parcelas) || 1);
  const subtotal = numSessoes * valorUnitario;
  const totalFinal = Math.max(0, subtotal - desconto);
  const valorParcela = totalFinal / parcelas;
  const jaAssinado = Boolean(contrato.assinaturaContrato);
  const podeAssinar = Boolean(contrato.aceiteTermos) && !ocultarControlesAposAssinatura;
  const linkContrato = cliente?.id
    ? `${window.location.origin}${window.location.pathname}?modo=contrato&clienteId=${cliente.id}${pacoteId ? `&pacoteId=${encodeURIComponent(pacoteId)}` : ""}`
    : "";

  const enderecoCliente = [
    cliente?.endereco,
    cliente?.numero ? `nº ${cliente.numero}` : "",
    cliente?.bairro, cliente?.cidade, cliente?.cep,
  ].filter(Boolean).join(", ");

  const textoAssinado = [
    "CONTRATO ASSINADO — BEFREE DEPILAÇÃO A LASER LTDA",
    `Contratante: ${cliente?.nome || "-"} | CPF: ${cliente?.cpf || "-"}`,
    `Plano: ${contrato.plano || "-"} | Sessões: ${numSessoes}`,
    `Serviços: ${contrato.servicos || "-"}`,
    `Total: ${formatarBRL(totalFinal)} | Pagamento: ${contrato.formaPagamento} (${parcelas}x de ${formatarBRL(valorParcela)})`,
    `Validade: ${formatarDataBR(contrato.validadeAte)}`,
    `Assinado em: ${contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR")}`,
    linkContrato ? `Link do contrato: ${linkContrato}` : "",
  ].filter(Boolean).join("\n");

  const prepararEnvioLink = async () => {
    if (cliente?.id && auth.currentUser) {
      try {
        await publicarContratoPublico(cliente, pacoteId, contrato);
      } catch {
        // Mantém abertura do link mesmo se já estiver publicado
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-300 p-4 sm:p-7 text-xs text-slate-800 space-y-5 shadow-sm min-w-0 break-words print:border-0 print:shadow-none">
      <div className="text-center border-b pb-4 space-y-1">
        <h2 className="font-bold text-base uppercase tracking-wide">Contrato de Prestação de Serviços Estéticos</h2>
        <p className="font-semibold text-teal-800 text-sm">Depilação por Luz Intensa Pulsada (IPL) — Instrumento Integral (16 Cláusulas)</p>
      </div>

      <div className="space-y-2 leading-relaxed border rounded-xl p-4 bg-white">
        <p className="font-bold uppercase text-[11px] text-slate-900">Qualificação das Partes</p>
        <p><strong>CONTRATADA:</strong> BEFREE DEPILAÇÃO A LASER LTDA, CNPJ nº 69.239.904/0001-70, Av. Getúlio Vargas, nº 198, Centro, Mamanguape/PB, CEP 58280-000.</p>
        <p>
          <strong>CONTRATANTE:</strong> {cliente?.nome || "________________"} — <strong>CPF:</strong> {cliente?.cpf || "________________"}
          <br />
          <strong>Endereço:</strong> {enderecoCliente || "________________"} — <strong>Tel./WhatsApp:</strong> {cliente?.celular || "________________"}
        </p>
      </div>

      <div className="bg-slate-50 border rounded-xl p-4 space-y-1">
        <p>
          <strong>Plano:</strong> {contrato.plano || "-"} | <strong>Sessões:</strong> {numSessoes} | <strong>Data:</strong> {formatarDataBR(contrato.dataContrato)} | <strong>Validade:</strong> {formatarDataBR(contrato.validadeAte)} | <strong>NF:</strong> {contrato.numeroNF || "-"}
        </p>
        <p><strong>Serviços:</strong> {contrato.servicos || "-"}</p>
        <p>
          <strong>Subtotal:</strong> {formatarBRL(subtotal)} | <strong>Desconto:</strong> {formatarBRL(desconto)} | <strong>Total:</strong> {formatarBRL(totalFinal)} | <strong>Pagamento:</strong> {contrato.formaPagamento} ({parcelas}x de {formatarBRL(valorParcela)})
        </p>
      </div>

      <div className="space-y-3 border rounded-xl p-4 bg-slate-50/60 text-[11.5px] leading-relaxed print:border-0 print:p-0">
        {CLAUSULAS_CONTRATO.map(([titulo, texto]) => (
          <p key={titulo} className="break-inside-avoid"><strong>{titulo} –</strong> {texto}</p>
        ))}
      </div>

      {!ocultarControlesAposAssinatura && (
        <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer print:hidden">
          <input
            type="checkbox" checked={Boolean(contrato.aceiteTermos)}
            onChange={(e) => {
              const marcado = e.target.checked;
              onChangeContrato?.("leuContratoIntegra", marcado);
              onChangeContrato?.("aceiteTermos", marcado);
              onChangeContrato?.("dataHoraAssinatura", marcado ? contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR") : "");
            }}
            className="mt-0.5 accent-teal-600 shrink-0"
          />
          <span className="text-[11px] text-teal-950 font-medium">Declaro que li o contrato na íntegra e que as informações da anamnese são verdadeiras.</span>
        </label>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border rounded-xl p-3 bg-slate-50 space-y-2 min-w-0">
          <p className="font-semibold text-xs">Assinatura da Empresa (Fixa)</p>
          <img src={contrato.assinaturaEmpresa || ASSINATURA_EMPRESA_SVG} alt="Assinatura Befree" onError={handleAssinaturaFallback} className="w-full h-28 object-contain bg-white border rounded-lg" />
        </div>
        <div className="space-y-2 min-w-0">
          <p className="font-semibold text-xs">Assinatura do Contratante ({cliente?.nome || "Cliente"})</p>
          {ocultarControlesAposAssinatura && jaAssinado ? (
            <div className="border rounded-xl p-3 bg-slate-50 space-y-1.5">
              <img src={contrato.assinaturaContrato} alt="Assinatura do Contratante" className="w-full h-28 object-contain bg-white border rounded-lg" />
              {contrato.dataHoraAssinatura && (
                <p className="text-[11px] text-slate-600">Assinado em: {contrato.dataHoraAssinatura}</p>
              )}
            </div>
          ) : (
            <SignaturePad value={contrato.assinaturaContrato} disabled={!podeAssinar} onChange={(sig) => onChangeContrato?.("assinaturaContrato", sig)} />
          )}
        </div>
      </div>

      {!ocultarControlesAposAssinatura && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t print:hidden">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5"><Printer className="w-4 h-4" /> PDF</button>
            {linkContrato && (
              <button
                type="button"
                onClick={async () => {
                  await prepararEnvioLink();
                  navigator.clipboard.writeText(linkContrato);
                  setCopiadoLink(true);
                  setTimeout(() => setCopiadoLink(false), 2000);
                }}
                className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5"
              >
                <Copy className="w-4 h-4" /> {copiadoLink ? "Copiado!" : "Copiar Link"}
              </button>
            )}
            {linkContrato && cliente?.celular && (
              <button
                type="button"
                onClick={async () => {
                  await prepararEnvioLink();
                  abrirWhatsAppMesmaAba(null, formatarWhatsAppLink(cliente.celular, `Olá ${cliente.nome}! Segue o contrato:\n${linkContrato}`));
                }}
                className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> WhatsApp
              </button>
            )}
            {contrato.assinaturaContrato && cliente?.email && (
              <a href={formatarEmailLink(cliente.email, "Contrato Assinado — Befree Mamanguape", textoAssinado)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5"><Mail className="w-4 h-4" /> E-mail</a>
            )}
          </div>
          {onSave && (
            <button type="button" disabled={salvando || (!somenteLeituraEAssinatura && !cliente?.id) || (Boolean(contrato.assinaturaContrato) && !podeAssinar)} onClick={onSave} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold disabled:opacity-50 flex items-center gap-1.5">
              <Save className="w-4 h-4" /> {salvando ? "Salvando..." : tituloBotao}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function PaginaPublicaContrato({ clienteId, pacoteId = "", onVoltarCRM, user }) {
  const [cliente, setCliente] = useState(null);
  const [docPublicoId, setDocPublicoId] = useState("");
  const [alvoPacoteId, setAlvoPacoteId] = useState(pacoteId || "");
  const [contrato, setContrato] = useState(criarContratoVazio());
  const [salvando, setSalvando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [erroContrato, setErroContrato] = useState("");

  useEffect(() => {
    let ativo = true;
    (async () => {
      if (!clienteId) {
        if (ativo) setErroContrato("Link de contrato inválido.");
        return;
      }
      try {
        const candidatos = pacoteId
          ? [montarDocPublicoId(clienteId, pacoteId), clienteId]
          : [clienteId];
        let snapPub = null;
        let idEncontrado = "";

        for (const cand of candidatos) {
          const s = await getDoc(doc(db, "contratos_publicos", cand));
          if (s.exists()) {
            snapPub = s;
            idEncontrado = s.id;
            break;
          }
        }

        if (snapPub) {
          const pub = snapPub.data();
          if (!ativo) return;
          setDocPublicoId(idEncontrado);
          setAlvoPacoteId(pub.pacoteId || pacoteId || "pct-principal");
          setCliente({
            id: pub.clienteId || clienteId,
            nome: pub.clienteNome || "",
            cpf: pub.cpf || "",
            celular: pub.celular || "",
            email: pub.email || "",
            endereco: pub.endereco || "",
            numero: pub.numero || "",
            bairro: pub.bairro || "",
            cidade: pub.cidade || "",
            cep: pub.cep || "",
          });
          const ct = pub.contrato || {};
          setContrato({ ...criarContratoVazio(), ...ct, assinaturaEmpresa: ASSINATURA_EMPRESA_SVG });
          if (pub.assinado || ct.assinaturaContrato) setConcluido(true);
          return;
        }

        if (auth.currentUser) {
          const snapCli = await getDoc(doc(db, "clientes", clienteId));
          if (snapCli.exists()) {
            const data = { id: snapCli.id, ...snapCli.data() };
            const lista = obterPacotesCliente(data);
            const escolhido = (pacoteId && lista.find((p) => p.id === pacoteId)) || obterPacoteAtivo(data);
            const idFinal = escolhido?.id || data.pacoteAtivoId || lista[0]?.id || "pct-principal";
            const ct = escolhido?.contrato || data.contrato || {};
            if (!ativo) return;
            setCliente(data);
            setAlvoPacoteId(idFinal);
            setDocPublicoId(montarDocPublicoId(clienteId, idFinal));
            setContrato({ ...criarContratoVazio(), ...ct, assinaturaEmpresa: ASSINATURA_EMPRESA_SVG });
            if (ct.assinaturaContrato) setConcluido(true);
            return;
          }
        }

        if (ativo) {
          setErroContrato("Contrato não encontrado ou ainda não publicado para assinatura externa.");
        }
      } catch (err) {
        if (!ativo) return;
        setErroContrato(
          err?.code === "permission-denied"
            ? "Sem permissão para abrir este contrato no celular. Verifique as regras do Firestore."
            : "Não foi possível carregar o contrato. Tente novamente."
        );
      }
    })();
    return () => {
      ativo = false;
    };
  }, [clienteId, pacoteId]);

  if (erroContrato) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="bg-white border rounded-2xl p-6 max-w-md text-center space-y-2 text-sm">
          <p className="font-bold text-rose-700">Erro ao abrir contrato</p>
          <p className="text-slate-600">{erroContrato}</p>
        </div>
      </div>
    );
  }

  if (!cliente) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Carregando contrato...</div>;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-4">
        {concluido && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 text-center text-sm font-bold text-emerald-900">
            Contrato assinado
          </div>
        )}
        <ContratoIntegralDocumento
          cliente={cliente}
          contrato={contrato}
          pacoteId={alvoPacoteId}
          onChangeContrato={(k, v) => setContrato((p) => ({ ...p, [k]: v }))}
          salvando={salvando}
          tituloBotao="Assinar Contrato"
          somenteLeituraEAssinatura={true}
          ocultarControlesAposAssinatura={concluido}
          onSave={async () => {
            if (!contrato.aceiteTermos || !contrato.assinaturaContrato) return alert("Marque o aceite e assine.");
            setSalvando(true);
            try {
              const dataHora = new Date().toLocaleString("pt-BR");
              const atualizado = {
                ...contrato,
                assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
                leuContratoIntegra: true,
                dataHoraAssinatura: dataHora,
              };
              const idFinal = alvoPacoteId || pacoteId || "pct-principal";
              const targetDocId = docPublicoId || montarDocPublicoId(clienteId, idFinal);

              await updateDoc(doc(db, "contratos_publicos", targetDocId), {
                contrato: atualizado,
                assinado: true,
                assinadoEm: dataHora,
                atualizadoEm: serverTimestamp(),
              });

              if (auth.currentUser) {
                const snapCli = await getDoc(doc(db, "clientes", clienteId));
                if (snapCli.exists()) {
                  const dataCli = { id: snapCli.id, ...snapCli.data() };
                  const lista = obterPacotesCliente(dataCli);
                  const novaLista = lista.length
                    ? lista.map((p) => (p.id === idFinal ? { ...p, contrato: atualizado } : p))
                    : [{ id: idFinal, nome: atualizado.plano || "Pacote", contrato: atualizado, sessoesRealizadas: dataCli.sessoesRealizadas || [] }];
                  await updateDoc(doc(db, "clientes", clienteId), {
                    contrato: atualizado,
                    pacotesCliente: novaLista,
                    pacoteAtivoId: idFinal,
                    contratoAssinado: true,
                    contratoAssinadoEm: dataHora,
                    crmStatus: "Fechado",
                    atualizadoEm: serverTimestamp(),
                  });
                }
              }

              setContrato(atualizado);
              setConcluido(true);
            } finally {
              setSalvando(false);
            }
          }}
        />
        {user && (
          <button onClick={onVoltarCRM} className="fixed bottom-4 right-4 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 print:hidden">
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
  const [cancelandoVendaId, setCancelandoVendaId] = useState("");
  const [historicoVendas, setHistoricoVendas] = useState([]);

  useEffect(() => onSnapshot(query(collection(db, "vendas_contratos"), orderBy("criadoEm", "desc")), (s) => setHistoricoVendas(s.docs.map((d) => ({ id: d.id, ...d.data() })))), []);

  const clientesFiltrados = useMemo(
    () => [...clientes].sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR")).filter((c) => !buscaCli.trim() || `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(buscaCli.toLowerCase())),
    [clientes, buscaCli]
  );

  useEffect(() => {
    if (clientesFiltrados.length && !clientesFiltrados.some((c) => c.id === clienteId)) setClienteId(clientesFiltrados[0].id);
  }, [clientesFiltrados, clienteId]);

  const clienteSelecionado = clientes.find((c) => c.id === clienteId) || null;
  const pacotesDoCliente = useMemo(() => (clienteSelecionado ? obterPacotesCliente(clienteSelecionado) : []), [clienteSelecionado]);
  const [pacoteSelecionadoId, setPacoteSelecionadoId] = useState("");

  useEffect(() => {
    if (!clienteSelecionado) return;
    const ativo = obterPacoteAtivo(clienteSelecionado);
    setPacoteSelecionadoId(ativo?.id || "novo");
    setContrato({ ...criarContratoVazio(), ...(ativo?.contrato || clienteSelecionado.contrato || {}), assinaturaEmpresa: ASSINATURA_EMPRESA_SVG });
  }, [clienteId]); // eslint-disable-line react-hooks/exhaustive-deps

  const atualizarContrato = (k, v) => setContrato((p) => ({ ...p, [k]: v }));

  const numSessoes = Math.max(0, Number(contrato.numSessoes) || 0);
  const valorUnitario = contrato.valorUnitario === "" || contrato.valorUnitario == null ? 99 : Math.max(0, Number(contrato.valorUnitario) || 0);
  const desconto = Math.max(0, Number(contrato.desconto) || 0);
  const totalCalculado = Math.max(0, numSessoes * valorUnitario - desconto);

  const cancelarVendaAntesAssinatura = async (venda) => {
    if (!venda?.id || cancelandoVendaId) return;
    if (venda.contrato?.assinaturaContrato) {
      return alert("Este contrato já foi assinado pela cliente e não pode ser cancelado por aqui.");
    }
    if (!window.confirm(`Cancelar a venda de ${venda.clienteNome} (${venda.contrato?.plano || "Pacote"}) antes de enviar para assinatura?`)) {
      return;
    }
    setCancelandoVendaId(venda.id);
    try {
      await deleteDoc(doc(db, "vendas_contratos", venda.id));
      const cli = clientes.find((c) => c.id === venda.clienteId);
      if (cli && venda.pacoteId) {
        await deleteDoc(doc(db, "contratos_publicos", montarDocPublicoId(cli.id, venda.pacoteId))).catch(() => {});
        const listaAtual = obterPacotesCliente(cli);
        const alvo = listaAtual.find((p) => p.id === venda.pacoteId);
        if (alvo && !alvo.contrato?.assinaturaContrato) {
          const restante = listaAtual.filter((p) => p.id !== venda.pacoteId);
          const proximoAtivo = restante[0] || null;
          await updateDoc(doc(db, "clientes", cli.id), {
            pacotesCliente: restante,
            pacoteAtivoId: proximoAtivo?.id || "",
            contrato: proximoAtivo?.contrato || criarContratoVazio(),
            atualizadoEm: serverTimestamp(),
          });
        }
      }
      alert("Venda cancelada.");
    } finally {
      setCancelandoVendaId("");
    }
  };

  return (
    <div className="space-y-5 min-w-0">
      <div className="bg-white rounded-2xl border p-4 sm:p-5 space-y-4 shadow-sm min-w-0 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-teal-800">Contrato e Venda</h2>
          <button type="button" onClick={() => { setPacoteSelecionadoId("novo"); setContrato({ ...criarContratoVazio(), dataContrato: toIsoLocal(new Date()), assinaturaEmpresa: ASSINATURA_EMPRESA_SVG }); }} className="px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" /> Nova Venda
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Buscar cliente</label>
            <input placeholder="Nome, CPF ou celular..." value={buscaCli} onChange={(e) => setBuscaCli(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Cliente selecionado</label>
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-white">
              {clientesFiltrados.map((c) => <option key={c.id} value={c.id}>{c.nome} {c.cpf ? `• ${c.cpf}` : ""}</option>)}
            </select>
          </div>
        </div>

        {clienteSelecionado && (
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600 text-xs">Pacote do cliente</label>
            <select value={pacoteSelecionadoId} onChange={(e) => {
              setPacoteSelecionadoId(e.target.value);
              const alvo = pacotesDoCliente.find((p) => p.id === e.target.value);
              setContrato({ ...criarContratoVazio(), ...(alvo?.contrato || {}), assinaturaEmpresa: ASSINATURA_EMPRESA_SVG });
            }} className="w-full border rounded-lg px-3 py-2 bg-slate-50 text-xs">
              {pacotesDoCliente.map((p) => <option key={p.id} value={p.id}>{p.nome || p.contrato?.plano || "Pacote"}</option>)}
              <option value="novo">+ Novo Pacote</option>
            </select>
          </div>
        )}

        {pacotes.length > 0 && (
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600 text-xs">Modelo de pacote</label>
            <select defaultValue="" onChange={(e) => {
              const p = pacotes.find((x) => x.id === e.target.value);
              if (p) setContrato((prev) => ({ ...prev, plano: p.nome || "", servicos: p.servicos || "", numSessoes: Number(p.numSessoes) || 1, valorUnitario: Number(p.valorUnitario) || 99 }));
            }} className="w-full border border-teal-300 bg-teal-50/60 rounded-lg px-3 py-2 text-xs">
              <option value="">— Preencher com pacote —</option>
              {pacotes.map((p) => <option key={p.id} value={p.id}>{p.nome} ({p.numSessoes} sessões • {formatarBRL(p.valorUnitario)})</option>)}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Plano</label>
            <input placeholder="Ex.: Pass2" value={contrato.plano} onChange={(e) => atualizarContrato("plano", e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Data do Contrato</label>
            <input type="date" value={contrato.dataContrato} onChange={(e) => atualizarContrato("dataContrato", e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Validade Até</label>
            <input type="date" value={contrato.validadeAte} onChange={(e) => atualizarContrato("validadeAte", e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>

          <div className="sm:col-span-3 space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Serviços / Regiões</label>
            <input placeholder="Ex.: Axila, perianal" value={contrato.servicos} onChange={(e) => atualizarContrato("servicos", e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>

          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Nº de Sessões</label>
            <input type="number" min="0" value={contrato.numSessoes} onChange={(e) => atualizarContrato("numSessoes", e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Valor por Sessão (R$)</label>
            <input type="number" min="0" step="0.01" value={contrato.valorUnitario} onChange={(e) => atualizarContrato("valorUnitario", e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Desconto (R$)</label>
            <input type="number" min="0" step="0.01" value={contrato.desconto} onChange={(e) => atualizarContrato("desconto", e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))} className="w-full border rounded-lg px-3 py-2" />
          </div>

          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Forma de Pagamento</label>
            <select value={contrato.formaPagamento} onChange={(e) => atualizarContrato("formaPagamento", e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-white">{FORMAS_PAGAMENTO.map((fp) => <option key={fp}>{fp}</option>)}</select>
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Parcelas</label>
            <input type="number" min="1" value={contrato.parcelas} onChange={(e) => atualizarContrato("parcelas", e.target.value === "" ? 1 : Math.max(1, Number(e.target.value)))} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="space-y-1 min-w-0">
            <label className="block font-semibold text-slate-600">Nº Nota Fiscal</label>
            <input placeholder="Opcional" value={contrato.numeroNF || ""} onChange={(e) => atualizarContrato("numeroNF", e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
        </div>

        <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-teal-900">
            Resumo: {numSessoes} sessões × {formatarBRL(valorUnitario)} − desc. {formatarBRL(desconto)}
          </span>
          <span className="font-bold text-sm text-teal-950">Total: {formatarBRL(totalCalculado)}</span>
        </div>
      </div>

      <ContratoIntegralDocumento
        cliente={clienteSelecionado}
        contrato={contrato}
        pacoteId={pacoteSelecionadoId && pacoteSelecionadoId !== "novo" ? pacoteSelecionadoId : ""}
        onChangeContrato={atualizarContrato}
        salvando={salvando}
        onSave={async () => {
          if (!clienteSelecionado) return;
          setSalvando(true);
          try {
            const idFinal = pacoteSelecionadoId && pacoteSelecionadoId !== "novo" ? pacoteSelecionadoId : `pct-${Date.now()}`;
            const payloadContrato = { ...contrato, numSessoes, valorUnitario, desconto, assinaturaEmpresa: ASSINATURA_EMPRESA_SVG };
            const listaAtual = obterPacotesCliente(clienteSelecionado);
            const novaLista = listaAtual.some((p) => p.id === idFinal)
              ? listaAtual.map((p) => (p.id === idFinal ? { ...p, nome: payloadContrato.plano || p.nome, contrato: payloadContrato } : p))
              : [{ id: idFinal, nome: payloadContrato.plano || "Novo Pacote", contrato: payloadContrato, sessoesRealizadas: [], criadoEm: payloadContrato.dataContrato || toIsoLocal(new Date()) }, ...listaAtual];
            const totalVenda = totalCalculado;
            await updateDoc(doc(db, "clientes", clienteSelecionado.id), { pacotesCliente: novaLista, pacoteAtivoId: idFinal, contrato: payloadContrato, crmStatus: contrato.assinaturaContrato ? "Fechado" : clienteSelecionado.crmStatus || "Orçamento Enviado", atualizadoEm: serverTimestamp() });
            await addDoc(collection(db, "vendas_contratos"), { clienteId: clienteSelecionado.id, pacoteId: idFinal, clienteNome: clienteSelecionado.nome, cpf: clienteSelecionado.cpf || "", totalVenda, contrato: payloadContrato, criadoEm: serverTimestamp() });
            await publicarContratoPublico(clienteSelecionado, idFinal, payloadContrato);
            setPacoteSelecionadoId(idFinal);
            alert("Venda e contrato salvos!");
          } finally { setSalvando(false); }
        }}
      />

      {historicoVendas.length > 0 && (
        <div className="bg-white rounded-2xl border p-4 space-y-2 text-xs print:hidden">
          <h3 className="font-bold text-slate-800">Vendas Registradas</h3>
          <div className="divide-y">
            {historicoVendas.slice(0, 10).map((v) => {
              const jaAssinadoVenda = Boolean(v.contrato?.assinaturaContrato);
              return (
                <div key={v.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>{v.clienteNome}</strong> • {v.contrato?.plano || "Pacote"} • {Number(v.contrato?.numSessoes) || 0} sessões • {v.contrato?.formaPagamento || "PIX"}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-teal-800">{formatarBRL(v.totalVenda)}</span>
                    {!jaAssinadoVenda && (
                      <button
                        type="button"
                        disabled={cancelandoVendaId === v.id}
                        onClick={() => cancelarVendaAntesAssinatura(v)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100 disabled:opacity-50"
                      >
                        {cancelandoVendaId === v.id ? "Cancelando..." : "Cancelar"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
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

  const clientesFiltrados = useMemo(
    () => [...clientes].sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR")).filter((c) => !buscaCli.trim() || normalizarTexto(`${c.nome} ${c.cpf} ${c.celular}`).includes(normalizarTexto(buscaCli))),
    [clientes, buscaCli]
  );
  const clienteSelecionado = clientes.find((c) => c.id === clienteId) || null;

  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      if (!clienteSelecionado) return;
      setSalvando(true);
      try {
        const qtd = Math.max(1, Number(sessoesAdicionais) || 1);
        const listaAtual = obterPacotesCliente(clienteSelecionado);
        const alvoId = clienteSelecionado.pacoteAtivoId || listaAtual[0]?.id || `pct-${Date.now()}`;
        const base = listaAtual.find((p) => p.id === alvoId)?.contrato || clienteSelecionado.contrato || criarContratoVazio();
        const atualizado = { ...base, numSessoes: (Number(base.numSessoes) || 0) + qtd };
        const novaLista = listaAtual.some((p) => p.id === alvoId)
          ? listaAtual.map((p) => (p.id === alvoId ? { ...p, contrato: atualizado } : p))
          : [{ id: alvoId, nome: atualizado.plano || "Pacote", contrato: atualizado, sessoesRealizadas: [], criadoEm: dataLancamento }, ...listaAtual];
        await updateDoc(doc(db, "clientes", clienteSelecionado.id), { pacotesCliente: novaLista, pacoteAtivoId: alvoId, contrato: atualizado, atualizadoEm: serverTimestamp() });
        await addDoc(collection(db, "acrescimos_pacotes"), { clienteId: clienteSelecionado.id, clienteNome: clienteSelecionado.nome, area: area.trim() || "Área", sessoesAdicionadas: qtd, data: dataLancamento, observacao: observacao.trim(), semValor: true, responsavel: userEmail || "Sistema", criadoEm: serverTimestamp() });
        setArea(""); setObservacao("");
        alert(`+${qtd} sessão(ões) adicionadas.`);
      } finally { setSalvando(false); }
    }} className="bg-white rounded-2xl border p-5 space-y-3 text-xs">
      <h2 className="text-base font-bold text-teal-800">Acrescentar Pacote / Sessões (Sem Valor)</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input value={buscaCli} onChange={(e) => setBuscaCli(e.target.value)} placeholder="Buscar cliente..." className="border rounded-lg px-3 py-2" />
        <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="border rounded-lg px-3 py-2 bg-white">{clientesFiltrados.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required value={area} onChange={(e) => setArea(e.target.value)} placeholder="Área *" className="border rounded-lg px-3 py-2" />
        <input type="number" min="1" required value={sessoesAdicionais} onChange={(e) => setSessoesAdicionais(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} className="border rounded-lg px-3 py-2" />
      </div>
      <input value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Observação..." className="w-full border rounded-lg px-3 py-2" />
      <button disabled={salvando} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold">{salvando ? "Salvando..." : "Acrescentar Sessões"}</button>
    </form>
  );
}

function ViewMaquinas({ registrosMaquinas = [] }) {
  const [mesMaq, setMesMaq] = useState(new Date().toISOString().slice(0, 7));
  const [s1, setS1] = useState("");
  const [s2, setS2] = useState("");
  return (
    <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
      <h2 className="text-base font-bold text-teal-800 flex items-center gap-1.5"><Cpu className="w-5 h-5" /> Controle de Máquinas</h2>
      <form onSubmit={async (e) => { e.preventDefault(); await addDoc(collection(db, "maquinas"), { mes: mesMaq, pulsosSala1: Number(s1) || 0, pulsosSala2: Number(s2) || 0, criadoEm: serverTimestamp() }); setS1(""); setS2(""); }} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <input type="month" value={mesMaq} onChange={(e) => setMesMaq(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input type="number" required placeholder="Sala 1" value={s1} onChange={(e) => setS1(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input type="number" required placeholder="Sala 2" value={s2} onChange={(e) => setS2(e.target.value)} className="border rounded-lg px-3 py-2" />
        <button className="rounded-xl bg-teal-600 text-white font-bold">Registrar</button>
      </form>
      <div className="divide-y">{registrosMaquinas.map((r) => <div key={r.id} className="py-2 flex justify-between"><span><strong>{r.mes}</strong> • Sala 1: {r.pulsosSala1} | Sala 2: {r.pulsosSala2}</span><button onClick={() => deleteDoc(doc(db, "maquinas", r.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button></div>)}</div>
    </div>
  );
}

function ViewAdmin({ clientes = [], pacotes = [], atendentes = [], userEmail = "" }) {
  const hoje = toIsoLocal(new Date());
  const ivMes = obterIntervaloMesAtual();
  const [sub, setSub] = useState("atendentes");
  const [nomeAt, setNomeAt] = useState("");
  const [nomePac, setNomePac] = useState("");
  const [sessPac, setSessPac] = useState(12);
  const [valPac, setValPac] = useState(99);
  const [feedback, setFeedback] = useState("");
  const [importandoCsv, setImportandoCsv] = useState(false);
  const [agendamentosAdmin, setAgendamentosAdmin] = useState([]);
  const [limpandoAgDup, setLimpandoAgDup] = useState(false);
  const inputCsvRef = useRef(null);
  const inputPagSeguroRef = useRef(null);

  const [buscaTodosPacotes, setBuscaTodosPacotes] = useState("");
  const [acrescimosDocs, setAcrescimosDocs] = useState([]);
  const [dataInicioAcrescimos, setDataInicioAcrescimos] = useState(ivMes.inicio);
  const [dataFimAcrescimos, setDataFimAcrescimos] = useState(ivMes.fim);
  const [pacoteEditModal, setPacoteEditModal] = useState(null);
  const [salvandoPacoteEdit, setSalvandoPacoteEdit] = useState(false);

  const [pagResumo, setPagResumo] = useState({ saldo: "", vendasAReceber: "" });
  const [salvandoResumoPag, setSalvandoResumoPag] = useState(false);
  const [lancamentosPag, setLancamentosPag] = useState([]);
  const [pagData, setPagData] = useState(hoje);
  const [pagTipo, setPagTipo] = useState("Saldo Inicial");
  const [pagDescricao, setPagDescricao] = useState("");
  const [pagBruto, setPagBruto] = useState("");
  const [pagTaxa, setPagTaxa] = useState("0");
  const [pagLiquido, setPagLiquido] = useState("");

  useEffect(() => {
    const u1 = onSnapshot(doc(db, "pagseguro_resumo", "mamanguape"), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setPagResumo({ saldo: d.saldo != null ? String(d.saldo) : "", vendasAReceber: d.vendasAReceber != null ? String(d.vendasAReceber) : "" });
      }
    });
    const u2 = onSnapshot(query(collection(db, "pagseguro_lancamentos"), orderBy("criadoEm", "desc")), (s) => setLancamentosPag(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(query(collection(db, "agendamentos"), orderBy("data", "asc")), (s) => setAgendamentosAdmin(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u4 = onSnapshot(query(collection(db, "acrescimos_pacotes"), orderBy("data", "desc")), (s) => setAcrescimosDocs(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { u1(); u2(); u3(); u4(); };
  }, []);

  const clientesComTodosPacotes = useMemo(() => {
    const termo = normalizarTexto(buscaTodosPacotes);
    return [...clientes]
      .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"))
      .filter((c) => !termo || normalizarTexto(`${c.nome || ""} ${c.cpf || ""} ${c.celular || ""}`).includes(termo))
      .map((c) => ({
        ...c,
        pacotesLista: obterPacotesCliente(c),
      }))
      .filter((c) => c.pacotesLista.length > 0);
  }, [clientes, buscaTodosPacotes]);

  const gruposAcrescimosPorData = useMemo(() => {
    const mapa = new Map();
    for (const item of acrescimosDocs) {
      const dataRef =
        normalizarDataIso(item.data) ||
        (item.criadoEm?.toDate ? toIsoLocal(item.criadoEm.toDate()) : "");
      if (!dataNoIntervalo(dataRef, dataInicioAcrescimos, dataFimAcrescimos)) continue;
      if (!mapa.has(dataRef)) mapa.set(dataRef, { data: dataRef, totalSessoes: 0, itens: [] });
      const grupo = mapa.get(dataRef);
      grupo.totalSessoes += Number(item.sessoesAdicionadas) || 0;
      grupo.itens.push({ ...item, dataNorm: dataRef });
    }
    return Array.from(mapa.values()).sort((a, b) => b.data.localeCompare(a.data));
  }, [acrescimosDocs, dataInicioAcrescimos, dataFimAcrescimos]);

  const salvarEdicaoPacoteCliente = async (e) => {
    e.preventDefault();
    if (!pacoteEditModal || salvandoPacoteEdit) return;
    setSalvandoPacoteEdit(true);
    try {
      const cli = clientes.find(
        (c) => c.id === pacoteEditModal.clienteId || (c.idsMesclados || []).includes(pacoteEditModal.clienteId)
      );
      if (!cli) return;

      const form = pacoteEditModal.form;
      const contratoAtualizado = {
        ...criarContratoVazio(),
        ...form,
        numSessoes: Math.max(0, Number(form.numSessoes) || 0),
        valorUnitario: Math.max(0, Number(form.valorUnitario) || 0),
        desconto: Math.max(0, Number(form.desconto) || 0),
        parcelas: Math.max(1, Number(form.parcelas) || 1),
        assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
      };

      const listaAtual = obterPacotesCliente(cli);
      const novaLista = listaAtual.map((p) =>
        p.id === pacoteEditModal.pacoteId
          ? { ...p, nome: contratoAtualizado.plano || p.nome || "Pacote", contrato: contratoAtualizado }
          : p
      );

      const updates = {
        pacotesCliente: novaLista,
        atualizadoEm: serverTimestamp(),
      };
      if (cli.pacoteAtivoId === pacoteEditModal.pacoteId || listaAtual[0]?.id === pacoteEditModal.pacoteId) {
        updates.contrato = contratoAtualizado;
      }

      await updateDoc(doc(db, "clientes", cli.id), updates);
      await setDoc(
        doc(db, "contratos_publicos", montarDocPublicoId(cli.id, pacoteEditModal.pacoteId)),
        { contrato: contratoAtualizado, atualizadoEm: serverTimestamp() },
        { merge: true }
      ).catch(() => {});
      setFeedback(`Pacote de ${cli.nome} atualizado.`);
      setPacoteEditModal(null);
    } finally {
      setSalvandoPacoteEdit(false);
    }
  };

  const apagarPacoteCliente = async (cliente, pct) => {
    if (!cliente?.id || !pct?.id) return;
    if (!window.confirm(`Apagar o pacote "${pct.nome || pct.contrato?.plano || "Pacote"}" de ${cliente.nome}?`)) return;

    const listaAtual = obterPacotesCliente(cliente);
    const restante = listaAtual.filter((p) => p.id !== pct.id);
    const proximoAtivo = restante.find((p) => p.id === cliente.pacoteAtivoId) || restante[0] || null;

    await updateDoc(doc(db, "clientes", cliente.id), {
      pacotesCliente: restante,
      pacoteAtivoId: proximoAtivo?.id || "",
      contrato: proximoAtivo?.contrato || criarContratoVazio(),
      sessoesRealizadas: proximoAtivo?.sessoesRealizadas || [],
      atualizadoEm: serverTimestamp(),
    });
    await deleteDoc(doc(db, "contratos_publicos", montarDocPublicoId(cliente.id, pct.id))).catch(() => {});
    setFeedback(`Pacote apagado de ${cliente.nome}.`);
  };

  const limparAgendamentosDuplicados = async () => {
    const parseMinutos = (h = "") => {
      const m = String(h || "").trim().match(/^(\d{1,2}):(\d{2})/);
      return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
    };
    const normalizarHoraChave = (h = "") => {
      const m = String(h || "").trim().match(/^(\d{1,2}):(\d{2})/);
      return m ? `${String(Number(m[1])).padStart(2, "0")}:${m[2]}` : String(h || "").trim();
    };

    const ativos = agendamentosAdmin.filter((a) => a.status !== "Cancelado");
    const grupos = new Map();

    for (const a of ativos) {
      const dataNorm = normalizarDataIso(a.data) || String(a.data || "").trim();
      const cliKey = a.clienteId
        ? `id:${a.clienteId}`
        : `nome:${normalizarTexto(a.clienteNome || "")}`;
      const chaveExata = `${dataNorm}|${a.sala || "SALA 01"}|${normalizarHoraChave(a.horaInicio || a.hora || "")}|${cliKey}`;
      if (!grupos.has(chaveExata)) grupos.set(chaveExata, []);
      grupos.get(chaveExata).push({ ...a, _min: parseMinutos(a.horaInicio || a.hora || "") });
    }

    const paraRemover = [];
    const idsMarcados = new Set();

    for (const itens of grupos.values()) {
      if (itens.length <= 1) continue;
      const ordenados = [...itens].sort((a, b) => {
        const sA = a.status === "Concluído" ? 0 : 1;
        const sB = b.status === "Concluído" ? 0 : 1;
        if (sA !== sB) return sA - sB;
        return String(a.id).localeCompare(String(b.id));
      });
      for (const extra of ordenados.slice(1)) {
        if (!idsMarcados.has(extra.id)) {
          idsMarcados.add(extra.id);
          paraRemover.push(extra);
        }
      }
    }

    if (!paraRemover.length) {
      setFeedback(`Nenhum agendamento duplicado encontrado (ativos: ${ativos.length}).`);
      return;
    }

    const diasAfetados = [...new Set(paraRemover.map((x) => normalizarDataIso(x.data) || x.data))].sort();
    if (
      !window.confirm(
        `Remover ${paraRemover.length} agendamento(s) duplicado(s) em ${diasAfetados.length} dia(s) (${diasAfetados.slice(0, 5).join(", ")}${diasAfetados.length > 5 ? "..." : ""})?`
      )
    ) {
      return;
    }

    setLimpandoAgDup(true);
    let removidos = 0;
    let falhas = 0;

    try {
      for (let i = 0; i < paraRemover.length; i += 10) {
        const lote = paraRemover.slice(i, i + 10);
        const resultados = await Promise.allSettled(
          lote.map((item) => deleteDoc(doc(db, "agendamentos", item.id)))
        );
        for (const r of resultados) {
          if (r.status === "fulfilled") removidos++;
          else falhas++;
        }
      }
      setFeedback(
        `Concluído: ${removidos} duplicado(s) removido(s)${falhas ? ` • ${falhas} falha(s)` : ""}.`
      );
    } finally {
      setLimpandoAgDup(false);
    }
  };

  const parseNumeroBR = (val) => {
    if (typeof val === "number") return Number.isFinite(val) ? val : 0;
    const limpo = String(val || "").replace(/R\$/gi, "").replace(/\s+/g, "").trim();
    if (!limpo) return 0;
    if (limpo.includes(",") && limpo.includes(".")) return Number(limpo.replace(/\./g, "").replace(",", ".")) || 0;
    return Number(limpo.replace(",", ".")) || 0;
  };

  const totaisPagSeguro = useMemo(() => {
    let saldoInicial = 0, brutoTotal = 0, taxaTotal = 0, liquidoTotal = 0, saidasTotal = 0;
    for (const item of lancamentosPag) {
      if (item.anulado) continue;
      const tipo = item.tipo || "Venda";
      const bruto = Number(item.valorBruto) || 0;
      const taxa = Number(item.taxa) || 0;
      const liquido = item.valorLiquido != null ? Number(item.valorLiquido) || 0 : bruto - taxa;
      if (tipo === "Saldo Inicial") saldoInicial += liquido || bruto;
      else if (tipo === "Saída") saidasTotal += Math.abs(liquido || bruto);
      else { brutoTotal += bruto; taxaTotal += taxa; liquidoTotal += liquido; }
    }
    return { saldoInicial, brutoTotal, taxaTotal, liquidoTotal, saidasTotal, saldoCalculado: saldoInicial + liquidoTotal - saidasTotal };
  }, [lancamentosPag]);

  const importarCSVpagSeguro = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const linhas = (await file.text()).replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
      const sep = linhas[0]?.includes(";") ? ";" : ",";
      const splitLinha = (l) => l.split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g")).map((v) => v.replace(/^"|"$/g, "").trim());
      const cab = splitLinha(linhas[0]).map((h) => normalizarTexto(h));
      const idxData = cab.findIndex((c) => c.includes("data da transacao") || c.includes("data"));
      const idxForma = cab.findIndex((c) => c.includes("forma de pagamento") || c.includes("tipo"));
      const idxBruto = cab.findIndex((c) => c.includes("valor bruto") || c.includes("bruto"));
      const idxTaxa = cab.findIndex((c) => c.includes("valor taxa") || c.includes("taxa"));
      const idxLiquido = cab.findIndex((c) => c.includes("valor liquido") || c.includes("liquido"));
      const idxStatus = cab.findIndex((c) => c.includes("status"));
      const idxComprador = cab.findIndex((c) => c.includes("nome comprador") || c.includes("nome cliente"));

      let importados = 0;
      for (let i = 1; i < linhas.length; i++) {
        const cols = splitLinha(linhas[i]);
        if (!cols.length || cols.every((c) => !c)) continue;
        if (normalizarTexto(idxStatus >= 0 ? cols[idxStatus] : "").includes("cancelad")) continue;
        const dataIso = normalizarDataIso((cols[idxData >= 0 ? idxData : 5] || "").split(" ")[0]) || hoje;
        const formaRaw = cols[idxForma >= 0 ? idxForma : 9] || "Venda";
        const compradorRaw = idxComprador >= 0 ? cols[idxComprador] : "";
        const bruto = parseNumeroBR(cols[idxBruto >= 0 ? idxBruto : 11]);
        const taxa = Math.abs(parseNumeroBR(cols[idxTaxa >= 0 ? idxTaxa : 12]));
        const liquido = idxLiquido >= 0 && cols[idxLiquido] !== "" ? parseNumeroBR(cols[idxLiquido]) : bruto - taxa;
        const ehSaida = normalizarTexto(formaRaw).includes("saque") || normalizarTexto(formaRaw).includes("transfer") || liquido < 0;
        await addDoc(collection(db, "pagseguro_lancamentos"), {
          data: dataIso, tipo: ehSaida ? "Saída" : "Venda", descricao: compradorRaw ? `${formaRaw} - ${compradorRaw}` : formaRaw,
          valorBruto: bruto, taxa, valorLiquido: liquido, origem: "CSV", anulado: false, criadoPor: userEmail || EMAIL_ADMIN, criadoEm: serverTimestamp(),
        });
        importados++;
      }
      setFeedback(`Importados: ${importados} lançamento(s) do PagSeguro.`);
    } catch (err) {
      setFeedback(`Erro ao importar CSV PagSeguro: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-white rounded-2xl border p-3 flex flex-wrap items-center gap-1.5">
        {[
          ["atendentes", "Atendentes"],
          ["importar_csv", "Importar CSV"],
          ["pacotes", "Pacotes"],
          ["todos_pacotes", "Pacotes por Cliente"],
          ["acrescimos_data", "Acréscimos por Data"],
          ["pagseguro", "PagSeguro"],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => { setFeedback(""); setSub(id); }} className={`px-3.5 py-2 rounded-xl font-bold ${sub === id ? "bg-teal-600 text-white" : "bg-slate-100"}`}>{label}</button>
        ))}
        <button
          type="button"
          onClick={limparAgendamentosDuplicados}
          disabled={limpandoAgDup}
          className="ml-auto px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
          {limpandoAgDup ? "Limpando..." : "Limpar Agendamentos Duplicados"}
        </button>
      </div>
      {feedback && <div className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-4 py-2.5 font-semibold">{feedback}</div>}

      {sub === "atendentes" && (
        <div className="bg-white rounded-2xl border p-4 space-y-3">
          <form onSubmit={async (e) => { e.preventDefault(); if (!nomeAt.trim()) return; await addDoc(collection(db, "atendentes"), { nome: nomeAt.trim().toUpperCase(), funcao: "Técnica", ativo: true, criadoEm: serverTimestamp() }); setNomeAt(""); }} className="flex gap-2">
            <input value={nomeAt} onChange={(e) => setNomeAt(e.target.value)} placeholder="Nome da atendente" className="flex-1 border rounded-lg px-3 py-2" />
            <button className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold">Adicionar</button>
          </form>
          <div className="divide-y">{atendentes.map((a) => <div key={a.id} className="py-2 flex justify-between"><span>{a.nome}</span><button onClick={() => deleteDoc(doc(db, "atendentes", a.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button></div>)}</div>
        </div>
      )}

      {sub === "importar_csv" && (
        <div className="bg-white rounded-2xl border p-5 space-y-3">
          <p className="text-slate-600">
            Importa o CSV por <strong>merge</strong>: cruza por CPF ou telefone e preenche apenas <strong>dataNasc</strong>, <strong>cpf</strong>, <strong>email</strong>, <strong>endereco</strong>, <strong>numero</strong>, <strong>bairro</strong>, <strong>cidade</strong> e <strong>cep</strong> onde estiverem vazios no Firestore.
          </p>
          <input
            ref={inputCsvRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setImportandoCsv(true);
              setFeedback(`Lendo ${file.name}...`);
              try {
                const texto = (await file.text()).replace(/^\uFEFF/, "");
                const linhas = texto.split(/\r?\n/).filter((l) => l.trim());
                if (linhas.length < 2) {
                  setFeedback("CSV vazio ou sem linhas de dados.");
                  return;
                }
                const sep = linhas[0].includes(";") ? ";" : ",";
                const splitCsv = (l) =>
                  l
                    .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
                    .map((v) => v.replace(/^"|"$/g, "").trim());

                const headers = splitCsv(linhas[0]).map((h) => normalizarTexto(h));
                const idx = (nomes) => headers.findIndex((h) => nomes.some((n) => h.includes(n)));
                const iNome = idx(["nome"]);
                const iFone = idx(["telefone", "celular"]);
                const iEmail = idx(["email"]);
                const iNasc = idx(["nascimento", "datanasc"]);
                const iCpf = idx(["cpf"]);
                const iEnd = idx(["endereco"]);
                const iNum = idx(["numero"]);
                const iBairro = idx(["bairro"]);
                const iCidade = idx(["cidade"]);
                const iCep = idx(["cep"]);

                const mapaCpf = new Map();
                const mapaFone = new Map();
                const mapaNome = new Map();
                for (const c of clientes) {
                  const cCpf = soDigitos(c.cpf);
                  const cFone = soDigitos(c.celular);
                  const cNome = normalizarTexto(c.nome);
                  if (cCpf.length === 11) mapaCpf.set(cCpf, c);
                  if (cFone.length >= 8) mapaFone.set(cFone, c);
                  if (cNome) mapaNome.set(cNome, c);
                }

                let atualizados = 0;
                let criados = 0;
                let ignorados = 0;

                for (let i = 1; i < linhas.length; i++) {
                  const cols = splitCsv(linhas[i]);
                  const nome = (iNome >= 0 ? cols[iNome] : "") || "";
                  if (!nome) {
                    ignorados++;
                    continue;
                  }
                  const celular = (iFone >= 0 ? cols[iFone] : "") || "";
                  const email = (iEmail >= 0 ? cols[iEmail] : "") || "";
                  const dataNasc = normalizarDataIso(iNasc >= 0 ? cols[iNasc] : "") || "";
                  const cpf = (iCpf >= 0 ? cols[iCpf] : "") || "";
                  const endereco = (iEnd >= 0 ? cols[iEnd] : "") || "";
                  const numero = (iNum >= 0 ? cols[iNum] : "") || "";
                  const bairro = (iBairro >= 0 ? cols[iBairro] : "") || "";
                  const cidade = (iCidade >= 0 ? cols[iCidade] : "") || "Mamanguape";
                  const cep = (iCep >= 0 ? cols[iCep] : "") || "";

                  const existente =
                    mapaCpf.get(soDigitos(cpf)) ||
                    mapaFone.get(soDigitos(celular)) ||
                    mapaNome.get(normalizarTexto(nome)) ||
                    null;

                  if (existente) {
                    const patch = {};
                    if (!soDigitos(existente.cpf) && soDigitos(cpf).length === 11) patch.cpf = cpf;
                    if (!normalizarDataIso(existente.dataNasc) && dataNasc) patch.dataNasc = dataNasc;
                    if (!(existente.email || "").trim() && email) patch.email = email;
                    if (!(existente.endereco || "").trim() && endereco) patch.endereco = endereco;
                    if (!(existente.numero || "").trim() && numero) patch.numero = numero;
                    if (!(existente.bairro || "").trim() && bairro) patch.bairro = bairro;
                    if (!(existente.cidade || "").trim() && cidade) patch.cidade = cidade;
                    if (!soDigitos(existente.cep) && soDigitos(cep)) patch.cep = cep;
                    if (!soDigitos(existente.celular) && soDigitos(celular)) patch.celular = celular;

                    if (Object.keys(patch).length > 0) {
                      patch.atualizadoEm = serverTimestamp();
                      await updateDoc(doc(db, "clientes", existente.id), patch);
                      atualizados++;
                    }
                  } else {
                    await addDoc(collection(db, "clientes"), {
                      ...criarFormularioVazio(),
                      nome,
                      cpf,
                      celular,
                      email,
                      dataNasc,
                      endereco,
                      numero,
                      bairro,
                      cidade,
                      cep,
                      criadoEm: serverTimestamp(),
                      atualizadoEm: serverTimestamp(),
                    });
                    criados++;
                  }

                  if (i % 50 === 0) {
                    setFeedback(`Processando ${i}/${linhas.length - 1}... (${atualizados} atualizados, ${criados} criados)`);
                  }
                }

                setFeedback(
                  `Merge concluído: ${atualizados} ficha(s) atualizada(s), ${criados} nova(s) criada(s)${ignorados ? `, ${ignorados} linha(s) sem nome ignorada(s)` : ""}.`
                );
              } catch (err) {
                setFeedback(`Erro ao importar CSV: ${err?.message || "falha desconhecida"}`);
              } finally {
                setImportandoCsv(false);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            disabled={importandoCsv}
            onClick={() => inputCsvRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-50"
          >
            {importandoCsv ? "Importando..." : "Selecionar CSV para Merge (clientes_merge_befree.csv)"}
          </button>
        </div>
      )}

      {sub === "pacotes" && (
        <div className="bg-white rounded-2xl border p-4 space-y-3">
          <form onSubmit={async (e) => { e.preventDefault(); if (!nomePac.trim()) return; await addDoc(collection(db, "pacotes"), { nome: nomePac.trim(), numSessoes: Number(sessPac) || 0, valorUnitario: Number(valPac) || 0, criadoEm: serverTimestamp() }); setNomePac(""); }} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input value={nomePac} onChange={(e) => setNomePac(e.target.value)} placeholder="Nome do pacote" className="border rounded-lg px-3 py-2" />
            <input type="number" value={sessPac} onChange={(e) => setSessPac(e.target.value)} className="border rounded-lg px-3 py-2" />
            <input type="number" step="0.01" value={valPac} onChange={(e) => setValPac(e.target.value)} className="border rounded-lg px-3 py-2" />
            <button className="rounded-xl bg-teal-600 text-white font-bold">Salvar</button>
          </form>
          <div className="divide-y">{pacotes.map((p) => <div key={p.id} className="py-2 flex justify-between"><span><strong>{p.nome}</strong> • {p.numSessoes} sessões • {formatarBRL(p.valorUnitario)}</span><button onClick={() => deleteDoc(doc(db, "pacotes", p.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button></div>)}</div>
        </div>
      )}

      {sub === "todos_pacotes" && (
        <div className="space-y-3">
          <input
            value={buscaTodosPacotes}
            onChange={(e) => setBuscaTodosPacotes(e.target.value)}
            placeholder="Buscar cliente por nome, CPF ou celular..."
            className="w-full border rounded-xl px-3 py-2 bg-white"
          />
          {clientesComTodosPacotes.map((cli) => (
            <div key={cli.id} className="bg-white rounded-2xl border p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                <div>
                  <p className="font-bold text-sm text-slate-900">{cli.nome}</p>
                  <p className="text-[11px] text-slate-500">{cli.cpf || "Sem CPF"} • {cli.celular || "Sem celular"}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 font-bold">
                  {cli.pacotesLista.length} pacote(s)
                </span>
              </div>
              <div className="space-y-2">
                {cli.pacotesLista.map((pct) => {
                  const ct = pct.contrato || {};
                  const compradas = Number(ct.numSessoes) || 0;
                  const usadas = (pct.sessoesRealizadas || []).reduce((a, s) => a + (Number(s?.sessoesAbatidas) || 1), 0);
                  return (
                    <div key={pct.id} className="border rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-800">
                          {pct.nome || ct.plano || "Pacote"} • {usadas}/{compradas} sessões
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Áreas: {ct.servicos || "-"} • Validade: {formatarDataBR(ct.validadeAte)} • NF: {ct.numeroNF || "-"}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPacoteEditModal({
                              clienteId: cli.id,
                              clienteNome: cli.nome,
                              pacoteId: pct.id,
                              form: { ...criarContratoVazio(), ...ct, plano: ct.plano || pct.nome || "" },
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 font-semibold flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => apagarPacoteCliente(cli, pct)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Apagar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === "acrescimos_data" && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl border p-3.5 flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-700">Período:</span>
            <input type="date" value={dataInicioAcrescimos} onChange={(e) => setDataInicioAcrescimos(e.target.value)} className="border rounded-lg px-2.5 py-1.5" />
            <input type="date" value={dataFimAcrescimos} onChange={(e) => setDataFimAcrescimos(e.target.value)} className="border rounded-lg px-2.5 py-1.5" />
          </div>
          {gruposAcrescimosPorData.length === 0 ? (
            <div className="bg-white rounded-xl border p-4 text-center text-slate-500">
              Nenhum acréscimo de pacote encontrado no período selecionado.
            </div>
          ) : (
            gruposAcrescimosPorData.map((grupo) => (
              <div key={grupo.data} className="bg-white rounded-2xl border overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b flex items-center justify-between font-bold text-slate-800">
                  <span>{formatarDiaSemanaDataBR(grupo.data)}</span>
                  <span className="text-teal-800">+{grupo.totalSessoes} sessão(ões)</span>
                </div>
                <div className="divide-y">
                  {grupo.itens.map((item) => (
                    <div key={item.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.clienteNome} • {item.area || "Área"} • <strong>+{item.sessoesAdicionadas || 1} sessão(ões)</strong>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Responsável: {item.responsavel || "-"}
                          {item.observacao ? ` • Obs.: ${item.observacao}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteDoc(doc(db, "acrescimos_pacotes", item.id))}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                        title="Excluir registro de acréscimo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {sub === "pagseguro" && (
        <div className="space-y-4">
          <form onSubmit={async (e) => {
            e.preventDefault(); setSalvandoResumoPag(true);
            try { await setDoc(doc(db, "pagseguro_resumo", "mamanguape"), { saldo: parseNumeroBR(pagResumo.saldo), vendasAReceber: parseNumeroBR(pagResumo.vendasAReceber), atualizadoPor: userEmail || EMAIL_ADMIN, atualizadoEm: serverTimestamp() }, { merge: true }); setFeedback("Resumo salvo."); }
            finally { setSalvandoResumoPag(false); }
          }} className="bg-white rounded-2xl border p-4 space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <h2 className="text-base font-bold text-teal-800">PagSeguro • Resumo Manual</h2>
              <input ref={inputPagSeguroRef} type="file" accept=".csv" className="hidden" onChange={importarCSVpagSeguro} />
              <button type="button" onClick={() => inputPagSeguroRef.current?.click()} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-bold">Importar Relatório CSV</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <input type="number" step="0.01" value={pagResumo.saldo} onChange={(e) => setPagResumo((p) => ({ ...p, saldo: e.target.value }))} placeholder="Saldo (R$)" className="border rounded-lg px-3 py-2 font-bold" />
              <input type="number" step="0.01" value={pagResumo.vendasAReceber} onChange={(e) => setPagResumo((p) => ({ ...p, vendasAReceber: e.target.value }))} placeholder="Vendas a Receber (R$)" className="border rounded-lg px-3 py-2 font-bold" />
              <button disabled={salvandoResumoPag} className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold">{salvandoResumoPag ? "Salvando..." : "Salvar Resumo"}</button>
            </div>
            {(() => {
              const totalInfo = parseNumeroBR(pagResumo.saldo) + parseNumeroBR(pagResumo.vendasAReceber);
              const dif = totalInfo - totaisPagSeguro.saldoCalculado;
              const bateu = Math.abs(dif) < 0.01;
              return (
                <div className="grid grid-cols-3 gap-2.5 pt-2 border-t">
                  <div className="bg-slate-50 border rounded-xl p-3"><p>Total Informado</p><p className="font-bold">{formatarBRL(totalInfo)}</p></div>
                  <div className="bg-indigo-50 border rounded-xl p-3"><p>Saldo dos Relatórios</p><p className="font-bold">{formatarBRL(totaisPagSeguro.saldoCalculado)}</p></div>
                  <div className={`border rounded-xl p-3 ${bateu ? "bg-emerald-50 border-emerald-300" : "bg-rose-50 border-rose-300"}`}><p>{bateu ? "Bateu ✓" : "Diferença"}</p><p className="font-bold">{bateu ? formatarBRL(0) : formatarBRL(dif)}</p></div>
                </div>
              );
            })()}
          </form>

          <form onSubmit={async (e) => {
            e.preventDefault();
            const brutoNum = parseNumeroBR(pagBruto);
            const taxaNum = pagTipo === "Venda" ? parseNumeroBR(pagTaxa) : 0;
            const liquidoNum = pagTipo === "Saída" ? -Math.abs(parseNumeroBR(pagLiquido || pagBruto)) : pagLiquido !== "" ? parseNumeroBR(pagLiquido) : brutoNum - taxaNum;
            await addDoc(collection(db, "pagseguro_lancamentos"), { data: pagData || hoje, tipo: pagTipo, descricao: pagDescricao.trim() || pagTipo, valorBruto: pagTipo === "Saída" ? -Math.abs(brutoNum) : brutoNum, taxa: taxaNum, valorLiquido: liquidoNum, anulado: false, criadoPor: userEmail || EMAIL_ADMIN, criadoEm: serverTimestamp() });
            setPagDescricao(""); setPagBruto(""); setPagLiquido("");
          }} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-6 gap-2">
            <input type="date" value={pagData} onChange={(e) => setPagData(e.target.value)} className="border rounded-lg px-2.5 py-2" />
            <select value={pagTipo} onChange={(e) => setPagTipo(e.target.value)} className="border rounded-lg px-2.5 py-2 bg-white"><option>Saldo Inicial</option><option>Venda</option><option>Saída</option></select>
            <input value={pagDescricao} onChange={(e) => setPagDescricao(e.target.value)} placeholder="Descrição" className="border rounded-lg px-2.5 py-2" />
            <input type="number" step="0.01" required value={pagBruto} onChange={(e) => setPagBruto(e.target.value)} placeholder="Valor Bruto" className="border rounded-lg px-2.5 py-2" />
            <input type="number" step="0.01" value={pagTaxa} onChange={(e) => setPagTaxa(e.target.value)} placeholder="Taxa" className="border rounded-lg px-2.5 py-2" />
            <div className="flex gap-1.5">
              <input type="number" step="0.01" value={pagLiquido} onChange={(e) => setPagLiquido(e.target.value)} placeholder="Líquido" className="w-full border rounded-lg px-2 py-2" />
              <button className="px-3 rounded-xl bg-teal-600 text-white font-bold">Lançar</button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border divide-y">
            {lancamentosPag.map((item) => (
              <div key={item.id} className="p-2.5 flex justify-between items-center">
                <span>{formatarDataBR(item.data)} • <strong>{item.tipo}</strong> • {item.descricao}</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{formatarBRL(item.valorLiquido)}</span>
                  <button onClick={() => deleteDoc(doc(db, "pagseguro_lancamentos", item.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pacoteEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={salvarEdicaoPacoteCliente} className="bg-white w-full max-w-lg rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-sm">Editar Pacote — {pacoteEditModal.clienteNome}</h3>
              <button type="button" onClick={() => setPacoteEditModal(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input value={pacoteEditModal.form.plano || ""} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, plano: e.target.value } }))} placeholder="Plano" className="border rounded-lg px-3 py-2" />
              <input type="date" value={normalizarDataIso(pacoteEditModal.form.dataContrato) || ""} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, dataContrato: e.target.value } }))} className="border rounded-lg px-3 py-2" />
              <input type="date" value={normalizarDataIso(pacoteEditModal.form.validadeAte) || ""} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, validadeAte: e.target.value } }))} className="border rounded-lg px-3 py-2" />
              <input type="number" min="0" value={pacoteEditModal.form.numSessoes ?? 0} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, numSessoes: e.target.value } }))} placeholder="Nº sessões" className="border rounded-lg px-3 py-2" />
              <input type="number" step="0.01" value={pacoteEditModal.form.valorUnitario ?? 99} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, valorUnitario: e.target.value } }))} placeholder="Valor sessão" className="border rounded-lg px-3 py-2" />
              <input type="number" step="0.01" value={pacoteEditModal.form.desconto ?? 0} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, desconto: e.target.value } }))} placeholder="Desconto" className="border rounded-lg px-3 py-2" />
              <input value={pacoteEditModal.form.numeroNF || ""} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, numeroNF: e.target.value } }))} placeholder="Nº NF" className="border rounded-lg px-3 py-2" />
              <input value={pacoteEditModal.form.servicos || ""} onChange={(e) => setPacoteEditModal((p) => ({ ...p, form: { ...p.form, servicos: e.target.value } }))} placeholder="Serviços / Áreas" className="sm:col-span-2 border rounded-lg px-3 py-2" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPacoteEditModal(null)} className="px-4 py-2 rounded-xl border">Cancelar</button>
              <button type="submit" disabled={salvandoPacoteEdit} className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold">
                {salvandoPacoteEdit ? "Salvando..." : "Salvar Pacote"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function FormularioAnamnese({ dados, setDados, onSave, salvando, modoPublico = false, onCancel }) {
  const [aba, setAba] = useState(0);
  const abas = ["1. Dados", "2. Depilação", "3. Histórico", "4. Questionário", "5. Assinatura"];
  const toggleLista = (c, i) => setDados({ ...dados, [c]: (dados[c] || []).includes(i) ? dados[c].filter((x) => x !== i) : [...(dados[c] || []), i] });
  const setResposta = (id, k, v) => setDados({ ...dados, respostas: { ...dados.respostas, [id]: { ...(dados.respostas?.[id] || {}), [k]: v } } });

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1">{abas.map((n, i) => <button key={n} type="button" onClick={() => setAba(i)} className={`px-3 py-2 rounded-lg text-xs font-semibold ${aba === i ? "bg-teal-600 text-white" : "bg-slate-100"}`}>{n}</button>)}</div>
      <div className="bg-white rounded-xl border p-4 space-y-3">
        {aba === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
            <input required placeholder="Nome *" value={dados.nome || ""} onChange={(e) => setDados({ ...dados, nome: e.target.value })} className="sm:col-span-6 border rounded-lg px-3 py-2 text-sm" />
            <input required placeholder="CPF *" value={dados.cpf || ""} onChange={(e) => setDados({ ...dados, cpf: e.target.value })} className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm" />
            <input required placeholder="Celular *" value={dados.celular || ""} onChange={(e) => setDados({ ...dados, celular: e.target.value })} className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm" />
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-[10px] font-semibold text-slate-500">Data de Nascimento</label>
              <input type="date" value={dados.dataNasc || ""} onChange={(e) => setDados({ ...dados, dataNasc: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm bg-white" />
            </div>
            <input placeholder="E-mail" value={dados.email || ""} onChange={(e) => setDados({ ...dados, email: e.target.value })} className="sm:col-span-6 border rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Endereço" value={dados.endereco || ""} onChange={(e) => setDados({ ...dados, endereco: e.target.value })} className="sm:col-span-4 border rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Nº" value={dados.numero || ""} onChange={(e) => setDados({ ...dados, numero: e.target.value })} className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm" />
            <input placeholder="CEP" value={dados.cep || ""} onChange={(e) => setDados({ ...dados, cep: e.target.value })} className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Bairro" value={dados.bairro || ""} onChange={(e) => setDados({ ...dados, bairro: e.target.value })} className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Cidade" value={dados.cidade || "Mamanguape"} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm" />
            <div className="sm:col-span-6 flex flex-wrap gap-1.5">{COMO_CONHECEU.map((o) => <button key={o} type="button" onClick={() => toggleLista("comoConheceu", o)} className={`px-3 py-1 rounded-full text-xs border ${(dados.comoConheceu || []).includes(o) ? "bg-teal-50 border-teal-500" : "bg-white"}`}>{o}</button>)}</div>
          </div>
        )}
        {aba === 1 && <div className="grid grid-cols-2 gap-2 text-xs">{PROBLEMAS_DEPILACAO.map((o) => <label key={o} className="flex gap-2"><input type="checkbox" checked={(dados.problemasDepilacao || []).includes(o)} onChange={() => toggleLista("problemasDepilacao", o)} />{o}</label>)}</div>}
        {aba === 2 && <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">{HISTORICO_ATUAL.map((i) => <label key={i} className="flex gap-2"><input type="checkbox" checked={(dados.historico || []).includes(i)} onChange={() => toggleLista("historico", i)} />{i}</label>)}</div>}
        {aba === 3 && <div className="space-y-2 text-xs">{PERGUNTAS_CLINICAS.map((p) => <div key={p.id} className="flex justify-between border-b pb-1"><span>{p.label}</span><div className="flex gap-1">{["Sim", "Não"].map((v) => <button key={v} type="button" onClick={() => setResposta(p.id, "valor", v)} className={`px-2 py-0.5 border rounded ${dados.respostas?.[p.id]?.valor === v ? "bg-teal-600 text-white" : "bg-white"}`}>{v}</button>)}</div></div>)}</div>}
        {aba === 4 && <div className="space-y-3"><label className="flex gap-2 text-xs font-semibold"><input type="checkbox" checked={Boolean(dados.confirmacao)} onChange={(e) => setDados({ ...dados, confirmacao: e.target.checked })} />Confirmo a veracidade.</label><SignaturePad value={dados.assinatura} onChange={(s) => setDados({ ...dados, assinatura: s })} /></div>}
      </div>
      <div className="flex justify-between">
        <div>
          {aba > 0 && <button type="button" onClick={() => setAba(aba - 1)} className="px-4 py-2 rounded-xl border text-xs"><ChevronLeft className="w-4 h-4 inline" /> Anterior</button>}
          {onCancel && !modoPublico && <button type="button" onClick={onCancel} className="ml-2 text-xs text-slate-500">Cancelar</button>}
        </div>
        {aba < 4 ? <button type="button" onClick={() => setAba(aba + 1)} className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold">Próximo <ChevronRight className="w-4 h-4 inline" /></button>
          : <button type="button" disabled={salvando || !dados.nome || !dados.celular} onClick={onSave} className="px-6 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold disabled:opacity-50"><Save className="w-4 h-4 inline mr-1" />{salvando ? "Salvando..." : "Salvar"}</button>}
      </div>
    </div>
  );
}

const horaParaSlot = (horaStr) => {
  if (!horaStr) return "";
  const [h, m] = String(horaStr).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return horaStr;
  const slotMin = Math.floor((h * 60 + m) / 30) * 30;
  return `${String(Math.floor(slotMin / 60)).padStart(2, "0")}:${String(slotMin % 60).padStart(2, "0")}`;
};

const campoEnvioPorTipo = (tipo) =>
  tipo === "doisDias" ? "enviado2Dias" : tipo === "umDia" ? "enviado1Dia" : "avisoManhaEnviado";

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
  const [salvandoAg, setSalvandoAg] = useState(false);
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
    const cadastradas = Array.isArray(atendentes) ? atendentes.map((a) => normalizarTexto(a?.nome)).filter(Boolean) : [];
    for (const nomeNorm of cadastradas) {
      if (nomeNorm === "heloize") continue;
      const rotulo = nomeNorm === "heloisa" ? "HELOISA" : nomeNorm.toUpperCase();
      if (!todas.some((n) => normalizarTexto(n) === normalizarTexto(rotulo))) todas.push(rotulo);
    }
    return todas;
  }, [atendentes]);

  const clientesOrdenados = useMemo(() => [...clientes].sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR")), [clientes]);
  const clientesFiltradosAgenda = useMemo(() => {
    const termo = normalizarTexto(buscaClienteAgenda);
    if (!termo) return clientesOrdenados;
    return clientesOrdenados.filter((c) => normalizarTexto(`${c.nome || ""} ${c.cpf || ""} ${c.celular || ""}`).includes(termo));
  }, [clientesOrdenados, buscaClienteAgenda]);
  const mapaClientesPorId = useMemo(() => Object.fromEntries(clientes.map((c) => [c.id, c])), [clientes]);
  const resolverCelularAgendamento = (ag) => ag?.celular || mapaClientesPorId[ag?.clienteId]?.celular || "";

  const [baixaAgendamento, setBaixaAgendamento] = useState(null);
  const [fototipo, setFototipo] = useState("III");
  const [profissionalBaixa, setProfissionalBaixa] = useState("");
  const [areasBaixaLista, setAreasBaixaLista] = useState([]);
  const [pacoteBaixaId, setPacoteBaixaId] = useState("");
  const [salvandoBaixa, setSalvandoBaixa] = useState(false);
  const [erroBaixa, setErroBaixa] = useState("");

  const criarLinhaArea = (nomeArea = "", energia = "", pulsos = "", sessoesAbater = 1) => ({
    id: `area-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    area: nomeArea, energia, pulsos, sessoesAbater: Math.max(1, Number(sessoesAbater) || 1),
  });

  const deletandoIdsRef = useRef(new Set());
  const ultimoSubmitAgRef = useRef({ chave: "", ts: 0 });
  useEffect(() => {
    const q = query(collection(db, "agendamentos"), orderBy("data", "asc"));
    const unsub = onSnapshot(q, (s) => {
      const docs = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAgendamentos(deduplicarAgendamentosPorId(docs));
    });
    return () => unsub();
  }, []);

  const excluirAgendamentoUnico = async (ag) => {
    if (!ag?.id || deletandoIdsRef.current.has(ag.id)) return;
    deletandoIdsRef.current.add(ag.id);
    try {
      await deleteDoc(doc(db, "agendamentos", ag.id));
      setAgendamentos((prev) => prev.filter((item) => item.id !== ag.id));
    } finally {
      deletandoIdsRef.current.delete(ag.id);
    }
  };

  const toggleAreaAgenda = (nomeArea) => setAreasSelecionadas((prev) => (prev.includes(nomeArea) ? prev.filter((x) => x !== nomeArea) : [...prev, nomeArea]));
  const montarRegiaoFinal = () => {
    const extras = areaExtra.split(/[,/+\n]+/).map((s) => s.trim()).filter(Boolean);
    const combinadas = [...areasSelecionadas];
    for (const ex of extras) if (!combinadas.some((a) => normalizarTexto(a) === normalizarTexto(ex))) combinadas.push(ex);
    return combinadas.join(", ") || "Área";
  };

  const clienteBaixa = useMemo(() => {
    if (!baixaAgendamento) return null;
    return clientes.find((c) => c.id === baixaAgendamento.clienteId) || clientes.find((c) => (c.nome || "").trim().toLowerCase() === (baixaAgendamento.clienteNome || "").trim().toLowerCase()) || null;
  }, [baixaAgendamento, clientes]);

  const pacotesClienteBaixa = useMemo(() => {
    if (!clienteBaixa) return [];
    return obterPacotesCliente(clienteBaixa).map((pct) => {
      const compradas = Number(pct.contrato?.numSessoes) || 0;
      const usadas = (pct.sessoesRealizadas || []).reduce((acc, s) => acc + (Number(s?.sessoesAbatidas) || 1), 0);
      return { ...pct, compradas, usadas, restantes: Math.max(0, compradas - usadas) };
    });
  }, [clienteBaixa]);

  const limparFormularioAgenda = () => {
    setEditandoAgId(null); setClienteId(""); setClienteNome(""); setCelular(""); setBuscaClienteAgenda("");
    setAreasSelecionadas([]); setAreaExtra(""); setObservacoes(""); setTecnica(tecnicaPadraoPorSala(sala));
  };

  const iniciarEdicaoAgendamento = (ag) => {
    const partes = (ag.regiao || "").split(/[,/+\n]+/).map((s) => s.trim()).filter(Boolean);
    const conhecidas = partes.filter((p) => AREAS_FOTODEPILACAO.some((af) => normalizarTexto(af) === normalizarTexto(p)));
    const outras = partes.filter((p) => !AREAS_FOTODEPILACAO.some((af) => normalizarTexto(af) === normalizarTexto(p)));
    const salaAg = ag.sala || "SALA 01";
    const tecNorm = normalizarTecnica(ag.tecnica);
    setEditandoAgId(ag.id); setSala(salaAg); setClienteId(ag.clienteId || ""); setClienteNome(ag.clienteNome || "");
    setBuscaClienteAgenda(ag.clienteNome || ""); setCelular(resolverCelularAgendamento(ag));
    setData(ag.data || hoje); setHoraInicio(ag.horaInicio || ag.hora || "08:00");
    setHoraFim(ag.horaFim || adicionarMinutosHora(ag.horaInicio || ag.hora || "08:00", 30));
    setAreasSelecionadas(conhecidas); setAreaExtra(outras.join(", ")); setObservacoes(ag.observacoes || "");
    setTecnica(opcoesTecnicas.includes(tecNorm) ? tecNorm : tecnicaPadraoPorSala(salaAg));
    formAgendaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const salvarAgendamento = async (e) => {
    e.preventDefault();
    if (salvandoAg) return;
    const nomeFinal = clienteNome.trim() || mapaClientesPorId[clienteId]?.nome || "";
    if (!nomeFinal) return alert("Selecione uma cliente antes de agendar.");

    const tecNorm = normalizarTecnica(tecnica);
    const payload = {
      sala, clienteId: clienteId || null, clienteNome: nomeFinal.trim(), celular: celular.trim(),
      data, hora: horaInicio, horaInicio, horaFim: horaFim || adicionarMinutosHora(horaInicio, 30),
      regiao: montarRegiaoFinal(), observacoes: observacoes.trim(),
      tecnica: opcoesTecnicas.includes(tecNorm) ? tecNorm : tecnicaPadraoPorSala(sala),
    };

    if (!editandoAgId) {
      const chaveEnvio = `${data}|${sala}|${horaInicio}|${normalizarTexto(nomeFinal)}`;
      const agora = Date.now();
      if (ultimoSubmitAgRef.current.chave === chaveEnvio && agora - ultimoSubmitAgRef.current.ts < 1500) return;
      ultimoSubmitAgRef.current = { chave: chaveEnvio, ts: agora };

      const jaExiste = agendamentos.some(
        (a) =>
          a.status !== "Cancelado" &&
          (a.data || "") === data &&
          (a.sala || "SALA 01") === sala &&
          (a.horaInicio || a.hora || "") === horaInicio &&
          normalizarTexto(a.clienteNome || "") === normalizarTexto(nomeFinal)
      );
      if (jaExiste && !window.confirm(`Já existe um agendamento de ${nomeFinal} em ${formatarDataBR(data)} às ${horaInicio} (${sala}). Criar mesmo assim?`)) {
        return;
      }
    }

    setSalvandoAg(true);
    try {
      if (editandoAgId) await updateDoc(doc(db, "agendamentos", editandoAgId), { ...payload, atualizadoEm: serverTimestamp() });
      else await addDoc(collection(db, "agendamentos"), { ...payload, status: "Agendado", criadoEm: serverTimestamp() });
      limparFormularioAgenda();
    } finally {
      setSalvandoAg(false);
    }
  };

  const abrirModalBaixa = (ag) => {
    const partes = (ag.regiao || "").split(/[,/+\n]+/).map((s) => s.trim()).filter(Boolean);
    const docCli = clientes.find((c) => c.id === ag.clienteId) || clientes.find((c) => (c.nome || "").trim().toLowerCase() === (ag.clienteNome || "").trim().toLowerCase());
    const ativoCli = docCli ? obterPacoteAtivo(docCli) : null;
    const tecNorm = normalizarTecnica(ag.tecnica);
    setErroBaixa(""); setPacoteBaixaId(ativoCli?.id || docCli?.pacoteAtivoId || "pct-principal");
    setBaixaAgendamento(ag); setFototipo("III"); setProfissionalBaixa(opcoesTecnicas.includes(tecNorm) ? tecNorm : tecnicaPadraoPorSala(ag.sala));
    setAreasBaixaLista(partes.length > 0 ? partes.map((nome) => criarLinhaArea(nome, "", "", 1)) : [criarLinhaArea("Área", "", "", 1)]);
  };

  const confirmarBaixaSessao = async (e) => {
    e.preventDefault();
    if (!baixaAgendamento || salvandoBaixa) return;
    if (areasBaixaLista.some((item) => !(item.energia || "").trim() || !(Number(item.pulsos) > 0))) {
      setErroBaixa("Preencha Pulsos (> 0) e Energia em todas as áreas para encerrar a sessão.");
      return;
    }
    setErroBaixa(""); setSalvandoBaixa(true);
    try {
      const linhasValidas = areasBaixaLista.map((item) => ({
        area: (item.area || "").trim() || "Área", energia: (item.energia || "").trim(),
        pulsos: Number(item.pulsos) || 0, sessoesAbater: Math.max(1, Number(item.sessoesAbater) || 1),
      }));
      const profFinal = profissionalBaixa || tecnicaPadraoPorSala(baixaAgendamento.sala);
      await updateDoc(doc(db, "agendamentos", baixaAgendamento.id), {
        status: "Concluído", baixaRegistrada: true, tecnica: profFinal,
        regiao: linhasValidas.map((l) => l.area).join(", ") || baixaAgendamento.regiao || "Área",
        atualizadoEm: serverTimestamp(),
      });
      if (clienteBaixa) {
        const novasEntradas = linhasValidas.map((l, idx) => ({
          id: `sess-${Date.now()}-${idx}`, data: baixaAgendamento.data || hoje,
          horaInicio: baixaAgendamento.horaInicio || baixaAgendamento.hora || "", horaFim: baixaAgendamento.horaFim || "",
          sala: baixaAgendamento.sala || "SALA 01", profissional: profFinal, regiao: l.area, fototipo,
          energia: l.energia, pulsos: l.pulsos, sessoesAbatidas: l.sessoesAbater,
        }));
        const lista = obterPacotesCliente(clienteBaixa);
        const alvoId = pacoteBaixaId || clienteBaixa.pacoteAtivoId || lista[0]?.id || "pct-principal";
        const novaLista = lista.length
          ? lista.map((p) => (p.id === alvoId ? { ...p, sessoesRealizadas: [...(p.sessoesRealizadas || []), ...novasEntradas] } : p))
          : [{ id: alvoId, nome: clienteBaixa.contrato?.plano || "Pacote Principal", contrato: clienteBaixa.contrato || criarContratoVazio(), sessoesRealizadas: [...(clienteBaixa.sessoesRealizadas || []), ...novasEntradas], criadoEm: hoje }];
        const pacoteAtualizado = novaLista.find((p) => p.id === alvoId);
        await updateDoc(doc(db, "clientes", clienteBaixa.id), {
          pacotesCliente: novaLista, pacoteAtivoId: alvoId, sessoesRealizadas: pacoteAtualizado?.sessoesRealizadas || [], atualizadoEm: serverTimestamp(),
        });
      }
      setBaixaAgendamento(null);
    } finally {
      setSalvandoBaixa(false);
    }
  };

  const registrarEnvioMensagem = async (ag, tipo) => {
    const campo = campoEnvioPorTipo(tipo);
    await updateDoc(doc(db, "agendamentos", ag.id), {
      [campo]: true,
      [`${campo}Em`]: new Date().toISOString(),
    });
    setAvisoEnviado((prev) => ({ ...prev, [tipo]: ag.clienteNome || "Cliente" }));
  };

  const montarMensagemDoisDiasAntes = (ag) =>
    `Olá, estamos passando para lembrar que sua sessão está agendada para - ${formatarDataBR(ag.data)}${ag.horaInicio || ag.hora ? ` às ${ag.horaInicio || ag.hora}` : ""}\n*Pedimos que a confirmação seja feita até amanhã, às 12h00.*`;
  const montarMensagemUmDiaAntes = () => "Bom dia\nPosso confirmar?!";
  const montarMensagemDoDiaConfirmado = (ag) =>
    `Bom dia! 🌼\nNós da equipe BeFree Clinic teremos o prazer de atender você hoje ${formatarDataBR(ag.data)} às ${ag.horaInicio || ag.hora}!`;

  const doisDiasAntes = agendamentos.filter((a) => a.data === emDoisDias && a.status !== "Cancelado");
  const umDiaAntesPendentes = agendamentos.filter(
    (a) => a.data === amanha && a.status !== "Confirmado" && a.status !== "Cancelado"
  );
  const confirmadosManha = agendamentos.filter((a) => a.data === hoje && a.status === "Confirmado");
  const termoBusca = normalizarTexto(buscaNomeAgenda);

  const diasDaSemana = useMemo(() => {
    const base = parseIsoLocal(dataFiltro);
    const inicio = new Date(base); inicio.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(inicio); d.setDate(inicio.getDate() + i); return toIsoLocal(d); });
  }, [dataFiltro]);

  const diasDoMes = useMemo(() => {
    const base = parseIsoLocal(dataFiltro);
    const ano = base.getFullYear(), mes = base.getMonth();
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDiasMes = new Date(ano, mes + 1, 0).getDate();
    const celulas = Array.from({ length: primeiroDiaSemana }, () => null);
    for (let d = 1; d <= totalDiasMes; d++) celulas.push(toIsoLocal(new Date(ano, mes, d)));
    return celulas;
  }, [dataFiltro]);

  const listaDoDia = agendamentos.filter((a) => a.data === dataFiltro && (!termoBusca || normalizarTexto(a.clienteNome || "").includes(termoBusca))).sort((a, b) => (a.hora || "").localeCompare(b.hora || ""));
  const agendamentosFiltradosPeriodo = useMemo(() => agendamentos.filter((a) => !termoBusca || normalizarTexto(a.clienteNome || "").includes(termoBusca)).sort((a, b) => (a.hora || "").localeCompare(b.hora || "")), [agendamentos, termoBusca]);

  const renderCartaoAgendamento = (a) => {
    const zapLink = formatarWhatsAppLink(resolverCelularAgendamento(a), `Olá ${a.clienteNome}! Sessão de ${formatarDataBR(a.data)} às ${a.horaInicio || a.hora}.`);
    const obsTexto = (a.observacoes || "").trim();
    return (
      <div key={a.id} className={`rounded-lg border p-2 text-[11px] space-y-1 ${STATUS_AGENDAMENTO_CORES[a.status] || STATUS_AGENDAMENTO_CORES.Agendado}`}>
        <div className="flex justify-between items-start gap-1">
          <span className="font-bold">{a.horaInicio || a.hora} • {a.clienteNome}</span>
          <div className="flex gap-1 shrink-0">
            {zapLink && <button type="button" onClick={() => abrirWhatsAppMesmaAba(null, zapLink)} className="p-0.5 bg-emerald-600 text-white rounded"><MessageCircle className="w-3.5 h-3.5" /></button>}
            <button type="button" onClick={() => iniciarEdicaoAgendamento(a)} className="p-0.5 bg-white/80 rounded" title="Editar agendamento"><Edit3 className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={(e) => { e.stopPropagation(); excluirAgendamentoUnico(a); }} className="p-0.5 bg-white/80 rounded text-rose-700" title="Excluir agendamento"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        </div>
        <p className="truncate"><strong>Áreas:</strong> {a.regiao}</p>
        {obsTexto && <p className="break-words text-[10px] bg-white/70 rounded px-1.5 py-0.5"><strong>Obs:</strong> {obsTexto}</p>}
        <select
          translate="no" value={a.status || "Agendado"}
          onChange={async (e) => {
            if (e.target.value === "Concluído") abrirModalBaixa(a);
            else await updateDoc(doc(db, "agendamentos", a.id), { status: e.target.value });
          }}
          className="w-full border rounded px-1.5 py-0.5 text-[10px] bg-white"
        >
          {Object.keys(STATUS_AGENDAMENTO_CORES).map((st) => <option key={st} value={st}>{st}</option>)}
        </select>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          ["doisDias", "2 Dias Antes", emDoisDias, doisDiasAntes, montarMensagemDoisDiasAntes, "Confirmar", "bg-sky-50 border-sky-200", "bg-emerald-600"],
          ["umDia", "1 Dia Antes", amanha, umDiaAntesPendentes, montarMensagemUmDiaAntes, "Cobrar", "bg-amber-50 border-amber-200", "bg-amber-600"],
          ["noDia", "No Dia", hoje, confirmadosManha, montarMensagemDoDiaConfirmado, "Avisar", "bg-emerald-50 border-emerald-200", "bg-teal-600"],
        ].map(([tipo, titulo, dataAlvo, itens, msgFn, rotulo, boxCls, btnCls]) => {
          const campo = campoEnvioPorTipo(tipo);
          return (
            <div key={tipo} className={`border rounded-2xl p-4 space-y-2 text-xs ${boxCls}`}>
              <h3 className="font-bold flex items-center gap-1.5"><BellRing className="w-4 h-4" /> {titulo} ({formatarDataBR(dataAlvo)})</h3>
              {avisoEnviado[tipo] && <p className="text-[11px] font-semibold">Última enviada: {avisoEnviado[tipo]}.</p>}
              {itens.map((a) => {
                const zap = formatarWhatsAppLink(resolverCelularAgendamento(a), msgFn(a));
                const jaEnviado = Boolean(a[campo]);
                return (
                  <div key={a.id} className="bg-white rounded-xl border p-2.5 flex justify-between items-center gap-2">
                    <div className="min-w-0">
                      <p className="truncate"><strong>{a.clienteNome}</strong> • {a.hora}</p>
                      {jaEnviado && (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Enviado
                        </span>
                      )}
                    </div>
                    {zap && (
                      <button
                        type="button"
                        onClick={() => { abrirWhatsAppMesmaAba(null, zap); registrarEnvioMensagem(a, tipo); }}
                        className={`px-2.5 py-1 rounded text-white font-semibold shrink-0 ${btnCls}`}
                      >
                        {jaEnviado ? "Reenviar" : rotulo}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <form ref={formAgendaRef} onSubmit={salvarAgendamento} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
        <div className="sm:col-span-2 flex gap-2">
          <input value={buscaClienteAgenda} onChange={(e) => setBuscaClienteAgenda(e.target.value)} placeholder="Buscar cliente..." className="w-full border rounded-lg px-3 py-2 bg-slate-50" />
          <select value={clienteId} onChange={(e) => { const c = clientes.find((x) => x.id === e.target.value); setClienteId(e.target.value); setClienteNome(c?.nome || ""); setCelular(c?.celular || ""); }} className="w-full border rounded-lg px-3 py-2 bg-white">
            <option value="">Selecionar cliente...</option>
            {clientesFiltradosAgenda.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <input placeholder="Celular" value={celular} onChange={(e) => setCelular(e.target.value)} className="border rounded-lg px-3 py-2" />
        <select value={sala} onChange={(e) => { setSala(e.target.value); if (!editandoAgId) setTecnica(tecnicaPadraoPorSala(e.target.value)); }} className="border rounded-lg px-3 py-2 font-bold text-teal-900 bg-teal-50/50">{SALAS_AGENDA.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={tecnica} onChange={(e) => setTecnica(e.target.value)} className="border rounded-lg px-3 py-2 bg-white font-semibold">{opcoesTecnicas.map((t) => <option key={t}>{t}</option>)}</select>
        <input type="date" required value={data} onChange={(e) => setData(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input type="time" required value={horaInicio} onChange={(e) => { setHoraInicio(e.target.value); setHoraFim(adicionarMinutosHora(e.target.value, 30)); }} className="border rounded-lg px-3 py-2" />
        <input type="time" required value={horaFim} onChange={(e) => setHoraFim(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input value={areaExtra} onChange={(e) => setAreaExtra(e.target.value)} placeholder="Outras áreas" className="sm:col-span-2 border rounded-lg px-3 py-2" />
        <div className="sm:col-span-5 flex flex-wrap gap-1.5">
          {AREAS_FOTODEPILACAO.map((nomeArea) => (
            <button key={nomeArea} type="button" onClick={() => toggleAreaAgenda(nomeArea)} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${areasSelecionadas.includes(nomeArea) ? "bg-teal-600 text-white" : "bg-white text-slate-700"}`}>{nomeArea}</button>
          ))}
        </div>
        <input value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Observações..." className="sm:col-span-3 border rounded-lg px-3 py-2" />
        <div className="sm:col-span-2 flex gap-2">
          {editandoAgId && (
            <button type="button" onClick={limparFormularioAgenda} className="px-3 py-2 rounded-xl border bg-slate-100 text-slate-700 font-bold">
              Cancelar
            </button>
          )}
          <button disabled={salvandoAg} className="flex-1 rounded-xl bg-teal-600 text-white font-bold disabled:opacity-50 py-2">
            {salvandoAg ? "Salvando..." : editandoAgId ? "Salvar Alteração" : `Agendar em ${sala}`}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-sm font-bold text-slate-800 mr-1">{formatarDiaSemanaDataBR(dataFiltro)}</h3>
            {["dia", "semana", "mes"].map((m) => (
              <button key={m} type="button" onClick={() => setModoVisualizacao(m)} className={`px-2.5 py-1 rounded-md text-xs font-semibold ${modoVisualizacao === m ? "bg-teal-600 text-white" : "bg-white border"}`}>{m.toUpperCase()}</button>
            ))}
            <button
              type="button"
              onClick={() => {
                const hojeIso = toIsoLocal(new Date());
                setDataFiltro(hojeIso);
                setData(hojeIso);
              }}
              className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200"
              title="Ir para hoje"
            >
              HOJE
            </button>
            <button
              type="button"
              onClick={() => setDataFiltro((prev) => deslocarPeriodoIso(prev, "dia", -1))}
              className="px-2.5 py-1 rounded-md text-xs font-bold bg-white border hover:bg-slate-100 inline-flex items-center gap-0.5"
              title="Dia anterior"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Dia
            </button>
            <button
              type="button"
              onClick={() => setDataFiltro((prev) => deslocarPeriodoIso(prev, "dia", 1))}
              className="px-2.5 py-1 rounded-md text-xs font-bold bg-teal-600 text-white hover:bg-teal-700 inline-flex items-center gap-0.5"
              title="Próximo dia"
            >
              Dia <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input value={buscaNomeAgenda} onChange={(e) => setBuscaNomeAgenda(e.target.value)} placeholder="Pesquisar nome..." className="border rounded-lg px-2.5 py-1 text-xs bg-white" />
            <input type="date" value={dataFiltro} onChange={(e) => setDataFiltro(e.target.value)} className="border rounded-lg px-2.5 py-1 text-xs bg-white" />
          </div>
        </div>

        {modoVisualizacao === "dia" && (
          <div className="min-w-[900px] divide-y">
            {HORARIOS_GRADE.map((slot) => (
              <div key={slot} className="grid grid-cols-[68px_1fr_1fr_1fr_1fr] min-h-[54px]">
                <div className="p-2 text-right pr-2.5 text-[11px] font-semibold text-slate-500 border-r">{slot}</div>
                {SALAS_AGENDA.map((nomeSala) => (
                  <div key={nomeSala} className="p-1.5 space-y-1 border-r last:border-r-0">
                    {listaDoDia.filter((a) => (a.sala || "SALA 01") === nomeSala && horaParaSlot(a.horaInicio || a.hora) === slot).map(renderCartaoAgendamento)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        {modoVisualizacao === "semana" && (
          <div className="min-w-[900px] grid grid-cols-7 divide-x">
            {diasDaSemana.map((diaIso) => (
              <div key={diaIso} className="p-1.5 space-y-1 min-h-[240px]">
                <p className="text-center font-bold text-xs border-b pb-1">{formatarDataBR(diaIso).slice(0, 5)}</p>
                {agendamentosFiltradosPeriodo.filter((a) => a.data === diaIso).map(renderCartaoAgendamento)}
              </div>
            ))}
          </div>
        )}
        {modoVisualizacao === "mes" && (
          <div className="grid grid-cols-7 divide-x divide-y">
            {diasDoMes.map((diaIso, i) => (
              <div key={diaIso || i} className="min-h-[100px] p-1.5 space-y-1">
                {diaIso && <p className="text-xs font-bold">{diaIso.slice(8, 10)}</p>}
                {diaIso && agendamentosFiltradosPeriodo.filter((a) => a.data === diaIso).slice(0, 3).map((a) => (
                  <div key={a.id} onClick={() => iniciarEdicaoAgendamento(a)} className="text-[10px] truncate bg-sky-50 border rounded px-1 cursor-pointer">{a.hora} {a.clienteNome}</div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {baixaAgendamento && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={confirmarBaixaSessao} className="bg-white w-full max-w-2xl rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-sm">Baixa — {baixaAgendamento.clienteNome}</h3>
              <button type="button" onClick={() => setBaixaAgendamento(null)}><X className="w-4 h-4" /></button>
            </div>
            {erroBaixa && <p className="text-rose-700 font-semibold">{erroBaixa}</p>}
            {pacotesClienteBaixa.length > 0 && (
              <select value={pacoteBaixaId} onChange={(e) => setPacoteBaixaId(e.target.value)} className="w-full border rounded-lg px-3 py-2 bg-white">
                {pacotesClienteBaixa.map((p) => <option key={p.id} value={p.id}>{p.nome} • {p.restantes} rest.</option>)}
              </select>
            )}
            <div className="grid grid-cols-2 gap-2">
              <select value={fototipo} onChange={(e) => setFototipo(e.target.value)} className="border rounded-lg px-3 py-2">{["I", "II", "III", "IV", "V", "VI"].map((f) => <option key={f}>{f}</option>)}</select>
              <select value={profissionalBaixa} onChange={(e) => setProfissionalBaixa(e.target.value)} className="border rounded-lg px-3 py-2">{opcoesTecnicas.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            {areasBaixaLista.map((item) => (
              <div key={item.id} className="grid grid-cols-4 gap-2">
                <input required value={item.area} onChange={(e) => setAreasBaixaLista((p) => p.map((x) => (x.id === item.id ? { ...x, area: e.target.value } : x)))} placeholder="Área" className="border rounded px-2 py-1.5" />
                <input required value={item.energia} onChange={(e) => setAreasBaixaLista((p) => p.map((x) => (x.id === item.id ? { ...x, energia: e.target.value } : x)))} placeholder="Energia *" className="border rounded px-2 py-1.5" />
                <input type="number" min="1" required value={item.pulsos} onChange={(e) => setAreasBaixaLista((p) => p.map((x) => (x.id === item.id ? { ...x, pulsos: e.target.value } : x)))} placeholder="Pulsos *" className="border rounded px-2 py-1.5" />
                <input type="number" min="1" value={item.sessoesAbater} onChange={(e) => setAreasBaixaLista((p) => p.map((x) => (x.id === item.id ? { ...x, sessoesAbater: Math.max(1, Number(e.target.value) || 1) } : x)))} className="border rounded px-2 py-1.5" />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBaixaAgendamento(null)} className="px-4 py-2 rounded-xl border">Cancelar</button>
              <button type="submit" disabled={salvandoBaixa} className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold">{salvandoBaixa ? "Salvando..." : "Concluir"}</button>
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

  const resumo = useMemo(() => {
    const ordenada = [...(Array.isArray(movimentacoes) ? movimentacoes : [])].sort((a, b) => (normalizarDataIso(a.data) || "").localeCompare(normalizarDataIso(b.data) || ""));
    let entradas = 0, saidas = 0;
    const linhas = ordenada.map((m) => {
      const anulado = Boolean(m.anulado) || m.status === "Anulado";
      const val = Number(m.valor) || 0;
      if (!anulado) { if (m.tipo === "Saída") saidas += val; else entradas += val; }
      return { ...m, anulado, saldoAcumulado: entradas - saidas };
    });
    return { entradas, saidas, saldo: entradas - saidas, linhas: linhas.reverse() };
  }, [movimentacoes]);

  const salvarMovimento = async (e) => {
    e.preventDefault();
    if (!descricao.trim()) return;
    setSalvando(true);
    try {
      const payload = { data: dataMov || hoje, tipo, descricao: descricao.trim(), valor: Number(valor) || 0 };
      if (editandoId) await updateDoc(doc(db, "caixa", editandoId), { ...payload, atualizadoEm: serverTimestamp() });
      else await addDoc(collection(db, "caixa"), { ...payload, status: "Ativo", anulado: false, criadoEm: serverTimestamp() });
      setEditandoId(null); setDescricao(""); setValor("");
    } finally { setSalvando(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3 text-xs">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5"><p className="font-semibold text-emerald-800">Entradas</p><p className="text-base font-bold">{formatarBRL(resumo.entradas)}</p></div>
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5"><p className="font-semibold text-rose-800">Saídas</p><p className="text-base font-bold">{formatarBRL(resumo.saidas)}</p></div>
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3.5"><p className="font-semibold text-teal-800">Saldo Atual</p><p className="text-base font-bold">{formatarBRL(resumo.saldo)}</p></div>
      </div>
      <form onSubmit={salvarMovimento} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
        <input type="date" required value={dataMov} onChange={(e) => setDataMov(e.target.value)} className="border rounded-lg px-3 py-2" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="border rounded-lg px-3 py-2 bg-white"><option>Entrada</option><option>Saída</option></select>
        <input required placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input type="number" step="0.01" required placeholder="Valor" value={valor} onChange={(e) => setValor(e.target.value)} className="border rounded-lg px-3 py-2" />
        <button disabled={salvando} className="rounded-xl bg-teal-600 text-white font-bold">{editandoId ? "Salvar" : "Lançar"}</button>
      </form>
      <div className="bg-white rounded-xl border divide-y text-xs">
        {resumo.linhas.map((m) => (
          <div key={m.id} className={`p-3 flex justify-between items-center gap-2 ${m.anulado ? "text-slate-400" : ""}`}>
            <span className={m.anulado ? "line-through" : ""}>{formatarDataBR(m.data)} • {m.descricao} ({m.tipo})</span>
            <div className="flex items-center gap-2">
              <span className="font-bold">{formatarBRL(m.valor)}</span>
              <span className="text-[10px] text-slate-500">Saldo: {formatarBRL(m.saldoAcumulado)}</span>
              <button type="button" onClick={() => { setEditandoId(m.id); setDataMov(normalizarDataIso(m.data) || hoje); setTipo(m.tipo || "Entrada"); setDescricao(m.descricao || ""); setValor(String(m.valor ?? "")); }} className="p-1 rounded bg-slate-100"><Edit3 className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => updateDoc(doc(db, "caixa", m.id), { anulado: !m.anulado, status: !m.anulado ? "Anulado" : "Ativo" })} className="px-2 py-1 rounded bg-amber-100 text-amber-900 font-semibold">{m.anulado ? "Reativar" : "Anular"}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewRelatorios({ clientes }) {
  const hoje = toIsoLocal(new Date());
  const mesAtual = hoje.slice(0, 7);
  const ivMes = obterIntervaloMesAtual();
  const [subAba, setSubAba] = useState("vendas");
  const [dataInicio, setDataInicio] = useState(ivMes.inicio);
  const [dataFim, setDataFim] = useState(ivMes.fim);
  const [buscaSessoes, setBuscaSessoes] = useState("");
  const [buscaPorCliente, setBuscaPorCliente] = useState("");
  const [buscaSemPacotes, setBuscaSemPacotes] = useState("");
  const [buscaAVencer, setBuscaAVencer] = useState("");
  const [refreshSemPacotesTick, setRefreshSemPacotesTick] = useState(0);
  const [ultimaAtualizacaoSemPacotes, setUltimaAtualizacaoSemPacotes] = useState(() =>
    new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );
  const [refreshAgendaTick, setRefreshAgendaTick] = useState(0);
  const [ultimaAtualizacaoAgenda, setUltimaAtualizacaoAgenda] = useState(() =>
    new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );
  const [agendamentosRel, setAgendamentosRel] = useState([]);
  const [vendasDocs, setVendasDocs] = useState([]);
  const [nfDrafts, setNfDrafts] = useState({});
  const [salvandoNfId, setSalvandoNfId] = useState("");
  const [sessaoEditModal, setSessaoEditModal] = useState(null);

  useEffect(() => {
    const u1 = onSnapshot(query(collection(db, "agendamentos"), orderBy("data", "asc")), (s) => {
      setAgendamentosRel(s.docs.map((d) => ({ id: d.id, ...d.data() })));
      setUltimaAtualizacaoAgenda(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    });
    const u2 = onSnapshot(query(collection(db, "vendas_contratos"), orderBy("criadoEm", "desc")), (s) => {
      const docs = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      setVendasDocs(docs);
      setNfDrafts((prev) => {
        const next = { ...prev };
        for (const item of docs) {
          if (next[item.id] === undefined) next[item.id] = item.contrato?.numeroNF || "";
        }
        return next;
      });
    });
    return () => { u1(); u2(); };
  }, []);

  const salvarNotaFiscalVenda = async (venda) => {
    if (!venda?.id || salvandoNfId) return;
    const novoNumeroNF = String(nfDrafts[venda.id] ?? venda.contrato?.numeroNF ?? "").trim();
    setSalvandoNfId(venda.id);
    try {
      await updateDoc(doc(db, "vendas_contratos", venda.id), {
        "contrato.numeroNF": novoNumeroNF,
        atualizadoEm: serverTimestamp(),
      });
      const cli = clientes.find((c) => c.id === venda.clienteId || (c.idsMesclados || []).includes(venda.clienteId));
      if (cli) {
        const listaAtual = obterPacotesCliente(cli);
        const alvoId = venda.pacoteId || cli.pacoteAtivoId || listaAtual[0]?.id;
        const updates = { atualizadoEm: serverTimestamp() };
        if (listaAtual.length && alvoId) {
          updates.pacotesCliente = listaAtual.map((p) =>
            p.id === alvoId ? { ...p, contrato: { ...(p.contrato || {}), numeroNF: novoNumeroNF } } : p
          );
        }
        if (!venda.pacoteId || cli.pacoteAtivoId === venda.pacoteId || cli.contrato?.plano === venda.contrato?.plano) {
          updates["contrato.numeroNF"] = novoNumeroNF;
        }
        await updateDoc(doc(db, "clientes", cli.id), updates);
        await setDoc(
          doc(db, "contratos_publicos", montarDocPublicoId(cli.id, alvoId || "pct-principal")),
          { "contrato.numeroNF": novoNumeroNF, atualizadoEm: serverTimestamp() },
          { merge: true }
        ).catch(() => {});
      }
      alert("Nota fiscal atualizada!");
    } finally {
      setSalvandoNfId("");
    }
  };

  const vendasFiltradas = useMemo(() => {
    return vendasDocs.filter((v) => {
      const dataRefVenda =
        normalizarDataIso(v.contrato?.dataContrato) ||
        (v.criadoEm?.toDate ? toIsoLocal(v.criadoEm.toDate()) : "");
      return dataNoIntervalo(dataRefVenda, dataInicio, dataFim);
    });
  }, [vendasDocs, dataInicio, dataFim]);

  const totalVendasPeriodo = useMemo(
    () => vendasFiltradas.reduce((acc, v) => acc + (Number(v.totalVenda) || 0), 0),
    [vendasFiltradas]
  );

  const relatorioAreasPulsos = useMemo(() => {
    const termo = normalizarTexto(buscaSessoes);
    const itens = [];
    for (const c of clientes) {
      for (const pct of obterPacotesCliente(c)) {
        for (const s of pct.sessoesRealizadas || []) {
          if (termo && !normalizarTexto(`${c.nome} ${s.regiao} ${s.profissional}`).includes(termo)) continue;
          if (!termo && (dataInicio || dataFim) && !dataNoIntervalo(s.data, dataInicio, dataFim)) continue;
          itens.push({ chave: `${c.id}-${pct.id}-${s.id || s.data}-${s.regiao}`, data: s.data, clienteNome: c.nome, regiao: s.regiao, pulsos: Number(s.pulsos) || 0, profissional: s.profissional || "-" });
        }
      }
    }
    return itens;
  }, [clientes, buscaSessoes, dataInicio, dataFim]);

  const totalPulsos = relatorioAreasPulsos.reduce((a, b) => a + b.pulsos, 0);
  const mediaPulsos = relatorioAreasPulsos.length ? totalPulsos / relatorioAreasPulsos.length : 0;

  const relatorioPorCliente = useMemo(() => {
    const termo = normalizarTexto(buscaPorCliente);
    return clientes
      .filter((c) => !termo || normalizarTexto(`${c.nome} ${c.cpf} ${c.celular}`).includes(termo))
      .map((c) => ({
        id: c.id, nome: c.nome, cpf: c.cpf, celular: c.celular,
        pacotes: obterPacotesCliente(c).map((pct) => ({
          id: pct.id, nome: pct.nome || pct.contrato?.plano || "Pacote",
          servicos: pct.contrato?.servicos || "-",
          compradas: Number(pct.contrato?.numSessoes) || 0,
          usadasTotal: (pct.sessoesRealizadas || []).reduce((a, s) => a + (Number(s?.sessoesAbatidas) || 1), 0),
          sessoes: (pct.sessoesRealizadas || []).map((s, idx) => ({ s, idx })).filter(({ s }) => dataNoIntervalo(s.data, dataInicio, dataFim)),
        })).filter((p) => p.sessoes.length > 0 || dataNoIntervalo(c.contrato?.dataContrato, dataInicio, dataFim)),
      }))
      .filter((c) => c.pacotes.length > 0);
  }, [clientes, buscaPorCliente, dataInicio, dataFim]);

  const clientesSemPacotes = useMemo(() => {
    void refreshSemPacotesTick;
    const termo = normalizarTexto(buscaSemPacotes);
    const vistos = new Set();
    const resultado = [];

    for (const c of clientes) {
      if (termo && !normalizarTexto(`${c.nome} ${c.cpf} ${c.celular}`).includes(termo)) continue;
      const pacotesCli = obterPacotesCliente(c);
      const temPacoteValido = pacotesCli.some((pct) => {
        const comp = Number(pct.contrato?.numSessoes) || 0;
        const usadas = (pct.sessoesRealizadas || []).reduce((a, s) => a + (Number(s?.sessoesAbatidas) || 1), 0);
        const validade = normalizarDataIso(pct.contrato?.validadeAte);
        const expirado = validade ? validade < hoje : false;
        return comp > usadas && !expirado;
      });
      if (temPacoteValido) continue;

      const chavePessoa = chavePessoaCliente(c);
      if (vistos.has(chavePessoa)) continue;
      vistos.add(chavePessoa);

      const motivo = pacotesCli.length === 0 ? "Sem nenhum pacote" : "Pacote(s) vencido(s) ou esgotado(s)";
      resultado.push({ ...c, motivo });
    }
    return resultado.sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));
  }, [clientes, buscaSemPacotes, hoje, refreshSemPacotesTick]);

  const clientesComPacotesAVencer = useMemo(() => {
    const termo = normalizarTexto(buscaAVencer);
    const itens = [];
    const vistos = new Set();
    for (const c of clientes) {
      if (termo && !normalizarTexto(`${c.nome} ${c.cpf} ${c.celular}`).includes(termo)) continue;
      const chavePessoa = chavePessoaCliente(c);
      for (const pct of obterPacotesCliente(c)) {
        const validade = normalizarDataIso(pct.contrato?.validadeAte);
        if (!validade || validade.slice(0, 7) !== mesAtual) continue;
        const chaveItem = `${chavePessoa}|${pct.id || pct.nome || "pct"}|${validade}`;
        if (vistos.has(chaveItem)) continue;
        vistos.add(chaveItem);

        const comp = Number(pct.contrato?.numSessoes) || 0;
        const usadas = (pct.sessoesRealizadas || []).reduce((a, s) => a + (Number(s?.sessoesAbatidas) || 1), 0);
        itens.push({
          chave: chaveItem,
          clienteId: c.id,
          nome: c.nome,
          celular: c.celular,
          pacoteNome: pct.nome || pct.contrato?.plano || "Pacote",
          validade,
          restantes: Math.max(0, comp - usadas),
          jaVenceuHoje: validade < hoje,
        });
      }
    }
    return itens.sort((a, b) => a.validade.localeCompare(b.validade));
  }, [clientes, buscaAVencer, mesAtual, hoje]);

  const clientesSemAgendamento = useMemo(() => {
    void refreshAgendaTick;
    const ativosFuturos = agendamentosRel.filter((a) => {
      if (a.status === "Cancelado" || a.status === "Concluído") return false;
      const dataNorm = normalizarDataIso(a.data);
      return dataNorm && dataNorm >= hoje;
    });

    const idsAgendados = new Set(ativosFuturos.map((a) => a.clienteId).filter(Boolean));
    const nomesAgendados = new Set(ativosFuturos.map((a) => normalizarTexto(a.clienteNome || "")).filter(Boolean));
    const fonesAgendados = new Set(ativosFuturos.map((a) => soDigitos(a.celular || "")).filter((d) => d.length >= 8));

    const vistos = new Set();
    const resultado = [];

    for (const c of clientes) {
      const idsCli = c.idsMesclados || [c.id];
      const foneCli = soDigitos(c.celular || "");
      const jaAgendado =
        idsCli.some((id) => idsAgendados.has(id)) ||
        nomesAgendados.has(normalizarTexto(c.nome || "")) ||
        (foneCli.length >= 8 && fonesAgendados.has(foneCli));
      if (jaAgendado) continue;

      const temPacoteValido = obterPacotesCliente(c).some((pct) => {
        const comp = Number(pct.contrato?.numSessoes) || 0;
        const us = (pct.sessoesRealizadas || []).reduce((a, s) => a + (Number(s?.sessoesAbatidas) || 1), 0);
        return comp > us && !isPlanoExpirado(pct.contrato?.validadeAte);
      });
      if (!temPacoteValido) continue;

      const chavePessoa = chavePessoaCliente(c);
      if (vistos.has(chavePessoa)) continue;
      vistos.add(chavePessoa);
      resultado.push(c);
    }

    return resultado.sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));
  }, [clientes, agendamentosRel, hoje, refreshAgendaTick]);

  const salvarEdicaoSessao = async (e) => {
    e.preventDefault();
    if (!sessaoEditModal) return;
    const cli = clientes.find((c) => c.id === sessaoEditModal.clienteId);
    if (!cli) return;
    const lista = obterPacotesCliente(cli).map((p) => {
      if (p.id !== sessaoEditModal.pacoteId) return p;
      const arr = [...(p.sessoesRealizadas || [])];
      arr[sessaoEditModal.sessaoIndex] = { ...arr[sessaoEditModal.sessaoIndex], ...sessaoEditModal.form, pulsos: Number(sessaoEditModal.form.pulsos) || 0, sessoesAbatidas: Math.max(1, Number(sessaoEditModal.form.sessoesAbatidas) || 1) };
      return { ...p, sessoesRealizadas: arr };
    });
    await updateDoc(doc(db, "clientes", cli.id), { pacotesCliente: lista, sessoesRealizadas: lista[0]?.sessoesRealizadas || [], atualizadoEm: serverTimestamp() });
    setSessaoEditModal(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border p-3.5 flex flex-wrap gap-2 text-xs">
        <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="border rounded-lg px-2.5 py-1.5" />
        <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="border rounded-lg px-2.5 py-1.5" />
        {[
          ["vendas", "Vendas (NF)"],
          ["areas_pulsos", "Áreas e Pulsos"],
          ["por_cliente", "Clientes"],
          ["sem_pacotes", `Clientes sem pacotes (${clientesSemPacotes.length})`],
          ["a_vencer", `Clientes com pacotes a vencer (${clientesComPacotesAVencer.length})`],
          ["sem_agendamento", `Clientes s/ Agendamento (${clientesSemAgendamento.length})`],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => { setSubAba(id); if (id === "por_cliente") { setDataInicio(DATA_INICIO_CLIENTES_PADRAO); setDataFim(hoje); } }} className={`px-3.5 py-1.5 rounded-xl font-bold ${subAba === id ? "bg-teal-600 text-white" : "bg-slate-100"}`}>{label}</button>
        ))}
      </div>

      {subAba === "vendas" && (
        <div className="space-y-3 text-xs">
          <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap justify-between items-center gap-2 font-bold text-teal-950">
            <span>Vendas no período: {vendasFiltradas.length}</span>
            <span>Total: {formatarBRL(totalVendasPeriodo)}</span>
          </div>
          <div className="bg-white rounded-xl border divide-y">
            {vendasFiltradas.map((v) => {
              const nfAtual = nfDrafts[v.id] !== undefined ? nfDrafts[v.id] : (v.contrato?.numeroNF || "");
              return (
                <div key={v.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">
                      {v.clienteNome} • {v.contrato?.plano || "Pacote"} • {Number(v.contrato?.numSessoes) || 0} sessões • {formatarDataBR(v.contrato?.dataContrato)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Pagamento: <strong>{v.contrato?.formaPagamento || "PIX"}</strong>
                      {Number(v.contrato?.parcelas) > 1 ? ` (${Number(v.contrato.parcelas)}x)` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <input
                      value={nfAtual}
                      onChange={(e) => setNfDrafts((prev) => ({ ...prev, [v.id]: e.target.value }))}
                      placeholder="Nº Nota Fiscal"
                      className="border rounded-lg px-2.5 py-1.5 w-32 bg-slate-50"
                    />
                    <button
                      type="button"
                      disabled={salvandoNfId === v.id}
                      onClick={() => salvarNotaFiscalVenda(v)}
                      className="px-2.5 py-1.5 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-700 disabled:opacity-50"
                    >
                      {salvandoNfId === v.id ? "Salvando..." : "Salvar NF"}
                    </button>
                    <span className="font-bold text-slate-900">{formatarBRL(v.totalVenda)}</span>
                  </div>
                </div>
              );
            })}
            {vendasFiltradas.length === 0 && (
              <div className="p-4 text-center text-slate-500">Nenhuma venda registrada no período selecionado.</div>
            )}
          </div>
        </div>
      )}

      {subAba === "areas_pulsos" && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap justify-between gap-2">
            <input value={buscaSessoes} onChange={(e) => setBuscaSessoes(e.target.value)} placeholder="Filtrar área ou atendente..." className="border rounded-xl px-3 py-2 bg-white flex-1" />
            <div className="bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2 font-bold">Sessões: {relatorioAreasPulsos.length} • Pulsos: {totalPulsos} • Média: {mediaPulsos.toFixed(1)}</div>
          </div>
          <div className="bg-white rounded-xl border divide-y">
            {relatorioAreasPulsos.map((r) => <div key={r.chave} className="p-2.5 flex justify-between"><span>{formatarDataBR(r.data)} • <strong>{r.clienteNome}</strong> • {r.regiao} • {r.profissional}</span><span className="font-bold">{r.pulsos} pulsos</span></div>)}
          </div>
        </div>
      )}

      {subAba === "por_cliente" && (
        <div className="space-y-3 text-xs">
          <input value={buscaPorCliente} onChange={(e) => setBuscaPorCliente(e.target.value)} placeholder="Buscar cliente..." className="w-full border rounded-xl px-3 py-2 bg-white" />
          {relatorioPorCliente.map((cli) => (
            <div key={cli.id} className="bg-white rounded-2xl border p-4 space-y-2">
              <p className="font-bold text-sm">{cli.nome}</p>
              {cli.pacotes.map((pct) => (
                <div key={pct.id} className="border rounded-xl p-3 space-y-1.5">
                  <p className="font-semibold">{pct.nome} • {pct.usadasTotal}/{pct.compradas} sessões</p>
                  {pct.sessoes.map(({ s, idx }) => (
                    <div key={idx} className="flex justify-between items-center border-t pt-1">
                      <span>{formatarDataBR(s.data)} • {s.regiao} • {s.pulsos} pulsos • Abatidas: <strong>{s.sessoesAbatidas || 1}</strong></span>
                      <button type="button" onClick={() => setSessaoEditModal({ clienteId: cli.id, clienteNome: cli.nome, pacoteId: pct.id, sessaoIndex: idx, form: { data: normalizarDataIso(s.data) || hoje, regiao: s.regiao || "", pulsos: s.pulsos || 0, energia: s.energia || "", profissional: s.profissional || "", sessoesAbatidas: s.sessoesAbatidas || 1 } })} className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-semibold">Editar</button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {subAba === "sem_pacotes" && (
        <div className="space-y-3 text-xs">
          <div className="bg-slate-50 border rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-700">
              Sincronizado com pacotes e validades • Último refresh: <strong>{ultimaAtualizacaoSemPacotes}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setRefreshSemPacotesTick((t) => t + 1);
                setUltimaAtualizacaoSemPacotes(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
              }}
              className="px-3 py-1.5 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Atualizar lista
            </button>
          </div>
          <input value={buscaSemPacotes} onChange={(e) => setBuscaSemPacotes(e.target.value)} placeholder="Buscar cliente sem pacote válido..." className="w-full border rounded-xl px-3 py-2 bg-white" />
          <div className="bg-white rounded-xl border divide-y">
            {clientesSemPacotes.map((c) => (
              <div key={c.id} className="p-3 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p><strong>{c.nome}</strong> • {c.celular || "Sem celular"}</p>
                  <p className="text-[11px] text-rose-700 font-semibold">{c.motivo}</p>
                </div>
                {c.celular && (
                  <button
                    type="button"
                    onClick={() => abrirWhatsAppMesmaAba(null, formatarWhatsAppLink(c.celular, `Olá ${c.nome}! Tudo bem? Temos novidades e pacotes especiais na BeFree para você.`))}
                    className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold"
                  >
                    Chamar
                  </button>
                )}
              </div>
            ))}
            {clientesSemPacotes.length === 0 && (
              <div className="p-4 text-center text-slate-500">Todos os clientes possuem pacote válido.</div>
            )}
          </div>
        </div>
      )}

      {subAba === "a_vencer" && (
        <div className="space-y-3 text-xs">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 font-bold text-amber-950">
            Aviso mensal: pacotes com vencimento em {formatarDataBR(`${mesAtual}-01`).slice(3)}
          </div>
          <input value={buscaAVencer} onChange={(e) => setBuscaAVencer(e.target.value)} placeholder="Buscar cliente com pacote a vencer..." className="w-full border rounded-xl px-3 py-2 bg-white" />
          <div className="bg-white rounded-xl border divide-y">
            {clientesComPacotesAVencer.map((item) => (
              <div key={item.chave} className="p-3 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p><strong>{item.nome}</strong> • {item.pacoteNome} • {item.restantes} sessão(ões) restante(s)</p>
                  <p className={`text-[11px] font-semibold ${item.jaVenceuHoje ? "text-rose-700" : "text-amber-800"}`}>
                    Vencimento: {formatarDataBR(item.validade)} {item.jaVenceuHoje ? "(Vencido no mês)" : "(Vence este mês)"}
                  </p>
                </div>
                {item.celular && (
                  <button
                    type="button"
                    onClick={() => abrirWhatsAppMesmaAba(null, formatarWhatsAppLink(item.celular, `Olá ${item.nome}! Passando para avisar que seu pacote ${item.pacoteNome} vence em ${formatarDataBR(item.validade)}. Vamos agendar suas sessões restantes ou renovar?`))}
                    className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold"
                  >
                    Avisar
                  </button>
                )}
              </div>
            ))}
            {clientesComPacotesAVencer.length === 0 && (
              <div className="p-4 text-center text-slate-500">Nenhum pacote vence no mês atual.</div>
            )}
          </div>
        </div>
      )}

      {subAba === "sem_agendamento" && (
        <div className="space-y-3 text-xs">
          <div className="bg-slate-50 border rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-700">
              Sincronizado em tempo real com a Agenda • Último refresh: <strong>{ultimaAtualizacaoAgenda}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setRefreshAgendaTick((t) => t + 1);
                setUltimaAtualizacaoAgenda(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
              }}
              className="px-3 py-1.5 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Atualizar lista
            </button>
          </div>
          <div className="bg-white rounded-xl border divide-y">
            {clientesSemAgendamento.map((c) => (
              <div key={c.id} className="p-3 flex justify-between items-center">
                <span><strong>{c.nome}</strong> • {c.celular}</span>
                {c.celular && <button type="button" onClick={() => abrirWhatsAppMesmaAba(null, formatarWhatsAppLink(c.celular, `Olá ${c.nome}! Vamos agendar sua próxima sessão na BeFree?`))} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold">Chamar</button>}
              </div>
            ))}
            {clientesSemAgendamento.length === 0 && (
              <div className="p-4 text-center text-slate-500">Todos os clientes com pacote válido já têm agendamento.</div>
            )}
          </div>
        </div>
      )}

      {sessaoEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={salvarEdicaoSessao} className="bg-white w-full max-w-md rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="font-bold text-sm">Corrigir Sessão — {sessaoEditModal.clienteNome}</h3>
            <input type="date" value={sessaoEditModal.form.data} onChange={(e) => setSessaoEditModal((p) => ({ ...p, form: { ...p.form, data: e.target.value } }))} className="w-full border rounded-lg px-3 py-2" />
            <input value={sessaoEditModal.form.regiao} onChange={(e) => setSessaoEditModal((p) => ({ ...p, form: { ...p.form, regiao: e.target.value } }))} placeholder="Área" className="w-full border rounded-lg px-3 py-2" />
            <input type="number" min="1" value={sessaoEditModal.form.sessoesAbatidas} onChange={(e) => setSessaoEditModal((p) => ({ ...p, form: { ...p.form, sessoesAbatidas: e.target.value } }))} placeholder="Sessões abatidas" className="w-full border rounded-lg px-3 py-2" />
            <input type="number" min="0" value={sessaoEditModal.form.pulsos} onChange={(e) => setSessaoEditModal((p) => ({ ...p, form: { ...p.form, pulsos: e.target.value } }))} placeholder="Pulsos" className="w-full border rounded-lg px-3 py-2" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSessaoEditModal(null)} className="px-4 py-2 rounded-xl border">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-bold">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ViewAniversarios({ clientes = [] }) {
  const hoje = toIsoLocal(new Date());
  const [mesSelecionado, setMesSelecionado] = useState(hoje.slice(5, 7));
  const [busca, setBusca] = useState("");
  const [apenasHoje, setApenasHoje] = useState(false);
  const [enviadosHoje, setEnviadosHoje] = useState({});
  const [copiadoId, setCopiadoId] = useState("");
  const [mensagemBase, setMensagemBase] = useState(
    "Feliz aniversário, {nome}! 🎂✨ A equipe BeFree deseja muita saúde, paz e alegria. Temos um presente especial para você neste mês!"
  );

  const meses = [
    ["01", "Janeiro"], ["02", "Fevereiro"], ["03", "Março"], ["04", "Abril"],
    ["05", "Maio"], ["06", "Junho"], ["07", "Julho"], ["08", "Agosto"],
    ["09", "Setembro"], ["10", "Outubro"], ["11", "Novembro"], ["12", "Dezembro"],
  ];

  const gruposPorDia = useMemo(() => {
    const termo = normalizarTexto(busca);
    const hojeMd = hoje.slice(5, 10);
    const mapa = new Map();

    for (const c of clientes) {
      const iso = normalizarDataIso(c.dataNasc);
      if (!iso || iso.length < 10) continue;
      const md = iso.slice(5, 10);
      const mm = iso.slice(5, 7);
      const dd = iso.slice(8, 10);

      if (apenasHoje) {
        if (md !== hojeMd) continue;
      } else if (mesSelecionado !== "todos" && mm !== mesSelecionado) {
        continue;
      }

      if (termo && !normalizarTexto(`${c.nome || ""} ${c.celular || ""} ${c.cpf || ""}`).includes(termo)) {
        continue;
      }

      const anoNasc = Number(iso.slice(0, 4));
      const anoAtual = Number(hoje.slice(0, 4));
      const idade = anoNasc > 1900 ? anoAtual - anoNasc - (md > hojeMd ? 1 : 0) : null;

      if (!mapa.has(md)) {
        mapa.set(md, { md, mm, dd, ehHoje: md === hojeMd, itens: [] });
      }
      mapa.get(md).itens.push({ ...c, iso, idade });
    }

    return Array.from(mapa.values())
      .sort((a, b) => a.md.localeCompare(b.md))
      .map((g) => ({
        ...g,
        itens: g.itens.sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR")),
      }));
  }, [clientes, mesSelecionado, busca, apenasHoje, hoje]);

  const totalAniversariantes = useMemo(
    () => gruposPorDia.reduce((acc, g) => acc + g.itens.length, 0),
    [gruposPorDia]
  );

  const montarMensagem = (cliente) => {
    const primeiroNome = (cliente.nome || "Cliente").trim().split(/\s+/)[0];
    return mensagemBase
      .replaceAll("{nome}", primeiroNome)
      .replaceAll("{nome_completo}", cliente.nome || "Cliente");
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-white rounded-2xl border p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-teal-800 flex items-center gap-2">
            <Cake className="w-5 h-5" /> Aniversários ({totalAniversariantes})
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setApenasHoje((v) => !v)}
              className={`px-3 py-1.5 rounded-xl font-bold border ${
                apenasHoje ? "bg-amber-500 text-white border-amber-500" : "bg-amber-50 text-amber-900 border-amber-200"
              }`}
            >
              Hoje ({formatarDataBR(hoje).slice(0, 5)})
            </button>
            <select
              disabled={apenasHoje}
              value={mesSelecionado}
              onChange={(e) => setMesSelecionado(e.target.value)}
              className="border rounded-xl px-3 py-1.5 bg-white font-semibold disabled:opacity-50"
            >
              <option value="todos">Todos os meses</option>
              {meses.map(([val, nome]) => (
                <option key={val} value={val}>{nome}</option>
              ))}
            </select>
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar cliente..."
              className="border rounded-xl px-3 py-1.5 bg-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block font-semibold text-slate-600">
            Modelo de mensagem WhatsApp (use {"{nome}"} ou {"{nome_completo}"})
          </label>
          <textarea
            rows={2}
            value={mensagemBase}
            onChange={(e) => setMensagemBase(e.target.value)}
            className="w-full border rounded-xl px-3 py-2 bg-slate-50"
          />
        </div>
      </div>

      {gruposPorDia.length === 0 ? (
        <div className="bg-white rounded-2xl border p-6 text-center text-slate-500">
          Nenhum aniversariante encontrado para o filtro selecionado.
        </div>
      ) : (
        <div className="space-y-3">
          {gruposPorDia.map((grupo) => (
            <div
              key={grupo.md}
              className={`bg-white rounded-2xl border overflow-hidden ${
                grupo.ehHoje ? "border-amber-400 ring-2 ring-amber-200" : "border-slate-200"
              }`}
            >
              <div className={`px-4 py-2.5 border-b flex items-center justify-between font-bold ${
                grupo.ehHoje ? "bg-amber-50 text-amber-950" : "bg-slate-50 text-slate-800"
              }`}>
                <span>
                  Dia {grupo.dd}/{grupo.mm} {grupo.ehHoje ? "• HOJE 🎂" : ""}
                </span>
                <span className="text-[11px] font-semibold">
                  {grupo.itens.length} aniversariante(s)
                </span>
              </div>
              <div className="divide-y">
                {grupo.itens.map((c) => {
                  const msg = montarMensagem(c);
                  const zapUrl = formatarWhatsAppLink(c.celular, msg);
                  const jaEnviado = Boolean(enviadosHoje[c.id]);
                  return (
                    <div key={c.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-bold text-slate-900">
                          {c.nome}
                          {c.idade != null && c.idade > 0 ? ` • ${c.idade} anos` : ""}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Nasc.: {formatarDataBR(c.iso)} • {c.celular || "Sem celular"}
                        </p>
                        <p className="text-[11px] text-slate-600 bg-slate-50 border rounded-lg px-2.5 py-1.5 mt-1">
                          {msg}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {jaEnviado && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Enviado
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(msg);
                            setCopiadoId(c.id);
                            setTimeout(() => setCopiadoId(""), 2000);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border text-slate-700 font-semibold hover:bg-slate-50 flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" /> {copiadoId === c.id ? "Copiado!" : "Copiar"}
                        </button>
                        {zapUrl ? (
                          <button
                            type="button"
                            onClick={() => {
                              abrirWhatsAppMesmaAba(null, zapUrl);
                              setEnviadosHoje((p) => ({ ...p, [c.id]: true }));
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> {jaEnviado ? "Reenviar" : "WhatsApp"}
                          </button>
                        ) : (
                          <span className="text-[11px] text-rose-600 font-semibold">Sem WhatsApp</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ViewEscalas({ atendentes = [], userEmail = "" }) {
  const hojeIso = toIsoLocal(new Date());
  const [modoVisao, setModoVisao] = useState("mes");
  const [dataRef, setDataRef] = useState(hojeIso);
  const [folgas, setFolgas] = useState({});
  const [feriadosExtras, setFeriadosExtras] = useState({});
  const [novaDataFeriado, setNovaDataFeriado] = useState(hojeIso);
  const [novoNomeFeriado, setNovoNomeFeriado] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [editandoEscala, setEditandoEscala] = useState(false);
  const [escalaBloqueada, setEscalaBloqueada] = useState(false);
  const isAdminEscala = String(userEmail || "").toLowerCase() === "vcmgomes@gmail.com";
  const mesRef = useMemo(() => (dataRef || hojeIso).slice(0, 7), [dataRef, hojeIso]);

  const nomesFuncionarias = useMemo(() => {
    const base = ["SARA", "HELOISA", "IVANIA"];
    const extras = (Array.isArray(atendentes) ? atendentes : []).map((a) => normalizarTecnica(a?.nome)).filter((n) => n && !base.includes(n));
    return [...base, ...extras];
  }, [atendentes]);

  const { ano, mesIdx, diasLista } = useMemo(() => {
    const [yStr, mStr] = mesRef.split("-");
    const y = Number(yStr) || 2026;
    const m = Math.min(11, Math.max(0, (Number(mStr) || 12) - 1));
    const total = new Date(y, m + 1, 0).getDate();
    const lista = Array.from({ length: total }, (_, idx) => {
      const dia = idx + 1;
      const dt = new Date(y, m, dia);
      return { dia, iso: toIsoLocal(dt), dow: dt.getDay(), sigla: dt.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "").toUpperCase().slice(0, 3) };
    });
    return { ano: y, mesIdx: m, diasLista: lista };
  }, [mesRef]);

  const mapaFeriadosMes = useMemo(() => {
    const baseAno = obterFeriadosDoAno(ano);
    const combinados = {};
    for (const { iso } of diasLista) {
      if (baseAno[iso]) combinados[iso] = baseAno[iso];
      if (feriadosExtras[iso]) combinados[iso] = feriadosExtras[iso];
    }
    return combinados;
  }, [ano, diasLista, feriadosExtras]);

  const escalaBaseMes = useMemo(() => {
    const mapa = {};
    for (const nome of nomesFuncionarias) mapa[nome] = {};
    const sabados = diasLista.filter((d) => d.dow === 6);
    const domingos = diasLista.filter((d) => d.dow === 0);
    const segundas = diasLista.filter((d) => d.dow === 1);
    const quintas = diasLista.filter((d) => d.dow === 4);

    if (mapa.IVANIA) for (const d of [...sabados, ...domingos]) mapa.IVANIA[String(d.dia)] = "F";
    if (mapa.SARA) {
      sabados.forEach((d, idx) => { if (idx % 2 === 0 || idx === sabados.length - 1) mapa.SARA[String(d.dia)] = "F"; });
      domingos.forEach((d) => { mapa.SARA[String(d.dia)] = "F"; });
      quintas.forEach((d, idx) => { if (idx % 2 === 1) mapa.SARA[String(d.dia)] = "F"; });
    }
    if (mapa.HELOISA) {
      sabados.forEach((d, idx) => { if (idx === 0 || idx % 2 === 1 || idx === sabados.length - 1) mapa.HELOISA[String(d.dia)] = "F"; });
      domingos.forEach((d) => { mapa.HELOISA[String(d.dia)] = "F"; });
      segundas.forEach((d, idx) => { if (idx % 2 === 1) mapa.HELOISA[String(d.dia)] = "F"; });
    }
    return mapa;
  }, [nomesFuncionarias, diasLista]);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "escalas_mensais", mesRef), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setFolgas(d?.folgas || escalaBaseMes);
        setFeriadosExtras(d?.feriadosExtras || {});
      } else {
        setFolgas(escalaBaseMes); setFeriadosExtras({});
      }
    });
    return unsub;
  }, [mesRef, escalaBaseMes]);

  const alternarFolga = (nome, dia) => {
    const k = String(dia);
    setFolgas((prev) => {
      const atual = { ...(prev[nome] || {}) };
      if (atual[k] === "F") delete atual[k];
      else atual[k] = "F";
      return { ...prev, [nome]: atual };
    });
  };

  const diasVisiveis = useMemo(() => {
    if (modoVisao === "dia") return diasLista.filter((d) => d.iso === dataRef);
    if (modoVisao === "semana") {
      const base = parseIsoLocal(dataRef);
      const inicio = new Date(base); inicio.setDate(base.getDate() - base.getDay());
      const isos = new Set(Array.from({ length: 7 }, (_, i) => { const dt = new Date(inicio); dt.setDate(inicio.getDate() + i); return toIsoLocal(dt); }));
      return diasLista.filter((d) => isos.has(d.iso));
    }
    return diasLista;
  }, [modoVisao, diasLista, dataRef]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-teal-800">Escalas</h2>
          <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold">Mês</span>
          <button type="button" onClick={() => setDataRef((p) => deslocarPeriodoIso(p, modoVisao, -1))} className="p-1.5 border rounded-lg"><ChevronLeft className="w-4 h-4" /></button>
          <span className="px-3 py-1.5 rounded-xl border bg-slate-50 text-sm font-bold text-slate-700 capitalize">
            {(() => {
              const [y, m] = mesRef.split("-");
              const dt = new Date(Number(y), Number(m) - 1, 1);
              const mesCurto = dt.toLocaleDateString("pt-PT", { month: "short" }).replace(".", "");
              return `${mesCurto} ${y.slice(-2)}`;
            })()}
          </span>
          <button type="button" onClick={() => setDataRef((p) => deslocarPeriodoIso(p, modoVisao, 1))} className="p-1.5 border rounded-lg"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={salvando || escalaBloqueada}
            onClick={() => setFolgas(escalaBaseMes)}
            className="px-3.5 py-2 rounded-xl border bg-slate-50 font-bold disabled:opacity-50"
          >
            Aplicar Padrão do Mês
          </button>
          {!escalaBloqueada ? (
            <button
              type="button"
              disabled={salvando}
              onClick={async () => {
                setSalvando(true);
                try {
                  await setDoc(doc(db, "escalas_mensais", mesRef), {
                    mes: mesRef,
                    ano,
                    mesNumero: mesIdx + 1,
                    folgas,
                    feriadosExtras,
                    bloqueada: true,
                    atualizadoPor: userEmail || "vcmgomes@gmail.com",
                  });
                  setEditandoEscala(false);
                  setEscalaBloqueada(true);
                  setFeedback("Escala gravada e bloqueada.");
                } finally {
                  setSalvando(false);
                }
              }}
              className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              {salvando ? "A gravar..." : "Gravar"}
            </button>
          ) : (
            isAdminEscala && (
              <button
                type="button"
                onClick={() => {
                  setEscalaBloqueada(false);
                  setEditandoEscala(true);
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold"
              >
                Editar
              </button>
            )
          )}
        </div>
      </div>

      <form onSubmit={async (e) => {
        e.preventDefault();
        if (!novaDataFeriado) return;
        const updated = { ...feriadosExtras, [novaDataFeriado]: (novoNomeFeriado || "").trim() || "Feriado" };
        setFeriadosExtras(updated); setNovoNomeFeriado("");
        await setDoc(doc(db, "escalas_mensais", novaDataFeriado.slice(0, 7)), { feriadosExtras: updated, atualizadoPor: userEmail || EMAIL_ADMIN, atualizadoEm: serverTimestamp() }, { merge: true });
        setFeedback(`Feriado ${formatarDataBR(novaDataFeriado)} marcado com FR.`);
      }} className="bg-white rounded-2xl border p-3.5 flex flex-wrap items-end gap-2.5 text-xs">
        <input type="date" value={novaDataFeriado} onChange={(e) => setNovaDataFeriado(e.target.value)} className="border rounded-lg px-2.5 py-1.5" />
        <input value={novoNomeFeriado} onChange={(e) => setNovoNomeFeriado(e.target.value)} placeholder="Descrição do feriado" className="border rounded-lg px-3 py-1.5 flex-1 min-w-[180px]" />
        <button type="submit" className="px-3.5 py-2 rounded-xl bg-amber-500 text-white font-bold">Marcar Feriado (FR)</button>
      </form>

      {feedback && <div className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-4 py-2.5 text-xs font-semibold">{feedback}</div>}

      <div className="bg-white rounded-2xl border overflow-x-auto shadow-sm">
        <table className="w-full text-[11px] text-center border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b">
              <th className="p-2 text-left sticky left-0 bg-slate-100 z-10 min-w-[115px]">Funcionária</th>
              {diasVisiveis.map(({ dia, iso }) => (
                <th key={iso} className={`p-1.5 border-l min-w-[38px] font-bold ${mapaFeriadosMes[iso] ? "bg-yellow-200 text-yellow-950" : ""}`}>
                  <div>{dia}</div>
                  {mapaFeriadosMes[iso] && <div className="text-[9px] font-black">FR</div>}
                </th>
              ))}
              <th className="p-2 border-l bg-slate-200/70 font-bold">Total F</th>
            </tr>
            <tr className="bg-slate-50 border-b text-[10px]">
              <th className="p-1.5 text-left sticky left-0 bg-slate-50 z-10">Dia Semana</th>
              {diasVisiveis.map(({ iso, sigla }) => <th key={iso} className={`p-1 border-l ${mapaFeriadosMes[iso] ? "bg-yellow-200 text-yellow-950 font-bold" : ""}`}>{sigla}</th>)}
              <th className="p-1 border-l" />
            </tr>
          </thead>
          <tbody>
            {nomesFuncionarias.map((nome) => {
              const mapaNome = folgas[nome] || {};
              const totalF = diasVisiveis.reduce((acc, { dia }) => acc + (mapaNome[String(dia)] === "F" ? 1 : 0), 0);
              return (
                <tr key={nome} className="border-b last:border-b-0">
                  <td className="p-2 text-left font-bold sticky left-0 bg-white z-10 border-r">{nome}</td>
                  {diasVisiveis.map(({ dia, iso }) => {
                    const isF = mapaNome[String(dia)] === "F";
                    const isFR = Boolean(mapaFeriadosMes[iso]);
                    return (
                      <td key={iso} className={`p-0.5 border-l ${isFR ? "bg-yellow-100" : ""}`}>
                        <button type="button" onClick={() => alternarFolga(nome, dia)} className={`w-full py-1.5 rounded font-bold ${isFR ? "bg-yellow-300 text-yellow-950 border border-yellow-500" : isF ? "bg-amber-100 text-amber-900 border border-amber-300" : "text-slate-500 hover:bg-teal-50"}`}>
                          {isFR ? (isF ? "FR/F" : "FR") : isF ? "F" : "·"}
                        </button>
                      </td>
                    );
                  })}
                  <td className="p-2 border-l font-bold bg-slate-50">{totalF}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ViewLoja({ clientes, movimentacoesCaixa, registrosMaquinas, atendentes, userEmail }) {
  const [subLoja, setSubLoja] = useState("caixa");
  const abas = [
    ["caixa", "Caixa", Wallet],
    ["maquinas", "Máquinas", Cpu],
    ["escalas", "Escalas", Calendar],
    ["aniversarios", "Aniversários", Cake],
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border p-3 flex flex-wrap gap-1.5 text-xs">
        {abas.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubLoja(id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold ${
              subLoja === id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {subLoja === "caixa" && <ViewCaixa movimentacoes={movimentacoesCaixa} />}
      {subLoja === "maquinas" && <ViewMaquinas registrosMaquinas={registrosMaquinas} />}
      {subLoja === "escalas" && <ViewEscalas atendentes={atendentes} userEmail={userEmail} />}
      {subLoja === "aniversarios" && <ViewAniversarios clientes={clientes} />}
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
  const [modoContratoPacoteId, setModoContratoPacoteId] = useState(params.get("modo") === "contrato" ? params.get("pacoteId") || "" : "");
  const [enviadoPublico, setEnviadoPublico] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState("agenda");
  const [clientesBrutos, setClientesBrutos] = useState([]);
  const [pacotes, setPacotes] = useState([]);
  const [atendentes, setAtendentes] = useState([]);
  const [movimentacoesCaixa, setMovimentacoesCaixa] = useState([]);
  const [registrosMaquinas, setRegistrosMaquinas] = useState([]);
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [modalLinkAberto, setModalLinkAberto] = useState(false);
  const [clienteContratoModal, setClienteContratoModal] = useState(null);
  const [pacoteContratoModalId, setPacoteContratoModalId] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [formDados, setFormDados] = useState(criarFormularioVazio());
  const [salvando, setSalvando] = useState(false);
  const [mesclando, setMesclando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const isAdmin = (user?.email || "").trim().toLowerCase() === EMAIL_ADMIN;
  const clientes = useMemo(() => consolidarClientesDuplicados(clientesBrutos), [clientesBrutos]);
  const gruposDuplicadosQtd = useMemo(
    () => clientes.filter((c) => (c.idsMesclados?.length || 1) > 1).length,
    [clientes]
  );

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setCarregandoAuth(false); }), []);
  useEffect(() => {
    if (!user && abaAtiva === "admin") setAbaAtiva("agenda");
    if (user && !isAdmin && abaAtiva === "admin") setAbaAtiva("agenda");
  }, [user, isAdmin, abaAtiva]);
  useEffect(() => {
    if (!user || modoCliente || modoContratoId) return;
    const unsubC = onSnapshot(query(collection(db, "clientes"), orderBy("criadoEm", "desc")), (s) => setClientesBrutos(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubP = onSnapshot(query(collection(db, "pacotes"), orderBy("criadoEm", "desc")), (s) => setPacotes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubA = onSnapshot(query(collection(db, "atendentes"), orderBy("criadoEm", "desc")), (s) => setAtendentes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubX = onSnapshot(query(collection(db, "caixa"), orderBy("criadoEm", "desc")), (s) => setMovimentacoesCaixa(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubM = onSnapshot(query(collection(db, "maquinas"), orderBy("mes", "desc")), (s) => setRegistrosMaquinas(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { unsubC(); unsubP(); unsubA(); unsubX(); unsubM(); };
  }, [user, modoCliente, modoContratoId]);

  useEffect(() => {
    if (!user || modoCliente || modoContratoId) return;
    const unsubPub = onSnapshot(collection(db, "contratos_publicos"), async (snap) => {
      for (const d of snap.docs) {
        const pub = d.data();
        if (!pub?.assinado || !pub?.clienteId || !pub?.contrato?.assinaturaContrato) continue;
        const cliRef = doc(db, "clientes", pub.clienteId);
        const cliSnap = await getDoc(cliRef);
        if (!cliSnap.exists()) continue;
        const cliData = cliSnap.data();
        const listaAtual = obterPacotesCliente({ id: cliSnap.id, ...cliData });
        const idPac = pub.pacoteId || cliData.pacoteAtivoId || "pct-principal";
        const pctExistente = listaAtual.find((p) => p.id === idPac);
        if (pctExistente?.contrato?.assinaturaContrato) continue;

        const novaLista = listaAtual.some((p) => p.id === idPac)
          ? listaAtual.map((p) =>
              p.id === idPac ? { ...p, nome: pub.contrato.plano || p.nome, contrato: pub.contrato } : p
            )
          : [
              {
                id: idPac,
                nome: pub.contrato.plano || "Pacote",
                contrato: pub.contrato,
                sessoesRealizadas: [],
                criadoEm: pub.contrato.dataContrato || toIsoLocal(new Date()),
              },
              ...listaAtual,
            ];

        await updateDoc(cliRef, {
          pacotesCliente: novaLista,
          pacoteAtivoId: idPac,
          contrato: pub.contrato,
          contratoAssinado: true,
          contratoAssinadoEm: pub.assinadoEm || pub.contrato.dataHoraAssinatura || "",
          crmStatus: "Fechado",
          atualizadoEm: serverTimestamp(),
        });
      }
    });
    return () => unsubPub();
  }, [user, modoCliente, modoContratoId]);

  if (modoContratoId) {
    return (
      <PaginaPublicaContrato
        clienteId={modoContratoId}
        pacoteId={modoContratoPacoteId}
        user={user}
        onVoltarCRM={() => {
          setModoContratoId("");
          setModoContratoPacoteId("");
          window.history.pushState({}, "", window.location.pathname);
        }}
      />
    );
  }

  const cpfJaExiste = (cpf, ignorarId = null) => {
    const dig = soDigitos(cpf);
    return Boolean(dig) && clientesBrutos.some((c) => c.id !== ignorarId && soDigitos(c.cpf) === dig);
  };

  const mesclarDuplicadosNoFirestore = async () => {
    if (mesclando) return;
    const grupos = clientes.filter((c) => (c.idsMesclados?.length || 1) > 1);
    if (!grupos.length) return alert("Não há fichas duplicadas para mesclar.");
    if (!window.confirm(`Mesclar ${grupos.length} cliente(s) duplicada(s), reunindo todos os pacotes numa única ficha e removendo as cópias extras?`)) return;

    setMesclando(true);
    try {
      let removidos = 0;
      for (const c of grupos) {
        const extras = (c.idsMesclados || []).filter((id) => id !== c.id);
        await updateDoc(doc(db, "clientes", c.id), {
          dataNasc: c.dataNasc || "",
          cpf: c.cpf || "",
          celular: c.celular || "",
          email: c.email || "",
          pacotesCliente: c.pacotesCliente || [],
          pacoteAtivoId: c.pacoteAtivoId || "",
          contrato: c.contrato || criarContratoVazio(),
          sessoesRealizadas: c.sessoesRealizadas || [],
          atualizadoEm: serverTimestamp(),
        });
        for (const extraId of extras) {
          await deleteDoc(doc(db, "clientes", extraId));
          removidos++;
        }
      }
      alert(`Concluído! ${grupos.length} cliente(s) consolidados e ${removidos} ficha(s) duplicada(s) removida(s).`);
    } finally {
      setMesclando(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault(); setErroLogin("");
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
    ...(isAdmin ? [{ id: "admin", label: "Admin", icon: ShieldCheck }] : []),
    { id: "agenda", label: "Agenda", icon: Calendar },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "contrato_venda", label: "Contrato e Venda", icon: FileText },
    { id: "acrescentar_pacote", label: "Acrescentar Pacote", icon: PackagePlus },
    { id: "loja", label: "Loja", icon: Store },
    { id: "relatorios", label: "Relatórios", icon: BarChart3 },
  ];

  const clientesFiltrados = clientes.filter((c) => `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(busca.toLowerCase())).sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));

  const pacotesModalCliente = clienteContratoModal ? obterPacotesCliente(clienteContratoModal) : [];
  const pacoteSelecionadoModal =
    pacotesModalCliente.find((p) => p.id === pacoteContratoModalId) ||
    obterPacoteAtivo(clienteContratoModal);

  const contratoArquivadoModal = clienteContratoModal
    ? {
        ...criarContratoVazio(),
        ...(pacoteSelecionadoModal?.contrato || clienteContratoModal.contrato || {}),
        assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
      }
    : null;

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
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

      <main className="max-w-7xl mx-auto px-4 py-5 min-w-0">
        {abaAtiva === "agenda" && <ViewAgenda clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "contrato_venda" && <ViewContratoVenda clientes={clientes} pacotes={pacotes} />}
        {abaAtiva === "acrescentar_pacote" && <ViewAcrescentarPacote clientes={clientes} userEmail={user.email} />}
        {abaAtiva === "loja" && (
          <ViewLoja
            clientes={clientes}
            movimentacoesCaixa={movimentacoesCaixa}
            registrosMaquinas={registrosMaquinas}
            atendentes={atendentes}
            userEmail={user.email}
          />
        )}
        {abaAtiva === "relatorios" && <ViewRelatorios clientes={clientes} />}
        {abaAtiva === "admin" && isAdmin && <ViewAdmin clientes={clientes} pacotes={pacotes} atendentes={atendentes} userEmail={user.email} />}
        {abaAtiva === "clientes" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, CPF ou celular..." className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-sm" />
              </div>
              {gruposDuplicadosQtd > 0 && (
                <button
                  type="button"
                  disabled={mesclando}
                  onClick={mesclarDuplicadosNoFirestore}
                  className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-amber-700 disabled:opacity-50"
                >
                  <Merge className="w-4 h-4" />
                  {mesclando ? "Mesclando..." : `Mesclar duplicados (${gruposDuplicadosQtd})`}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clientesFiltrados.map((c) => {
                const pacotesCli = obterPacotesCliente(c);
                const ativo = obterPacoteAtivo(c);
                const expirado = isPlanoExpirado(ativo?.contrato?.validadeAte || c.contrato?.validadeAte);
                const contratosArquivados = pacotesCli.filter(
                  (p) => p.contrato?.plano || p.contrato?.assinaturaContrato || Number(p.contrato?.numSessoes) > 0
                );
                const temAssinado = contratosArquivados.some((p) => Boolean(p.contrato?.assinaturaContrato)) || Boolean(c.contrato?.assinaturaContrato);
                return (
                  <div key={c.id} className={`bg-white rounded-2xl border p-4 space-y-2 ${expirado ? "border-rose-300" : "border-slate-200"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-slate-800">{c.nome}</p>
                        <p className="text-xs text-slate-500">{c.cpf || "Sem CPF"} • {c.celular}</p>
                        {c.dataNasc && (
                          <p className="text-[11px] text-slate-500">Nasc.: {formatarDataBR(c.dataNasc)}</p>
                        )}
                        {pacotesCli.length > 0 && <p className="text-[11px] text-teal-800 font-medium mt-1">{pacotesCli.length} pacote(s) • Ativo: {ativo?.nome || ativo?.contrato?.plano || "Pacote"}</p>}
                        {temAssinado && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Contrato assinado
                          </span>
                        )}
                      </div>
                      {expirado && (
                        <button onClick={() => prolongarValidadeNoFirebase(c.id, c.nome, ativo?.contrato?.validadeAte || c.contrato?.validadeAte)} className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold flex items-center gap-1">
                          <CalendarPlus className="w-3.5 h-3.5" /> Prolongar
                        </button>
                      )}
                    </div>
                    {contratosArquivados.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {contratosArquivados.map((pct, idx) => (
                          <button
                            key={pct.id}
                            type="button"
                            onClick={() => {
                              setClienteContratoModal(c);
                              setPacoteContratoModalId(pct.id);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border ${
                              pct.contrato?.assinaturaContrato
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-teal-50 text-teal-800 border-teal-200"
                            }`}
                          >
                            <FileText className="w-3 h-3" />
                            {pct.nome || pct.contrato?.plano || `Contrato ${idx + 1}`}
                            {pct.contrato?.assinaturaContrato ? " ✓" : ""}
                          </button>
                        ))}
                      </div>
                    )}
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

      {clienteContratoModal && contratoArquivadoModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-slate-50 w-full max-w-4xl rounded-2xl p-4 sm:p-5 space-y-3 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center print:hidden">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-slate-800 text-sm">Contrato Arquivado — {clienteContratoModal.nome}</h2>
                {contratoArquivadoModal.assinaturaContrato && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Contrato assinado
                  </span>
                )}
              </div>
              <button onClick={() => { setClienteContratoModal(null); setPacoteContratoModalId(""); }}><X className="w-5 h-5" /></button>
            </div>
            {pacotesModalCliente.length > 1 && (
              <select
                value={pacoteSelecionadoModal?.id || ""}
                onChange={(e) => setPacoteContratoModalId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-xs bg-white print:hidden"
              >
                {pacotesModalCliente.map((p, i) => (
                  <option key={p.id} value={p.id}>
                    {p.nome || p.contrato?.plano || `Contrato ${i + 1}`}
                    {p.contrato?.assinaturaContrato ? " (Assinado)" : " (Pendente)"}
                  </option>
                ))}
              </select>
            )}
            <ContratoIntegralDocumento
              cliente={clienteContratoModal}
              contrato={contratoArquivadoModal}
              pacoteId={pacoteSelecionadoModal?.id || ""}
              somenteLeituraEAssinatura={true}
              ocultarControlesAposAssinatura={Boolean(contratoArquivadoModal.assinaturaContrato)}
            />
          </div>
        </div>
      )}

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

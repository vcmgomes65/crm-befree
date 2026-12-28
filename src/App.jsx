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

const soDigitos = (str) => (str || "").replace(/\D/g, "");
const normalizarTexto = (txt = "") =>
  txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").toLowerCase().trim();

const normalizarHora = (h = "") => {
  const m = String(h || "").trim().match(/^(\d{1,2}):(\d{2})/);
  if (!m) return String(h || "").trim();
  return `${String(Number(m[1])).padStart(2, "0")}:${m[2]}`;
};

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
  if (Array.isArray(cliente?.pacotesCliente) && cliente.pacotesCliente.length > 0) return cliente.pacotesCliente;
  const ct = cliente?.contrato || {};
  const sess = Array.isArray(cliente?.sessoesRealizadas) ? cliente.sessoesRealizadas : [];
  if (!((ct.plano || "").trim() || Number(ct.numSessoes) > 0 || ct.assinaturaContrato || sess.length > 0)) return [];
  return [{ id: "pct-principal", nome: ct.plano || "Pacote Principal", contrato: { ...criarContratoVazio(), ...ct }, sessoesRealizadas: sess }];
};

const obterPacoteAtivo = (cliente) => {
  const lista = obterPacotesCliente(cliente);
  if (!lista.length) return null;
  return lista.find((p) => p.id === cliente?.pacoteAtivoId) || lista[0];
};

const adicionarMinutosHora = (horaStr, minutos) => {
  const [h, m] = (horaStr || "08:00").split(":").map(Number);
  const total = Math.min(23 * 60 + 59, Math.max(0, (h || 0) * 60 + (m || 0) + minutos));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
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
  } catch {}
  whatsappWinRef.current = window.open(url, WHATSAPP_WINDOW_NAME, "noopener,noreferrer");
  whatsappWinRef.current?.focus?.();
};

const formatarBRL = (val) => Number(val || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const isPlanoExpirado = (validadeAte) => Boolean(validadeAte) && validadeAte < new Date().toISOString().split("T")[0];
const normalizarDataIso = (valor) => {
  if (!valor) return "";
  const str = String(valor).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const br = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return br ? `${br[3]}-${br[2]}-${br[1]}` : "";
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
  return `${dt.toLocaleDateString("pt-BR", { weekday: "long" })} • ${formatarDataBR(iso)}`;
};
const toIsoLocal = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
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
const tecnicaPadraoPorSala = (nomeSala) => ((nomeSala || "").includes("02") ? "IVANIA" : "HELOISA");
const normalizarTecnica = (nome) => {
  const limpo = (nome || "").trim();
  if (!limpo) return "";
  if (normalizarTexto(limpo) === "heloize") return "HELOISA";
  return limpo.toUpperCase();
};

const calcularPascoaIso = (ano) => {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return toIsoLocal(new Date(ano, mes - 1, dia));
};

const obterFeriadosDoAno = (ano) => {
  const mapa = {};
  for (const [mmdd, nome] of Object.entries(FERIADOS_NACIONAIS_FIXOS)) mapa[`${ano}-${mmdd}`] = nome;
  const pascoa = parseIsoLocal(calcularPascoaIso(ano));
  const addD = (n, label) => { const d = new Date(pascoa); d.setDate(pascoa.getDate() + n); mapa[toIsoLocal(d)] = label; };
  addD(-47, "Carnaval"); addD(-2, "Sexta-feira Santa"); addD(60, "Corpus Christi");
  return mapa;
};

function ViewAdmin({ clientes = [], pacotes = [], atendentes = [], userEmail = "" }) {
  const hoje = toIsoLocal(new Date());
  const [sub, setSub] = useState("atendentes");
  const [feedback, setFeedback] = useState("");
  const [agendamentosAdmin, setAgendamentosAdmin] = useState([]);
  const [limpandoAgDup, setLimpandoAgDup] = useState(false);

  useEffect(() => {
    const u = onSnapshot(query(collection(db, "agendamentos"), orderBy("data", "asc")), (s) =>
      setAgendamentosAdmin(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return u;
  }, []);

  const duplicadosDetectados = useMemo(() => {
    const grupos = new Map();
    for (const a of agendamentosAdmin) {
      if (a.status === "Cancelado") continue;
      const dataNorm = normalizarDataIso(a.data) || String(a.data || "").trim();
      const horaNorm = normalizarHora(a.horaInicio || a.hora || "");
      const clienteChave = a.clienteId ? `id:${a.clienteId}` : `nome:${normalizarTexto(a.clienteNome || "")}`;
      const chave = `${dataNorm}|${horaNorm}|${clienteChave}`;
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(a);
    }

    const paraRemover = [];
    for (const itens of grupos.values()) {
      if (itens.length <= 1) continue;
      const ordenados = [...itens].sort((a, b) => {
        const sA = a.status === "Concluído" ? 0 : 1;
        const sB = b.status === "Concluído" ? 0 : 1;
        if (sA !== sB) return sA - sB;
        return String(a.id).localeCompare(String(b.id));
      });
      paraRemover.push(...ordenados.slice(1));
    }
    return paraRemover;
  }, [agendamentosAdmin]);

    const limparAgendamentosDuplicados = async () => {
    const parseMinutos = (h = "") => {
      const m = String(h || "").trim().match(/^(\d{1,2}):(\d{2})/);
      return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
    };

    const ativos = agendamentosAdmin.filter((a) => a.status !== "Cancelado");
    const porClienteData = new Map();

    for (const a of ativos) {
      const dataNorm = normalizarDataIso(a.data) || String(a.data || "").trim();
      const cliKey = a.clienteId
        ? `id:${a.clienteId}`
        : `nome:${normalizarTexto(a.clienteNome || "")}`;
      const chave = `${dataNorm}|${cliKey}`;
      if (!porClienteData.has(chave)) porClienteData.set(chave, []);
      porClienteData.get(chave).push({
        ...a,
        _min: parseMinutos(a.horaInicio || a.hora || ""),
      });
    }

    const paraRemover = [];
    const idsMarcados = new Set();

    for (const itens of porClienteData.values()) {
      if (itens.length <= 1) continue;

      const ordenados = [...itens].sort((a, b) => {
        const sA = a.status === "Concluído" ? 0 : 1;
        const sB = b.status === "Concluído" ? 0 : 1;
        if (sA !== sB) return sA - sB;
        if (a._min !== b._min) return a._min - b._min;
        return String(a.id).localeCompare(String(b.id));
      });

      const keeper = ordenados[0];
      for (let i = 1; i < ordenados.length; i++) {
        const atual = ordenados[i];
        const mesmaHoraExata = keeper._min === atual._min;
        const diferencaAte60Min =
          keeper._min >= 0 && atual._min >= 0 && Math.abs(keeper._min - atual._min) <= 60;
        const mesmaSala = (keeper.sala || "SALA 01") === (atual.sala || "SALA 01");

        if ((mesmaHoraExata || (diferencaAte60Min && mesmaSala)) && !idsMarcados.has(atual.id)) {
          idsMarcados.add(atual.id);
          paraRemover.push(atual);
        }
      }
    }

    if (!paraRemover.length) {
      setFeedback(
        `Nenhum duplicado encontrado (analisados: ${ativos.length} agendamentos ativos).`
      );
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
      const tamanhoLote = 10;
      for (let i = 0; i < paraRemover.length; i += tamanhoLote) {
        const lote = paraRemover.slice(i, i + tamanhoLote);
        const resultados = await Promise.allSettled(
          lote.map((item) => deleteDoc(doc(db, "agendamentos", item.id)))
        );
        for (const r of resultados) {
          if (r.status === "fulfilled") removidos++;
          else falhas++;
        }
      }
      setFeedback(
        `Limpeza concluída: ${removidos} removido(s)${falhas ? ` • ${falhas} falha(s) de permissão/rede` : ""}.`
      );
    } finally {
      setLimpandoAgDup(false);
    }
  };
  return (
    <div className="space-y-4 text-xs">
      <div className="bg-white rounded-2xl border p-3 flex flex-wrap items-center gap-2">
        {[["atendentes", "Atendentes"], ["pacotes", "Pacotes"], ["pagseguro", "PagSeguro"]].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setSub(id)} className={`px-3.5 py-2 rounded-xl font-bold ${sub === id ? "bg-teal-600 text-white" : "bg-slate-100"}`}>{label}</button>
        ))}
        <button
          type="button"
          onClick={limparAgendamentosDuplicados}
          disabled={limpandoAgDup}
          className="ml-auto px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
          {limpandoAgDup ? "Limpando..." : `Limpar Agendamentos Duplicados (${duplicadosDetectados.length})`}
        </button>
      </div>
      {feedback && <div className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-4 py-2.5 font-semibold">{feedback}</div>}
      <div className="bg-white rounded-2xl border p-4 text-slate-600">
        {sub === "atendentes" && <p>Atendentes cadastradas: {atendentes.length}</p>}
        {sub === "pacotes" && <p>Pacotes cadastrados: {pacotes.length}</p>}
        {sub === "pagseguro" && <p>Gestão PagSeguro ativa para {userEmail || EMAIL_ADMIN} ({hoje}).</p>}
      </div>
    </div>
  );
}

function ViewAgenda({ clientes, atendentes }) {
  const hoje = toIsoLocal(new Date());
  const amanha = somarDiasIso(1);
  const emDoisDias = somarDiasIso(2);
  const [dataFiltro, setDataFiltro] = useState(hoje);
  const [modoVisualizacao, setModoVisualizacao] = useState("dia");
  const [buscaNomeAgenda, setBuscaNomeAgenda] = useState("");
  const [agendamentos, setAgendamentos] = useState([]);
  const [salvandoAg, setSalvandoAg] = useState(false);
  const [sala, setSala] = useState("SALA 01");
  const [clienteId, setClienteId] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [celular, setCelular] = useState("");
  const [data, setData] = useState(hoje);
  const [horaInicio, setHoraInicio] = useState("08:00");
  const [regiao, setRegiao] = useState("");
  const [tecnica, setTecnica] = useState("HELOISA");

  useEffect(() => {
    const u = onSnapshot(query(collection(db, "agendamentos"), orderBy("data", "asc")), (s) =>
      setAgendamentos(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return u;
  }, []);

  const mapaClientesPorId = useMemo(() => Object.fromEntries(clientes.map((c) => [c.id, c])), [clientes]);
  const resolverCelular = (ag) => ag?.celular || mapaClientesPorId[ag?.clienteId]?.celular || "";

  const salvarAgendamento = async (e) => {
    e.preventDefault();
    if (salvandoAg) return;
    const nomeFinal = (clienteNome || mapaClientesPorId[clienteId]?.nome || "").trim();
    if (!nomeFinal) return alert("Selecione uma cliente.");
    const horaNorm = normalizarHora(horaInicio);
    const jaExiste = agendamentos.some(
      (a) =>
        a.status !== "Cancelado" &&
        normalizarDataIso(a.data) === data &&
        normalizarHora(a.horaInicio || a.hora || "") === horaNorm &&
        normalizarTexto(a.clienteNome || "") === normalizarTexto(nomeFinal)
    );
    if (jaExiste && !window.confirm(`Já existe agendamento de ${nomeFinal} em ${formatarDataBR(data)} às ${horaNorm}. Criar mesmo assim?`)) return;

    setSalvandoAg(true);
    try {
      await addDoc(collection(db, "agendamentos"), {
        sala, clienteId: clienteId || null, clienteNome: nomeFinal, celular: celular.trim(),
        data, hora: horaNorm, horaInicio: horaNorm, horaFim: adicionarMinutosHora(horaNorm, 30),
        regiao: regiao.trim() || "Área", tecnica: normalizarTecnica(tecnica) || tecnicaPadraoPorSala(sala),
        status: "Agendado", criadoEm: serverTimestamp(),
      });
      setClienteId(""); setClienteNome(""); setCelular(""); setRegiao("");
    } finally {
      setSalvandoAg(false);
    }
  };

  const listaDoDia = agendamentos.filter(
    (a) => normalizarDataIso(a.data) === dataFiltro && (!buscaNomeAgenda.trim() || normalizarTexto(a.clienteNome || "").includes(normalizarTexto(buscaNomeAgenda)))
  );

  const doisDiasAntes = agendamentos.filter((a) => normalizarDataIso(a.data) === emDoisDias && a.status !== "Cancelado");
  const umDiaAntes = agendamentos.filter((a) => normalizarDataIso(a.data) === amanha && a.status !== "Confirmado" && a.status !== "Cancelado");
  const confirmadosHoje = agendamentos.filter((a) => normalizarDataIso(a.data) === hoje && a.status === "Confirmado");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        {[
          ["2 Dias Antes", doisDiasAntes, "Confirmar", "bg-sky-50 border-sky-200", "bg-emerald-600"],
          ["1 Dia Antes", umDiaAntes, "Cobrar", "bg-amber-50 border-amber-200", "bg-amber-600"],
          ["No Dia", confirmadosHoje, "Avisar", "bg-emerald-50 border-emerald-200", "bg-teal-600"],
        ].map(([titulo, itens, rotulo, box, btn]) => (
          <div key={titulo} className={`border rounded-2xl p-3 space-y-2 ${box}`}>
            <p className="font-bold flex items-center gap-1"><BellRing className="w-4 h-4" /> {titulo}</p>
            {itens.map((a) => {
              const zap = formatarWhatsAppLink(resolverCelular(a), `Olá ${a.clienteNome}! Sessão em ${formatarDataBR(a.data)} às ${a.horaInicio || a.hora}.`);
              return (
                <div key={a.id} className="bg-white rounded-xl border p-2 flex justify-between items-center gap-2">
                  <span className="truncate"><strong>{a.clienteNome}</strong> • {a.hora}</span>
                  {zap && <button type="button" onClick={() => abrirWhatsAppMesmaAba(null, zap)} className={`px-2 py-1 rounded text-white font-semibold ${btn}`}>{rotulo}</button>}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <form onSubmit={salvarAgendamento} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs">
        <select value={clienteId} onChange={(e) => { const c = clientes.find((x) => x.id === e.target.value); setClienteId(e.target.value); setClienteNome(c?.nome || ""); setCelular(c?.celular || ""); }} className="sm:col-span-2 border rounded-lg px-3 py-2 bg-white">
          <option value="">Selecionar cliente...</option>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} className="border rounded-lg px-3 py-2" />
        <input type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} className="border rounded-lg px-3 py-2" />
        <select value={sala} onChange={(e) => setSala(e.target.value)} className="border rounded-lg px-3 py-2 bg-white">{SALAS_AGENDA.map((s) => <option key={s}>{s}</option>)}</select>
        <button disabled={salvandoAg} className="rounded-xl bg-teal-600 text-white font-bold disabled:opacity-50">{salvandoAg ? "Salvando..." : `Agendar em ${sala}`}</button>
        <input value={regiao} onChange={(e) => setRegiao(e.target.value)} placeholder="Áreas (ex.: Axila, Virilha)" className="sm:col-span-4 border rounded-lg px-3 py-2" />
        <select value={tecnica} onChange={(e) => setTecnica(e.target.value)} className="sm:col-span-2 border rounded-lg px-3 py-2 bg-white">
          {[...TECNICAS_PADRAO, ...atendentes.map((a) => normalizarTecnica(a?.nome)).filter(Boolean)].filter((v, i, arr) => arr.indexOf(v) === i).map((t) => <option key={t}>{t}</option>)}
        </select>
      </form>

      <div className="bg-white rounded-2xl border overflow-x-auto">
        <div className="px-4 py-3 border-b bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-sm font-bold text-slate-800 mr-2">{formatarDiaSemanaDataBR(dataFiltro)}</h3>
            {[["dia", "DIA"], ["semana", "SEMANA"], ["mes", "MES"]].map(([m, label]) => (
              <button key={m} type="button" onClick={() => setModoVisualizacao(m)} className={`px-2.5 py-1 rounded-md text-xs font-bold ${modoVisualizacao === m ? "bg-teal-600 text-white" : "bg-white border"}`}>{label}</button>
            ))}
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

        <div className="min-w-[860px] divide-y">
          {HORARIOS_GRADE.map((slot) => (
            <div key={slot} className="grid grid-cols-[68px_1fr_1fr_1fr_1fr] min-h-[56px]">
              <div className="p-2 text-right pr-2.5 text-[11px] font-semibold text-slate-500 border-r">{slot}</div>
              {SALAS_AGENDA.map((nomeSala) => (
                <div key={nomeSala} className="p-1.5 space-y-1 border-r last:border-r-0">
                  {listaDoDia
                    .filter((a) => (a.sala || "SALA 01") === nomeSala && normalizarHora(a.horaInicio || a.hora || "").startsWith(slot.slice(0, 2)))
                    .map((a) => (
                      <div key={a.id} className={`rounded-lg border p-2 text-[11px] space-y-1 ${STATUS_AGENDAMENTO_CORES[a.status] || STATUS_AGENDAMENTO_CORES.Agendado}`}>
                        <div className="flex justify-between items-start gap-1">
                          <span className="font-bold">{normalizarHora(a.horaInicio || a.hora)} • {a.clienteNome}</span>
                          <div className="flex gap-1 shrink-0">
                            {formatarWhatsAppLink(resolverCelular(a)) && (
                              <button type="button" onClick={() => abrirWhatsAppMesmaAba(null, formatarWhatsAppLink(resolverCelular(a)))} className="p-0.5 bg-emerald-600 text-white rounded"><MessageCircle className="w-3.5 h-3.5" /></button>
                            )}
                            <button type="button" onClick={() => deleteDoc(doc(db, "agendamentos", a.id))} className="p-0.5 bg-white/80 rounded text-rose-700"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <p className="truncate"><strong>Áreas:</strong> {a.regiao}</p>
                        <select
                          translate="no"
                          value={a.status || "Agendado"}
                          onChange={(e) => updateDoc(doc(db, "agendamentos", a.id), { status: e.target.value })}
                          className="w-full border rounded px-1.5 py-0.5 text-[10px] bg-white"
                        >
                          {Object.keys(STATUS_AGENDAMENTO_CORES).map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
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
  const [feedback, setFeedback] = useState("");
  const mesRef = (dataRef || hojeIso).slice(0, 7);

  const nomesFuncionarias = useMemo(() => {
    const base = ["SARA", "HELOISA", "IVANIA"];
    const extras = atendentes.map((a) => normalizarTecnica(a?.nome)).filter((n) => n && !base.includes(n));
    return [...base, ...extras];
  }, [atendentes]);

  const { ano, mesIdx, diasLista } = useMemo(() => {
    const [yStr, mStr] = mesRef.split("-");
    const y = Number(yStr) || 2026, m = Math.min(11, Math.max(0, (Number(mStr) || 12) - 1));
    const total = new Date(y, m + 1, 0).getDate();
    return {
      ano: y, mesIdx: m,
      diasLista: Array.from({ length: total }, (_, i) => {
        const dia = i + 1, dt = new Date(y, m, dia);
        return { dia, iso: toIsoLocal(dt), dow: dt.getDay(), sigla: dt.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "").toUpperCase().slice(0, 3) };
      }),
    };
  }, [mesRef]);

  const mapaFeriadosMes = useMemo(() => {
    const baseAno = obterFeriadosDoAno(ano);
    const out = {};
    for (const { iso } of diasLista) {
      if (baseAno[iso]) out[iso] = baseAno[iso];
      if (feriadosExtras[iso]) out[iso] = feriadosExtras[iso];
    }
    return out;
  }, [ano, diasLista, feriadosExtras]);

  const escalaBaseMes = useMemo(() => {
    const mapa = {};
    for (const nome of nomesFuncionarias) mapa[nome] = {};
    const sab = diasLista.filter((d) => d.dow === 6), dom = diasLista.filter((d) => d.dow === 0);
    const seg = diasLista.filter((d) => d.dow === 1), qui = diasLista.filter((d) => d.dow === 4);
    if (mapa.IVANIA) for (const d of [...sab, ...dom]) mapa.IVANIA[String(d.dia)] = "F";
    if (mapa.SARA) {
      sab.forEach((d, i) => { if (i % 2 === 0 || i === sab.length - 1) mapa.SARA[String(d.dia)] = "F"; });
      dom.forEach((d) => { mapa.SARA[String(d.dia)] = "F"; });
      qui.forEach((d, i) => { if (i % 2 === 1) mapa.SARA[String(d.dia)] = "F"; });
    }
    if (mapa.HELOISA) {
      sab.forEach((d, i) => { if (i === 0 || i % 2 === 1 || i === sab.length - 1) mapa.HELOISA[String(d.dia)] = "F"; });
      dom.forEach((d) => { mapa.HELOISA[String(d.dia)] = "F"; });
      seg.forEach((d, i) => { if (i % 2 === 1) mapa.HELOISA[String(d.dia)] = "F"; });
    }
    return mapa;
  }, [nomesFuncionarias, diasLista]);

  useEffect(() => {
    const u = onSnapshot(doc(db, "escalas_mensais", mesRef), (snap) => {
      if (snap.exists()) { setFolgas(snap.data()?.folgas || escalaBaseMes); setFeriadosExtras(snap.data()?.feriadosExtras || {}); }
      else { setFolgas(escalaBaseMes); setFeriadosExtras({}); }
    });
    return u;
  }, [mesRef, escalaBaseMes]);

  const diasVisiveis = useMemo(() => {
    if (modoVisao === "dia") return diasLista.filter((d) => d.iso === dataRef);
    if (modoVisao === "semana") {
      const base = parseIsoLocal(dataRef), inicio = new Date(base); inicio.setDate(base.getDate() - base.getDay());
      const setIso = new Set(Array.from({ length: 7 }, (_, i) => { const dt = new Date(inicio); dt.setDate(inicio.getDate() + i); return toIsoLocal(dt); }));
      return diasLista.filter((d) => setIso.has(d.iso));
    }
    return diasLista;
  }, [modoVisao, diasLista, dataRef]);

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-white rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-teal-800">Escalas</h2>
          {["dia", "semana", "mes"].map((m) => <button key={m} type="button" onClick={() => setModoVisao(m)} className={`px-2.5 py-1 rounded-md font-bold ${modoVisao === m ? "bg-teal-600 text-white" : "bg-slate-100"}`}>{m.toUpperCase()}</button>)}
          <input type="date" value={dataRef} onChange={(e) => setDataRef(e.target.value || hojeIso)} className="border rounded-lg px-2.5 py-1.5" />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setFolgas(escalaBaseMes)} className="px-3 py-2 rounded-xl border font-bold">Aplicar Padrão</button>
          <button type="button" onClick={async () => { await setDoc(doc(db, "escalas_mensais", mesRef), { mes: mesRef, ano, mesNumero: mesIdx + 1, folgas, feriadosExtras, atualizadoPor: userEmail || EMAIL_ADMIN, atualizadoEm: serverTimestamp() }, { merge: true }); setFeedback(`Escala ${mesRef} salva.`); }} className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold">Salvar Escala</button>
        </div>
      </div>
      <form onSubmit={async (e) => { e.preventDefault(); const up = { ...feriadosExtras, [novaDataFeriado]: (novoNomeFeriado || "").trim() || "Feriado" }; setFeriadosExtras(up); setNovoNomeFeriado(""); await setDoc(doc(db, "escalas_mensais", novaDataFeriado.slice(0, 7)), { feriadosExtras: up, atualizadoEm: serverTimestamp() }, { merge: true }); setFeedback("Feriado FR marcado."); }} className="bg-white rounded-2xl border p-3 flex flex-wrap gap-2">
        <input type="date" value={novaDataFeriado} onChange={(e) => setNovaDataFeriado(e.target.value)} className="border rounded-lg px-2.5 py-1.5" />
        <input value={novoNomeFeriado} onChange={(e) => setNovoNomeFeriado(e.target.value)} placeholder="Feriado" className="border rounded-lg px-3 py-1.5 flex-1" />
        <button className="px-3.5 py-2 rounded-xl bg-amber-500 text-white font-bold">Marcar FR</button>
      </form>
      {feedback && <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2 font-semibold">{feedback}</div>}
      <div className="bg-white rounded-2xl border overflow-x-auto">
        <table className="w-full text-[11px] text-center border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b">
              <th className="p-2 text-left sticky left-0 bg-slate-100">Funcionária</th>
              {diasVisiveis.map(({ dia, iso }) => <th key={iso} className={`p-1.5 border-l ${mapaFeriadosMes[iso] ? "bg-yellow-200 text-yellow-950 font-black" : ""}`}>{dia}{mapaFeriadosMes[iso] ? " FR" : ""}</th>)}
            </tr>
          </thead>
          <tbody>
            {nomesFuncionarias.map((nome) => (
              <tr key={nome} className="border-b">
                <td className="p-2 text-left font-bold sticky left-0 bg-white border-r">{nome}</td>
                {diasVisiveis.map(({ dia, iso }) => {
                  const isF = folgas[nome]?.[String(dia)] === "F", isFR = Boolean(mapaFeriadosMes[iso]);
                  return (
                    <td key={iso} className={`p-0.5 border-l ${isFR ? "bg-yellow-100" : ""}`}>
                      <button type="button" onClick={() => setFolgas((prev) => { const cur = { ...(prev[nome] || {}) }; if (cur[String(dia)] === "F") delete cur[String(dia)]; else cur[String(dia)] = "F"; return { ...prev, [nome]: cur }; })} className={`w-full py-1.5 rounded font-bold ${isFR ? "bg-yellow-300 text-yellow-950" : isF ? "bg-amber-100 text-amber-900" : "text-slate-400"}`}>
                        {isFR ? (isF ? "FR/F" : "FR") : isF ? "F" : "·"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [emailLogin, setEmailLogin] = useState("");
  const [senhaLogin, setSenhaLogin] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const [abaAtiva, setAbaAtiva] = useState("agenda");
  const [clientes, setClientes] = useState([]);
  const [pacotes, setPacotes] = useState([]);
  const [atendentes, setAtendentes] = useState([]);

  const isAdmin = (user?.email || "").trim().toLowerCase() === EMAIL_ADMIN;

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setCarregandoAuth(false); }), []);
  useEffect(() => {
    if (!user) return;
    const u1 = onSnapshot(query(collection(db, "clientes"), orderBy("criadoEm", "desc")), (s) => setClientes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u2 = onSnapshot(query(collection(db, "pacotes"), orderBy("criadoEm", "desc")), (s) => setPacotes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(query(collection(db, "atendentes"), orderBy("criadoEm", "desc")), (s) => setAtendentes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { u1(); u2(); u3(); };
  }, [user]);

  if (carregandoAuth) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Carregando...</div>;
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <form onSubmit={async (e) => { e.preventDefault(); setErroLogin(""); try { await signInWithEmailAndPassword(auth, emailLogin, senhaLogin); } catch { setErroLogin("E-mail ou senha incorretos."); } }} className="bg-white w-full max-w-sm rounded-2xl border p-7 space-y-4">
          <h1 className="text-xl font-bold text-teal-800 text-center">Befree CRM</h1>
          {erroLogin && <p className="text-xs text-rose-600">{erroLogin}</p>}
          <input type="email" required placeholder="E-mail" value={emailLogin} onChange={(e) => setEmailLogin(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
          <input type="password" required placeholder="Senha" value={senhaLogin} onChange={(e) => setSenhaLogin(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
          <button className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Entrar</button>
        </form>
      </div>
    );
  }

  const navItems = [
    { id: "agenda", label: "Agenda", icon: Calendar },
    { id: "escalas", label: "Escalas", icon: Calendar },
    ...(isAdmin ? [{ id: "admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-teal-800">Befree • Mamanguape</h1>
            <p className="text-[11px] text-slate-500">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => setAbaAtiva(id)} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold ${abaAtiva === id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
            <button type="button" onClick={() => signOut(auth)} className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"><LogOut className="w-4 h-4" /></button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5">
        {abaAtiva === "agenda" && <ViewAgenda clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "escalas" && <ViewEscalas atendentes={atendentes} userEmail={user.email} />}
        {abaAtiva === "admin" && isAdmin && <ViewAdmin clientes={clientes} pacotes={pacotes} atendentes={atendentes} userEmail={user.email} />}
      </main>
    </div>
  );
}

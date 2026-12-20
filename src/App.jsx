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
  deleteDoc,
  doc,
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
  AlertTriangle,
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
  ShieldAlert,
  Calendar,
  Users,
  Package,
  BarChart3,
  Wallet,
  UserCog,
  Lock,
  CalendarPlus,
  Cpu,
  Send,
  BellRing,
} from "lucide-react";

// ==========================================
// CONFIGURAÇÃO DO SEU FIREBASE (BEFREE)
// ==========================================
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

// Assinatura vetorial padrão da empresa (Victor Manuel da Silva Gomes / Befree)
const ASSINATURA_EMPRESA_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="110" viewBox="0 0 420 110">
      <rect width="420" height="110" fill="#ffffff"/>
      <path d="M22 72 C42 24, 58 22, 68 74 C76 48, 92 46, 106 66 C126 30, 152 34, 174 68 C196 50, 224 54, 250 66 C280 34, 318 42, 355 62" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
      <path d="M24 88 L392 84" fill="none" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="210" y="103" font-size="11" text-anchor="middle" fill="#334155" font-family="Arial, sans-serif">Victor Manuel da Silva Gomes • BEFREE DEPILAÇÃO A LASER LTDA</text>
    </svg>`
  );

// ==========================================
// CONSTANTES E OPÇÕES
// ==========================================
const COMO_CONHECEU = [
  "Vitrine da Loja",
  "Indicação",
  "Facebook",
  "Google",
  "Outdoor",
  "Parceria",
  "Panfleto",
  "Instagram",
];

const PROBLEMAS_DEPILACAO = [
  "Irritação",
  "Alergia",
  "Dura Pouco",
  "Mancha a Pele",
  "Foliculite",
  "Sensibilidade",
  "Vermelhidão",
  "Escurece a Pele",
  "Sente Dor",
  "Encrava Pelo",
];

const HISTORICO_ATUAL = [
  "Está Grávida ou amamentando",
  "Psoríase / Vitiligo",
  "Quelóides",
  "Epilepsia / Hemofilia",
  "Acne",
  "Dermatite / dermatomiosite",
  "Terapia esteróide ou hormonal",
  "Tatuagem ou micropigmentação",
  "Câncer de Pele / Melanoma",
  "Queimaduras / Enxerto cutâneo",
  "Tratamento de Radioterapia / Quimioterapia",
  "Herpes",
  "Cicatrizes",
  "Hemangioma",
  "Doença renal",
  "Diabetes insulino-dependente",
  "Neuropatia diabética",
  "Desequilíbrio hormonal",
  "Diabetes não insulino-dependente",
  "Pigmentação cutânea / Pintas",
  "Ovário policístico",
  "Lupus",
  "Hirsutismo / Hipertricose",
  "Doenças oculares",
];

const ALERTAS_CRITICOS = [
  "Está Grávida ou amamentando",
  "Quelóides",
  "Câncer de Pele / Melanoma",
  "Tratamento de Radioterapia / Quimioterapia",
  "Epilepsia / Hemofilia",
  "Lupus",
  "Diabetes insulino-dependente",
];

const PERGUNTAS_CLINICAS = [
  { id: "p1", label: "1. Está em tratamento médico ou endócrino?" },
  { id: "p2", label: "2. Está em tratamento estético?" },
  { id: "p3", label: "3. Usa medicamentos de uso contínuo?" },
  { id: "p4", label: "4. Realizou tratamentos de luz pulsada ou depilação a laser?" },
  { id: "p5", label: "5. Usou/usa ácido glicólico, retinóico ou outros ácidos na área a tratar?" },
  { id: "p6", label: "6. Realizou ou pretende realizar tratamento com toxina botulínica (botox) ou preenchimento no local?" },
  { id: "p7", label: "7. Usou ou usa Roacutan (Isotretinoína) ou medicamento similar?", critica: true },
  { id: "p9", label: "9. Tem algum implante, fio metálico, tatuagem ou maquiagem definitiva na área a tratar?" },
  { id: "p10", label: "10. Tem intenção de fazer uma tatuagem na área a ser depilada?" },
  { id: "p11", label: "11. Usa algum produto cosmético na pele?" },
  { id: "p12", label: "12. Tem problema de sensibilidade cutânea ou alguma alergia?" },
  { id: "p13", label: "13. É portador de alguma doença transmissível?" },
];

const STATUS_CRM = [
  "Novo Lead",
  "Em Contato",
  "Avaliação Agendada",
  "Orçamento Enviado",
  "Fechado",
  "Pós-venda",
  "Perdido",
];

const FORMAS_PAGAMENTO = [
  "Dinheiro",
  "PIX",
  "Cartão de Crédito",
  "Cartão de Débito",
  "Recorrente",
];

const SALAS_AGENDA = [
  "SALA 01",
  "ENCAIXES SALA 01",
  "SALA 02",
  "ENCAIXES SALA 02",
];

const STATUS_AGENDAMENTO_CORES = {
  Agendado: "bg-sky-100 border-sky-300 text-sky-950",
  Confirmado: "bg-emerald-100 border-emerald-300 text-emerald-950",
  Concluído: "bg-teal-100 border-teal-400 text-teal-950",
  Faltou: "bg-amber-100 border-amber-400 text-amber-950",
  Cancelado: "bg-rose-100 border-rose-300 text-rose-950",
};

const HORARIOS_GRADE = [
  "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
  "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
  "19:00", "19:30", "20:00",
];

const soDigitos = (str) => (str || "").replace(/\D/g, "");

const criarContratoVazio = () => ({
  plano: "",
  validadeAte: "",
  servicos: "",
  numSessoes: 0,
  valorUnitario: 0,
  desconto: 0,
  formaPagamento: "PIX",
  parcelas: 1,
  dataContrato: new Date().toISOString().split("T")[0],
  numeroNF: "",
  assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
  assinaturaContrato: "",
  leuContratoIntegra: false,
  aceiteTermos: false,
  dataHoraAssinatura: "",
  clienteNovo: true,
});

const criarFormularioVazio = () => ({
  crmStatus: "Novo Lead",
  anamneseStatus: "Pendente",
  responsavel: "Sara (Gerente)",
  proximoContato: "",
  observacoes: "",
  nome: "",
  sexo: "F",
  dataNasc: "",
  cpf: "",
  email: "",
  celular: "",
  profissao: "",
  endereco: "",
  bairro: "",
  cidade: "Mamanguape",
  cep: "",
  comoConheceu: [],
  problemasDepilacao: [],
  problemasDepilacaoOutro: "",
  expostoSol15Dias: "",
  bronzeadoAtualmente: "",
  reacaoSol: "",
  historico: [],
  respostas: PERGUNTAS_CLINICAS.reduce((acc, p) => {
    acc[p.id] = { valor: "", especificar: "" };
    return acc;
  }, {}),
  confirmacao: false,
  dataAssinatura: new Date().toISOString().split("T")[0],
  assinatura: "",
  contrato: criarContratoVazio(),
  sessoesRealizadas: [],
});

function verificarAlertas(cliente) {
  const alertas = [];
  if (cliente.expostoSol15Dias === "Sim") alertas.push("Exposição ao sol (<15 dias)");
  if (cliente.bronzeadoAtualmente === "Sim") alertas.push("Bronzeado(a) atualmente");
  (cliente.historico || []).forEach((item) => {
    if (ALERTAS_CRITICOS.includes(item)) alertas.push(item);
  });
  if (cliente.respostas?.p7?.valor === "Sim") alertas.push("Uso de Roacutan");
  return alertas;
}

function formatarWhatsAppLink(celular, mensagem = "") {
  const digitos = soDigitos(celular);
  if (!digitos) return null;
  const numero = digitos.startsWith("55") ? digitos : `55${digitos}`;
  const queryMsg = mensagem ? `?text=${encodeURIComponent(mensagem)}` : "";
  return `https://wa.me/${numero}${queryMsg}`;
}

function formatarEmailLink(email, assunto = "", corpo = "") {
  if (!email) return null;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}

function formatarBRL(val) {
  return Number(val || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function isPlanoExpirado(validadeAte) {
  if (!validadeAte) return false;
  const hojeIso = new Date().toISOString().split("T")[0];
  return validadeAte < hojeIso;
}

function formatarDataBR(iso) {
  if (!iso) return "-";
  const partes = iso.split("-");
  if (partes.length !== 3) return iso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function somarDiasIso(diasOffset) {
  const dt = new Date();
  dt.setDate(dt.getDate() + diasOffset);
  return dt.toISOString().split("T")[0];
}

function somarDiasBase(dataBaseIso, dias) {
  const hojeIso = new Date().toISOString().split("T")[0];
  const baseStr = dataBaseIso && dataBaseIso >= hojeIso ? dataBaseIso : hojeIso;
  const [ano, mes, dia] = baseStr.split("-").map(Number);
  const dt = new Date(ano, mes - 1, dia);
  dt.setDate(dt.getDate() + dias);
  return dt.toISOString().split("T")[0];
}

async function prolongarValidadeNoFirebase(clienteId, nomeCliente, validadeAtual) {
  const entrada = window.prompt(
    `Prolongar validade do pacote de ${nomeCliente || "cliente"}.\nValidade atual: ${formatarDataBR(validadeAtual)}\n\nQuantos dias deseja prolongar? (padrão: 30 dias)`,
    "30"
  );
  if (!entrada) return null;
  const dias = parseInt(entrada.trim(), 10);
  if (isNaN(dias) || dias <= 0) {
    alert("Informe um número válido de dias (ex.: 30, 45, 60).");
    return null;
  }
  const novaData = somarDiasBase(validadeAtual, dias);
  await updateDoc(doc(db, "clientes", clienteId), {
    "contrato.validadeAte": novaData,
    atualizadoEm: serverTimestamp(),
  });
  alert(`Validade prolongada em +${dias} dias! Nova data: ${formatarDataBR(novaData)}.`);
  return novaData;
}

// ==========================================
// COMPONENTE DE ASSINATURA DIGITAL (CANVAS)
// ==========================================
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
    if (value) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = value;
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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

  const limpar = () => {
    if (disabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  };

  return (
    <div className="space-y-2">
      <div
        className={`border-2 border-dashed rounded-xl overflow-hidden touch-none ${
          disabled ? "border-slate-200 bg-slate-100 opacity-60" : "border-slate-300 bg-white"
        }`}
      >
        <canvas
          ref={canvasRef}
          width={600}
          height={180}
          className={`w-full h-40 ${disabled ? "cursor-not-allowed" : "cursor-crosshair"}`}
          onMouseDown={iniciar}
          onMouseMove={mover}
          onMouseUp={finalizar}
          onMouseLeave={finalizar}
          onTouchStart={iniciar}
          onTouchMove={mover}
          onTouchEnd={finalizar}
        />
      </div>
      <div className="flex justify-between items-center text-xs text-slate-500">
        <span>
          {disabled
            ? "Leia o contrato na íntegra e marque o aceite para liberar a assinatura"
            : "Assine acima com o dedo ou mouse conforme o RG"}
        </span>
        {!disabled && (
          <button type="button" onClick={limpar} className="text-rose-600 font-medium hover:underline">
            Limpar assinatura
          </button>
        )}
      </div>
    </div>
  );
}

// ==========================================
// BOTÕES DE IMPORTAÇÃO / LIMPEZA
// ==========================================
function BotaoLimparSessoesPadrao({ clientesExistentes }) {
  const [limpando, setLimpando] = useState(false);

  const limpar = async () => {
    const alvos = clientesExistentes.filter((c) => {
      const ct = c.contrato || {};
      const semPlano = !(ct.plano || "").trim();
      const semAssinatura = !ct.assinaturaContrato;
      const semValor = !(Number(ct.valorUnitario) > 0);
      const numSessoes = Number(ct.numSessoes) || 0;
      const semSessoesFeitas =
        !Array.isArray(c.sessoesRealizadas) || c.sessoesRealizadas.length === 0;
      return semPlano && semAssinatura && semValor && numSessoes === 12 && semSessoesFeitas;
    });

    if (alvos.length === 0) {
      alert("Nenhum cliente com pacote padrão 0/12 encontrado.");
      return;
    }
    if (!window.confirm(`Zerar para 0 sessões ${alvos.length} cliente(s) sem plano?`)) return;

    setLimpando(true);
    try {
      for (const c of alvos) {
        await updateDoc(doc(db, "clientes", c.id), {
          "contrato.numSessoes": 0,
          atualizadoEm: serverTimestamp(),
        });
      }
      alert(`Pronto! ${alvos.length} fichas foram corrigidas.`);
    } finally {
      setLimpando(false);
    }
  };

  return (
    <button
      type="button"
      disabled={limpando}
      onClick={limpar}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 disabled:opacity-60"
    >
      <Trash2 className="w-4 h-4" />
      {limpando ? "Limpando..." : "Limpar 0/12"}
    </button>
  );
}

function BotaoImportarCSV({ clientesExistentes }) {
  const [importando, setImportando] = useState(false);
  const inputRef = useRef(null);

  const processarCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportando(true);
    try {
      const texto = await file.text();
      const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (linhas.length < 2) return;
      const sep = linhas[0].includes(";") ? ";" : ",";
      const existentesCpf = new Set(
        clientesExistentes.map((c) => soDigitos(c.cpf)).filter(Boolean)
      );

      let adicionados = 0;
      let ignoradosCpf = 0;

      for (let i = 1; i < linhas.length; i++) {
        const cols = linhas[i]
          .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
          .map((v) => v.replace(/^"|"$/g, "").trim());
        const [nome, cpf, email, celular, cidade, status] = cols;
        if (!nome) continue;
        const cpfDig = soDigitos(cpf);
        if (cpfDig && existentesCpf.has(cpfDig)) {
          ignoradosCpf++;
          continue;
        }
        await addDoc(collection(db, "clientes"), {
          ...criarFormularioVazio(),
          nome,
          cpf: cpf || "",
          email: email || "",
          celular: celular || "",
          cidade: cidade || "Mamanguape",
          observacoes: status ? `Importado CSV (${status})` : "Importado CSV",
          criadoEm: serverTimestamp(),
          atualizadoEm: serverTimestamp(),
        });
        if (cpfDig) existentesCpf.add(cpfDig);
        adicionados++;
      }
      alert(`Importação concluída: ${adicionados} adicionados, ${ignoradosCpf} ignorados por CPF duplicado.`);
    } finally {
      setImportando(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={processarCSV} />
      <button
        type="button"
        disabled={importando}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 disabled:opacity-60"
      >
        <Plus className="w-4 h-4" />
        {importando ? "Importando..." : "Importar CSV"}
      </button>
    </>
  );
}

function BotaoImportarPacotes({ clientesExistentes }) {
  const [importando, setImportando] = useState(false);
  const inputRef = useRef(null);

  const processarCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportando(true);
    try {
      const texto = await file.text();
      const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (linhas.length < 2) return;
      const sep = linhas[0].includes(";") ? ";" : ",";
      const porCpf = {};
      clientesExistentes.forEach((c) => {
        const cpfD = soDigitos(c.cpf);
        if (cpfD) porCpf[cpfD] = c;
      });
      let atualizados = 0;
      for (let i = 1; i < linhas.length; i++) {
        const cols = linhas[i]
          .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
          .map((v) => v.replace(/^"|"$/g, "").trim());
        const [clienteNome, cpf, produto, realStr, totalStr, , , validadeIso] = cols;
        if (!clienteNome) continue;
        const cpfDig = soDigitos(cpf);
        const alvo = cpfDig ? porCpf[cpfDig] : null;
        if (alvo) {
          const realizadasQtd = Math.max(0, Number(realStr) || 0);
          const sessoesIniciais = Array.from({ length: realizadasQtd }, (_, idx) => ({
            id: `imp-${Date.now()}-${i}-${idx}`,
            data: "",
            profissional: "Saldo Inicial (PDF)",
            regiao: produto || "Pacote Importado",
            pulsos: 0,
            potencia: "",
            observacao: "Importado CSV",
          }));
          await updateDoc(doc(db, "clientes", alvo.id), {
            contrato: {
              ...criarContratoVazio(),
              plano: produto || "Pacote Importado",
              servicos: produto || "",
              numSessoes: Math.max(0, Number(totalStr) || 0),
              validadeAte: validadeIso || "",
              clienteNovo: false,
            },
            sessoesRealizadas: sessoesIniciais,
            atualizadoEm: serverTimestamp(),
          });
          atualizados++;
        }
      }
      alert(`Pacotes atualizados: ${atualizados}`);
    } finally {
      setImportando(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={processarCSV} />
      <button
        type="button"
        disabled={importando}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-800 text-xs font-semibold hover:bg-indigo-100 disabled:opacity-60"
      >
        <Package className="w-4 h-4" />
        {importando ? "Importando..." : "Importar Pacotes (CSV)"}
      </button>
    </>
  );
}

// ==========================================
// COMPONENTE REUTILIZÁVEL: CONTRATO COM LEITURA NA ÍNTEGRA + ASSINATURA EMPRESA + ENVIO
// ==========================================
function BlocoContratoCompleto({ cliente, contrato, onChangeContrato, onSave, salvando, tituloBotao = "Salvar Contrato" }) {
  const scrollContratoRef = useRef(null);
  const [leuAteFim, setLeuAteFim] = useState(Boolean(contrato.leuContratoIntegra || contrato.assinaturaContrato));

  const numSessoes = Number(contrato.numSessoes) || 0;
  const valorUnitario = Number(contrato.valorUnitario) || 0;
  const desconto = Number(contrato.desconto) || 0;
  const parcelas = Math.max(1, Number(contrato.parcelas) || 1);
  const subtotal = numSessoes * valorUnitario;
  const totalFinal = Math.max(0, subtotal - desconto);
  const valorParcela = totalFinal / parcelas;

  const verificarScroll = () => {
    const el = scrollContratoRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 16) {
      setLeuAteFim(true);
      onChangeContrato("leuContratoIntegra", true);
    }
  };

  const podeAssinar = leuAteFim && Boolean(contrato.aceiteTermos);
  const assinaturaEmpresa = contrato.assinaturaEmpresa || ASSINATURA_EMPRESA_SVG;

  const textoResumoContrato = [
    `CONTRATO BEFREE MAMANGUAPE`,
    `Cliente: ${cliente?.nome || "-"} (CPF: ${cliente?.cpf || "-"})`,
    `Plano: ${contrato.plano || "-"} | Sessões: ${numSessoes}`,
    `Total: ${formatarBRL(totalFinal)} | Pagamento: ${contrato.formaPagamento} (${parcelas}x)`,
    `Validade: ${formatarDataBR(contrato.validadeAte)}`,
    `Status: ${contrato.assinaturaContrato ? "ASSINADO DIGITALMENTE" : "AGUARDANDO ASSINATURA"}`,
    contrato.dataHoraAssinatura ? `Data/Hora assinatura: ${contrato.dataHoraAssinatura}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const linkEnvioLeituraWhatsApp = formatarWhatsAppLink(
    cliente?.celular,
    `Olá ${cliente?.nome || ""}! Segue o resumo do seu contrato da Befree Mamanguape para leitura integral antes da assinatura:\n\n${textoResumoContrato}\n\nLink para leitura/anamnese: ${window.location.origin}${window.location.pathname}?modo=cliente`
  );

  const linkAssinadoWhatsApp = formatarWhatsAppLink(
    cliente?.celular,
    `Olá ${cliente?.nome || ""}! Segue o comprovante do seu contrato ASSINADO na Befree Mamanguape:\n\n${textoResumoContrato}`
  );

  const linkAssinadoEmail = formatarEmailLink(
    cliente?.email,
    `Contrato Assinado - Befree Mamanguape (${contrato.plano || "Pacote"})`,
    textoResumoContrato
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-300 p-5 text-xs text-slate-800 space-y-4 shadow-sm">
      <div className="text-center border-b pb-3">
        <h2 className="font-bold text-sm uppercase">Contrato de Prestação de Serviços Estéticos</h2>
        <p className="font-semibold text-teal-800">Depilação por Luz Intensa Pulsada (IPL)</p>
      </div>

      <p>
        <strong>CONTRATADA:</strong> BEFREE DEPILAÇÃO A LASER LTDA, inscrita no CNPJ nº 69.239.904/0001-70, com sede na Av. Getúlio Vargas, nº 198, Centro, Mamanguape/PB, CEP 58280-000.
      </p>
      <p>
        <strong>CONTRATANTE:</strong> {cliente?.nome || "________________"} — <strong>CPF:</strong> {cliente?.cpf || "________________"}
        <br />
        <strong>Telefone/WhatsApp:</strong> {cliente?.celular || "________________"} — <strong>E-mail:</strong> {cliente?.email || "________________"}
      </p>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
        <p className="font-bold text-center uppercase text-[11px] mb-1">Quadro-Resumo da Contratação</p>
        <p><strong>Plano:</strong> {contrato.plano || "-"} | <strong>Validade até:</strong> {formatarDataBR(contrato.validadeAte)}</p>
        <p><strong>Serviços:</strong> {contrato.servicos || "-"}</p>
        <p><strong>Nº de sessões:</strong> {numSessoes} | <strong>Total:</strong> {formatarBRL(totalFinal)} | <strong>Pagamento:</strong> {contrato.formaPagamento} ({parcelas}x de {formatarBRL(valorParcela)})</p>
      </div>

      {/* Leitura integral obrigatória antes de assinar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-slate-800">
            Leitura Integral do Contrato (role até o fim para liberar a assinatura)
          </span>
          {linkEnvioLeituraWhatsApp && (
            <a
              href={linkEnvioLeituraWhatsApp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-300 text-sky-900 font-semibold hover:bg-sky-100"
            >
              <Send className="w-3.5 h-3.5" /> Enviar Contrato p/ Cliente Ler (WhatsApp)
            </a>
          )}
        </div>

        <div
          ref={scrollContratoRef}
          onScroll={verificarScroll}
          className="space-y-2 max-h-64 overflow-y-auto border border-slate-200 rounded-lg p-4 bg-slate-50/70 text-[11px] text-slate-700"
        >
          <p><strong>CLÁUSULA 1 - DO OBJETO -</strong> Prestação de serviços estéticos de depilação por luz intensa pulsada (IPL), nas regiões corporais expressamente indicadas no quadro-resumo, mediante agendamento prévio.</p>
          <p><strong>CLÁUSULA 2 – DO PREÇO E PAGAMENTO -</strong> O CONTRATANTE pagará o valor total indicado no quadro-resumo. Em caso de atraso: multa de 2% e juros de 1% ao mês.</p>
          <p><strong>CLÁUSULA 3 – DA EXECUÇÃO -</strong> Sessões realizadas por profissionais habilitados, respeitando intervalos individuais.</p>
          <p><strong>CLÁUSULA 4 – DA ANAMNESE -</strong> O CONTRATANTE deverá informar todas as condições de saúde relevantes e atualizá-las sempre que houver alteração.</p>
          <p><strong>CLÁUSULA 5 - DOS RESULTADOS -</strong> A resposta à luz intensa pulsada varia conforme fatores individuais.</p>
          <p><strong>CLÁUSULA 6 – DOS CUIDADOS -</strong> Seguir as orientações pré e pós-sessão (evitar sol, usar protetor solar, evitar cera/pinça).</p>
          <p><strong>CLÁUSULA 7 - DOS RISCOS -</strong> Poderão ocorrer vermelhidão, sensibilidade, ardência ou alterações temporárias de pigmentação.</p>
          <p><strong>CLÁUSULA 8 - DOS AGENDAMENTOS -</strong> Comunicar ausência com antecedência mínima de 24 horas.</p>
          <p><strong>CLÁUSULA 9 – DA VIGÊNCIA -</strong> Vigente até a conclusão das sessões contratadas ou validade do pacote.</p>
          <p><strong>CLÁUSULA 10 - DO CANCELAMENTO -</strong> Em caso de cancelamento, apura-se valor pago menos sessões realizadas; saldo remanescente sujeito a taxa de 30%.</p>
          <p><strong>CLÁUSULA 11 - DO ARREPENDIMENTO -</strong> Prazo de 7 dias corridos quando aplicável (art. 49 do CDC).</p>
          <p><strong>CLÁUSULA 12 – DA LGPD -</strong> Dados tratados exclusivamente para execução do contrato (Lei nº 13.709/2018).</p>
          <p><strong>CLÁUSULA 13 - DO USO DE IMAGEM -</strong> Uso publicitário depende de autorização específica.</p>
          <p><strong>CLÁUSULA 14 - DAS COMUNICAÇÕES -</strong> Comunicações realizadas pelos contatos informados.</p>
          <p><strong>CLÁUSULA 15 - DAS DISPOSIÇÕES GERAIS -</strong> Alterações comerciais dependem de concordância expressa.</p>
          <p><strong>CLÁUSULA 16 – DO FORO -</strong> Assegurado o foro legalmente competente.</p>
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(contrato.aceiteTermos)}
            onChange={(e) => {
              const marcado = e.target.checked;
              if (marcado && !leuAteFim) setLeuAteFim(true);
              onChangeContrato("leuContratoIntegra", true);
              onChangeContrato("aceiteTermos", marcado);
              onChangeContrato(
                "dataHoraAssinatura",
                marcado ? contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR") : ""
              );
            }}
            className="mt-0.5 accent-teal-600"
          />
          <span className="text-[11px] text-teal-950 font-medium leading-snug">
            Confirmo que li o contrato na íntegra e concordo com todas as cláusulas e condições comerciais.
            {contrato.dataHoraAssinatura && (
              <span className="block text-teal-700 font-normal mt-0.5">
                Registrado em: {contrato.dataHoraAssinatura}
              </span>
            )}
          </span>
        </label>
      </div>

      {/* Assinaturas: Empresa (fixa) + Cliente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
          <p className="font-semibold text-xs text-slate-700">Assinatura da Empresa (Fixa)</p>
          <img
            src={assinaturaEmpresa}
            alt="Assinatura da empresa Befree"
            className="w-full h-28 object-contain bg-white border border-slate-200 rounded-lg"
          />
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-xs text-slate-700">
            Assinatura do Contratante ({cliente?.nome || "Cliente"})
          </p>
          <SignaturePad
            value={contrato.assinaturaContrato}
            disabled={!podeAssinar}
            onChange={(sig) => onChangeContrato("assinaturaContrato", sig)}
          />
        </div>
      </div>

      {/* Ações pós-assinatura */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            <Printer className="w-4 h-4" /> Imprimir / PDF
          </button>

          {contrato.assinaturaContrato && linkAssinadoWhatsApp && (
            <a
              href={linkAssinadoWhatsApp}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              <MessageCircle className="w-4 h-4" /> Enviar Assinado (WhatsApp)
            </a>
          )}

          {contrato.assinaturaContrato && linkAssinadoEmail && (
            <a
              href={linkAssinadoEmail}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              <Mail className="w-4 h-4" /> Enviar Assinado (E-mail)
            </a>
          )}
        </div>

        <button
          type="button"
          disabled={salvando || !cliente?.id || (Boolean(contrato.assinaturaContrato) && !podeAssinar)}
          onClick={onSave}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {salvando ? "Salvando..." : tituloBotao}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// ABA AUTÔNOMA: CONTRATO E VENDA
// ==========================================
function ViewContratoVenda({ clientes, pacotes }) {
  const [clienteId, setClienteId] = useState(clientes[0]?.id || "");
  const [buscaCli, setBuscaCli] = useState("");
  const [contrato, setContrato] = useState(criarContratoVazio());
  const [salvando, setSalvando] = useState(false);

  const clientesFiltrados = useMemo(() => {
    return [...clientes]
      .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"))
      .filter((c) => {
        if (!buscaCli.trim()) return true;
        return `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(buscaCli.toLowerCase());
      });
  }, [clientes, buscaCli]);

  const clienteSelecionado = clientes.find((c) => c.id === clienteId) || null;

  useEffect(() => {
    if (!clienteSelecionado && clientes.length > 0) {
      setClienteId(clientes[0].id);
    }
  }, [clientes, clienteSelecionado]);

  useEffect(() => {
    if (clienteSelecionado) {
      setContrato({
        ...criarContratoVazio(),
        ...(clienteSelecionado.contrato || {}),
        assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
      });
    }
  }, [clienteId]); // eslint-disable-line react-hooks/exhaustive-deps

  const atualizarContrato = (campo, valor) => {
    setContrato((prev) => ({ ...prev, [campo]: valor }));
  };

  const salvarContratoVenda = async () => {
    if (!clienteSelecionado) return;
    if (contrato.assinaturaContrato && !contrato.aceiteTermos) {
      alert("Marque a confirmação de leitura na íntegra antes de salvar o contrato assinado.");
      return;
    }
    setSalvando(true);
    try {
      await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
        contrato: {
          ...contrato,
          assinaturaEmpresa: ASSINATURA_EMPRESA_SVG,
        },
        crmStatus: contrato.assinaturaContrato ? "Fechado" : clienteSelecionado.crmStatus || "Orçamento Enviado",
        atualizadoEm: serverTimestamp(),
      });
      alert("Contrato e venda salvos com sucesso!");
    } catch (err) {
      alert("Erro ao salvar: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const numSessoes = Number(contrato.numSessoes) || 0;
  const valorUnitario = Number(contrato.valorUnitario) || 0;
  const desconto = Number(contrato.desconto) || 0;
  const parcelas = Math.max(1, Number(contrato.parcelas) || 1);
  const subtotal = numSessoes * valorUnitario;
  const totalFinal = Math.max(0, subtotal - desconto);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-sm">
        <h2 className="text-base font-bold text-teal-800">Contrato e Venda</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-slate-500">Buscar Cliente</label>
            <input
              type="text"
              placeholder="Nome, CPF ou celular..."
              value={buscaCli}
              onChange={(e) => setBuscaCli(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-slate-500">Cliente Selecionado *</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            >
              {clientesFiltrados.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} {c.cpf ? `• CPF ${c.cpf}` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {pacotes.length > 0 && (
          <div className="bg-teal-50/70 border border-teal-200 rounded-lg p-3">
            <label className="block text-[11px] font-bold text-teal-800 mb-1">
              Usar Pacote Pronto
            </label>
            <select
              defaultValue=""
              onChange={(e) => {
                const escolhido = pacotes.find((p) => p.id === e.target.value);
                if (!escolhido) return;
                setContrato((prev) => ({
                  ...prev,
                  plano: escolhido.nome || "",
                  servicos: escolhido.servicos || "",
                  numSessoes: Number(escolhido.numSessoes) || 1,
                  valorUnitario: Number(escolhido.valorUnitario) || 0,
                  desconto: Number(escolhido.descontoPadrao) || 0,
                }));
              }}
              className="w-full bg-white border border-teal-300 rounded-lg px-3 py-2 text-xs outline-none"
            >
              <option value="">— Selecione um pacote cadastrado —</option>
              {pacotes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({p.numSessoes} sessões • {formatarBRL(p.valorUnitario)}/sessão)
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Plano Contratado</label>
            <input type="text" value={contrato.plano} onChange={(e) => atualizarContrato("plano", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Data da Venda</label>
            <input type="date" value={contrato.dataContrato} onChange={(e) => atualizarContrato("dataContrato", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Validade até</label>
            <input type="date" value={contrato.validadeAte} onChange={(e) => atualizarContrato("validadeAte", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Serviços / Regiões</label>
            <input type="text" value={contrato.servicos} onChange={(e) => atualizarContrato("servicos", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nº Sessões</label>
            <input type="number" min="0" value={contrato.numSessoes} onChange={(e) => atualizarContrato("numSessoes", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Valor Unitário (R$)</label>
            <input type="number" step="0.01" min="0" value={contrato.valorUnitario} onChange={(e) => atualizarContrato("valorUnitario", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Desconto (R$)</label>
            <input type="number" step="0.01" min="0" value={contrato.desconto} onChange={(e) => atualizarContrato("desconto", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Pagamento</label>
            <select value={contrato.formaPagamento} onChange={(e) => atualizarContrato("formaPagamento", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none">
              {FORMAS_PAGAMENTO.map((fp) => (
                <option key={fp} value={fp}>{fp}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Parcelas</label>
            <input type="number" min="1" value={contrato.parcelas} onChange={(e) => atualizarContrato("parcelas", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nº Nota Fiscal</label>
            <input type="text" value={contrato.numeroNF || ""} onChange={(e) => atualizarContrato("numeroNF", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" />
          </div>
        </div>

        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 flex flex-wrap justify-between gap-3 text-xs font-bold text-teal-950">
          <span>Subtotal: {formatarBRL(subtotal)}</span>
          <span>Desconto: {formatarBRL(desconto)}</span>
          <span>Total Final: {formatarBRL(totalFinal)}</span>
        </div>
      </div>

      <BlocoContratoCompleto
        cliente={clienteSelecionado}
        contrato={contrato}
        onChangeContrato={atualizarContrato}
        onSave={salvarContratoVenda}
        salvando={salvando}
        tituloBotao="Salvar Contrato e Venda"
      />
    </div>
  );
}

// ==========================================
// FORMULÁRIO ANAMNESE (5 ABAS)
// ==========================================
function FormularioAnamnese({ dados, setDados, onSave, salvando, modoPublico = false, onCancel }) {
  const [aba, setAba] = useState(0);
  const abas = ["1. Dados Pessoais", "2. Depilação & Sol", "3. Histórico Atual", "4. Questionário", "5. Assinatura"];
  const toggleLista = (campo, item) => {
    const atual = dados[campo] || [];
    setDados({ ...dados, [campo]: atual.includes(item) ? atual.filter((i) => i !== item) : [...atual, item] });
  };
  const setResposta = (id, key, val) => {
    setDados({ ...dados, respostas: { ...dados.respostas, [id]: { ...(dados.respostas?.[id] || {}), [key]: val } } });
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {abas.map((nome, idx) => (
          <button
            key={nome}
            type="button"
            onClick={() => setAba(idx)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              aba === idx ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            {nome}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
        {aba === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nome Completo *</label>
              <input type="text" required value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">CPF (único por cliente) *</label>
              <input type="text" required value={dados.cpf} onChange={(e) => setDados({ ...dados, cpf: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Celular / WhatsApp *</label>
              <input type="tel" required value={dados.celular} onChange={(e) => setDados({ ...dados, celular: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
              <input type="email" value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cidade</label>
              <input type="text" value={dados.cidade} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              {COMO_CONHECEU.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleLista("comoConheceu", opt)}
                  className={`px-3 py-1 rounded-full text-xs border ${
                    (dados.comoConheceu || []).includes(opt)
                      ? "bg-teal-50 border-teal-500 text-teal-800 font-semibold"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {aba === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {PROBLEMAS_DEPILACAO.map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={(dados.problemasDepilacao || []).includes(opt)} onChange={() => toggleLista("problemasDepilacao", opt)} />
                  {opt}
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              {["Sim", "Não"].map((v) => (
                <button key={v} type="button" onClick={() => setDados({ ...dados, expostoSol15Dias: v })} className={`px-4 py-2 rounded-lg text-xs border ${dados.expostoSol15Dias === v ? "bg-teal-600 text-white" : "bg-white"}`}>
                  Sol &lt;15d: {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {aba === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {HISTORICO_ATUAL.map((item) => (
              <label key={item} className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={(dados.historico || []).includes(item)} onChange={() => toggleLista("historico", item)} />
                {item}
              </label>
            ))}
          </div>
        )}

        {aba === 3 && (
          <div className="space-y-2">
            {PERGUNTAS_CLINICAS.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2">
                <span>{p.label}</span>
                <div className="flex gap-1">
                  {["Sim", "Não"].map((v) => (
                    <button key={v} type="button" onClick={() => setResposta(p.id, "valor", v)} className={`px-2.5 py-1 rounded border ${dados.respostas?.[p.id]?.valor === v ? "bg-teal-600 text-white" : "bg-white"}`}>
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
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={dados.confirmacao} onChange={(e) => setDados({ ...dados, confirmacao: e.target.checked })} />
              Confirmo a veracidade das informações.
            </label>
            <SignaturePad value={dados.assinatura} onChange={(sig) => setDados({ ...dados, assinatura: sig })} />
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <div>
          {aba > 0 && (
            <button type="button" onClick={() => setAba(aba - 1)} className="flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
          )}
          {onCancel && !modoPublico && (
            <button type="button" onClick={onCancel} className="ml-2 px-3 py-2 text-xs text-slate-500">
              Cancelar
            </button>
          )}
        </div>
        {aba < 4 ? (
          <button type="button" onClick={() => setAba(aba + 1)} className="flex items-center gap-1 px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold">
            Próximo <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button type="button" disabled={salvando || !dados.nome || !dados.celular} onClick={onSave} className="flex items-center gap-2 px-6 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold disabled:opacity-50">
            <Save className="w-4 h-4" /> {salvando ? "Salvando..." : "Salvar Cliente"}
          </button>
        )}
      </div>
    </div>
  );
}

// ==========================================
// VIEW: AGENDA (COM AUTOMAÇÃO 2 DIAS ANTES E MANHÃ CONFIRMADOS)
// ==========================================
function ViewAgenda({ clientes, atendentes }) {
  const hoje = new Date().toISOString().split("T")[0];
  const emDoisDias = somarDiasIso(2);
  const [dataFiltro, setDataFiltro] = useState(hoje);
  const [agendamentos, setAgendamentos] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [editandoAgId, setEditandoAgId] = useState(null);

  const [sala, setSala] = useState("SALA 01");
  const [clienteId, setClienteId] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [celular, setCelular] = useState("");
  const [data, setData] = useState(hoje);
  const [hora, setHora] = useState("08:00");
  const [regiao, setRegiao] = useState("");
  const [tecnica, setTecnica] = useState(atendentes[0]?.nome || "Sara (Gerente)");
  const [obs, setObs] = useState("");

  useEffect(() => {
    const q = query(collection(db, "agendamentos"), orderBy("data", "asc"));
    return onSnapshot(q, (snap) => setAgendamentos(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const salvarAgendamento = async (e) => {
    e.preventDefault();
    if (!clienteNome.trim() || !data || !hora) return;
    setSalvando(true);
    try {
      const payload = {
        sala,
        clienteId: clienteId || null,
        clienteNome: clienteNome.trim(),
        celular: celular.trim(),
        data,
        hora,
        regiao: regiao.trim() || "Não informada",
        tecnica: tecnica.trim() || "Não informada",
        observacao: obs.trim(),
      };
      if (editandoAgId) {
        await updateDoc(doc(db, "agendamentos", editandoAgId), { ...payload, atualizadoEm: serverTimestamp() });
      } else {
        await addDoc(collection(db, "agendamentos"), { ...payload, status: "Agendado", criadoEm: serverTimestamp() });
      }
      setEditandoAgId(null);
      setClienteNome("");
      setCelular("");
      setRegiao("");
      setObs("");
    } finally {
      setSalvando(false);
    }
  };

  // 2 dias antes: pedir confirmação
  const agendamentosEm2Dias = useMemo(
    () => agendamentos.filter((a) => a.data === emDoisDias && a.status !== "Cancelado"),
    [agendamentos, emDoisDias]
  );

  // Dia de hoje pela manhã: APENAS confirmados
  const confirmadosManhaHoje = useMemo(
    () =>
      agendamentos.filter(
        (a) => a.data === hoje && a.status === "Confirmado" && (a.hora || "00:00") < "12:00"
      ),
    [agendamentos, hoje]
  );

  const listaDoDia = useMemo(
    () => agendamentos.filter((a) => a.data === dataFiltro).sort((a, b) => (a.hora || "").localeCompare(b.hora || "")),
    [agendamentos, dataFiltro]
  );

  const marcarEnvio = async (id, campo) => {
    await updateDoc(doc(db, "agendamentos", id), { [campo]: true, atualizadoEm: serverTimestamp() });
  };

  return (
    <div className="space-y-5">
      {/* Painel de Automação de Mensagens */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-sky-950 flex items-center gap-1.5">
              <BellRing className="w-4 h-4" /> Confirmação 2 Dias Antes ({formatarDataBR(emDoisDias)})
            </h3>
            <span className="text-[11px] font-bold text-sky-800">{agendamentosEm2Dias.length}</span>
          </div>
          {agendamentosEm2Dias.length === 0 ? (
            <p className="text-xs text-sky-700">Sem sessões agendadas para daqui a 2 dias.</p>
          ) : (
            <div className="space-y-1.5">
              {agendamentosEm2Dias.map((a) => {
                const zap = formatarWhatsAppLink(
                  a.celular,
                  `Olá ${a.clienteNome}! Passando para lembrar da sua sessão na Befree Mamanguape em ${formatarDataBR(a.data)} às ${a.hora} (${a.regiao}). Podemos confirmar sua presença?`
                );
                return (
                  <div key={a.id} className="bg-white rounded-xl border border-sky-200 p-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{a.clienteNome} • {a.hora}</p>
                      <p className="text-[11px] text-slate-500">{a.enviado2Dias ? "Solicitação enviada ✓" : "Pendente de envio"}</p>
                    </div>
                    {zap && (
                      <a
                        href={zap}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => marcarEnvio(a.id, "enviado2Dias")}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                      >
                        Pedir Confirmação
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
              <BellRing className="w-4 h-4" /> Aviso da Manhã — Só Confirmados ({formatarDataBR(hoje)})
            </h3>
            <span className="text-[11px] font-bold text-emerald-800">{confirmadosManhaHoje.length}</span>
          </div>
          {confirmadosManhaHoje.length === 0 ? (
            <p className="text-xs text-emerald-800">Nenhum cliente confirmado para a manhã de hoje.</p>
          ) : (
            <div className="space-y-1.5">
              {confirmadosManhaHoje.map((a) => {
                const zap = formatarWhatsAppLink(
                  a.celular,
                  `Bom dia ${a.clienteNome}! Lembrete da sua sessão CONFIRMADA hoje às ${a.hora} na Befree Mamanguape (${a.sala || "SALA 01"}). Esperamos você!`
                );
                return (
                  <div key={a.id} className="bg-white rounded-xl border border-emerald-200 p-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{a.clienteNome} • {a.hora}</p>
                      <p className="text-[11px] text-slate-500">{a.avisoManhaEnviado ? "Aviso enviado ✓" : "Pronto para enviar"}</p>
                    </div>
                    {zap && (
                      <a
                        href={zap}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => marcarEnvio(a.id, "avisoManhaEnviado")}
                        className="px-2.5 py-1.5 rounded-lg bg-teal-600 text-white font-semibold"
                      >
                        Enviar Aviso
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Formulário Agenda */}
      <form onSubmit={salvarAgendamento} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-teal-800">{editandoAgId ? "Editar Agendamento" : "Novo Agendamento"}</h2>
          {editandoAgId && (
            <button type="button" onClick={() => setEditandoAgId(null)} className="text-xs text-rose-600">
              Cancelar edição
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select value={sala} onChange={(e) => setSala(e.target.value)} className="border rounded-lg px-3 py-2 text-xs">
            {SALAS_AGENDA.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={clienteId}
            onChange={(e) => {
              const id = e.target.value;
              setClienteId(id);
              const c = clientes.find((item) => item.id === id);
              if (c) {
                setClienteNome(c.nome || "");
                setCelular(c.celular || "");
                setRegiao(c.contrato?.servicos || "");
              }
            }}
            className="border rounded-lg px-3 py-2 text-xs"
          >
            <option value="">Selecionar cliente...</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          <input type="text" required placeholder="Nome *" value={clienteNome} onChange={(e) => setClienteNome(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
          <input type="tel" placeholder="Celular" value={celular} onChange={(e) => setCelular(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
          <input type="date" required value={data} onChange={(e) => setData(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
          <input type="time" required value={hora} onChange={(e) => setHora(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
          <input type="text" placeholder="Áreas (ex.: Axilas, Virilha)" value={regiao} onChange={(e) => setRegiao(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
          <input type="text" placeholder="Técnica" value={tecnica} onChange={(e) => setTecnica(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={salvando} className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">
            {editandoAgId ? "Salvar Alterações" : "Salvar Agendamento"}
          </button>
        </div>
      </form>

      {/* Grade do Dia */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Agenda de {formatarDataBR(dataFiltro)}</h3>
          <input type="date" value={dataFiltro} onChange={(e) => setDataFiltro(e.target.value)} className="border rounded-lg px-2.5 py-1 text-xs" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {listaDoDia.map((a) => (
            <div key={a.id} className={`rounded-xl border p-3 text-xs space-y-1.5 ${STATUS_AGENDAMENTO_CORES[a.status] || STATUS_AGENDAMENTO_CORES.Agendado}`}>
              <div className="flex items-center justify-between">
                <p className="font-bold">{a.hora} • {a.sala || "SALA 01"} • {a.clienteNome}</p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoAgId(a.id);
                      setSala(a.sala || "SALA 01");
                      setClienteId(a.clienteId || "");
                      setClienteNome(a.clienteNome || "");
                      setCelular(a.celular || "");
                      setData(a.data || hoje);
                      setHora(a.hora || "08:00");
                      setRegiao(a.regiao || "");
                      setTecnica(a.tecnica || "");
                      setObs(a.observacao || "");
                    }}
                    className="p-1 rounded bg-white/80 text-slate-700"
                    title="Editar"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => deleteDoc(doc(db, "agendamentos", a.id))} className="p-1 rounded bg-white/80 text-rose-700">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p>Áreas: {a.regiao} • Técnica: {a.tecnica}</p>
              <select
                value={a.status || "Agendado"}
                onChange={(e) => updateDoc(doc(db, "agendamentos", a.id), { status: e.target.value })}
                className="border rounded px-2 py-1 text-[11px] bg-white"
              >
                {Object.keys(STATUS_AGENDAMENTO_CORES).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// OUTRAS VIEWS (SESSÕES, PACOTES, ATENDENTES, MÁQUINAS, CAIXA, RELATÓRIOS)
// ==========================================
function ViewRegistrarSessoes({ clientes, atendentes }) {
  const [clienteId, setClienteId] = useState("");
  const [data, setData] = useState(new Date().toISOString().split("T")[0]);
  const [tecnica, setTecnica] = useState(atendentes[0]?.nome || "Sara (Gerente)");
  const [area, setArea] = useState("");
  const [pulsos, setPulsos] = useState("");
  const clienteSelecionado = clientes.find((c) => c.id === clienteId);
  const bloqueado = Boolean(clienteSelecionado) && isPlanoExpirado(clienteSelecionado.contrato?.validadeAte);

  const darBaixa = async (e) => {
    e.preventDefault();
    if (!clienteSelecionado || bloqueado) return;
    const realizadas = Array.isArray(clienteSelecionado.sessoesRealizadas) ? clienteSelecionado.sessoesRealizadas : [];
    await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
      sessoesRealizadas: [
        { id: Date.now().toString(), data, profissional: tecnica, regiao: area || "Área", pulsos: Number(pulsos) || 0 },
        ...realizadas,
      ],
      atualizadoEm: serverTimestamp(),
    });
    setPulsos("");
    alert("Sessão registrada!");
  };

  return (
    <form onSubmit={darBaixa} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
      <h2 className="text-base font-bold text-teal-800">Registrar Sessão Feita</h2>
      <select required value={clienteId} onChange={(e) => setClienteId(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-xs">
        <option value="">Selecione o cliente...</option>
        {clientes.map((c) => (
          <option key={c.id} value={c.id}>
            {isPlanoExpirado(c.contrato?.validadeAte) ? "[VENCIDO] " : ""}
            {c.nome} ({(c.sessoesRealizadas || []).length}/{c.contrato?.numSessoes || 0})
          </option>
        ))}
      </select>
      {bloqueado && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-3 flex items-center justify-between text-xs text-rose-900">
          <span className="flex items-center gap-1.5 font-bold"><Lock className="w-4 h-4" /> Pacote vencido — cliente bloqueado</span>
          <button
            type="button"
            onClick={() => prolongarValidadeNoFirebase(clienteSelecionado.id, clienteSelecionado.nome, clienteSelecionado.contrato?.validadeAte)}
            className="px-3 py-1.5 rounded-lg bg-amber-500 text-white font-bold flex items-center gap-1"
          >
            <CalendarPlus className="w-3.5 h-3.5" /> Prolongar (30d padrão)
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="text" value={tecnica} onChange={(e) => setTecnica(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="text" placeholder="Área" value={area} onChange={(e) => setArea(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="number" placeholder="Pulsos" value={pulsos} onChange={(e) => setPulsos(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
      </div>
      <button type="submit" disabled={!clienteId || bloqueado} className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold disabled:opacity-50">
        {bloqueado ? "Bloqueado" : "Dar Baixa"}
      </button>
    </form>
  );
}

function ViewPacotes({ pacotes }) {
  const [nome, setNome] = useState("");
  const [numSessoes, setNumSessoes] = useState(12);
  const [valorUnitario, setValorUnitario] = useState(0);
  const salvar = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return;
    await addDoc(collection(db, "pacotes"), { nome: nome.trim(), numSessoes: Number(numSessoes) || 0, valorUnitario: Number(valorUnitario) || 0, criadoEm: serverTimestamp() });
    setNome("");
  };
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input type="text" required placeholder="Nome do pacote" value={nome} onChange={(e) => setNome(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="number" min="1" value={numSessoes} onChange={(e) => setNumSessoes(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="number" min="0" step="0.01" value={valorUnitario} onChange={(e) => setValorUnitario(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl bg-teal-600 text-white text-xs font-bold">Salvar Pacote</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pacotes.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border p-4 flex items-center justify-between text-xs">
            <div><p className="font-bold">{p.nome}</p><p>{p.numSessoes} sessões • {formatarBRL(p.valorUnitario)}</p></div>
            <button onClick={() => deleteDoc(doc(db, "pacotes", p.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewAtendentes({ atendentes }) {
  const [nome, setNome] = useState("");
  const salvar = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return;
    await addDoc(collection(db, "atendentes"), { nome: nome.trim(), funcao: "Técnica", ativo: true, criadoEm: serverTimestamp() });
    setNome("");
  };
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="bg-white rounded-2xl border p-4 flex gap-3">
        <input type="text" required placeholder="Nome da atendente" value={nome} onChange={(e) => setNome(e.target.value)} className="flex-1 border rounded-lg px-3 py-2 text-xs" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">Salvar</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {atendentes.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border p-4 flex items-center justify-between text-xs">
            <span className="font-bold">{a.nome}</span>
            <button onClick={() => deleteDoc(doc(db, "atendentes", a.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewMaquinas({ registrosMaquinas }) {
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const [pulsosSala1, setPulsosSala1] = useState("");
  const [pulsosSala2, setPulsosSala2] = useState("");
  const salvar = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "maquinas"), {
      mes,
      pulsosSala1: Number(pulsosSala1) || 0,
      pulsosSala2: Number(pulsosSala2) || 0,
      criadoEm: serverTimestamp(),
    });
    setPulsosSala1("");
    setPulsosSala2("");
  };
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="number" required placeholder="Pulsos Máquina Sala 1" value={pulsosSala1} onChange={(e) => setPulsosSala1(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="number" required placeholder="Pulsos Máquina Sala 2" value={pulsosSala2} onChange={(e) => setPulsosSala2(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl bg-teal-600 text-white text-xs font-bold">Registrar Fim do Mês</button>
      </form>
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead><tr className="bg-slate-100 border-b"><th className="p-2.5">Mês</th><th className="p-2.5">Máquina Sala 1</th><th className="p-2.5">Máquina Sala 2</th><th className="p-2.5">Ação</th></tr></thead>
          <tbody>
            {registrosMaquinas.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="p-2.5 font-bold">{r.mes}</td>
                <td className="p-2.5">{Number(r.pulsosSala1 || 0).toLocaleString("pt-BR")}</td>
                <td className="p-2.5">{Number(r.pulsosSala2 || 0).toLocaleString("pt-BR")}</td>
                <td className="p-2.5"><button onClick={() => deleteDoc(doc(db, "maquinas", r.id))} className="text-rose-600"><Trash2 className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ViewCaixa({ movimentacoes }) {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState("Entrada");
  const salvar = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "caixa"), { tipo, descricao, valor: Number(valor) || 0, data: new Date().toISOString().split("T")[0], criadoEm: serverTimestamp() });
    setDescricao("");
    setValor("");
  };
  return (
    <div className="space-y-4">
      <form onSubmit={salvar} className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="border rounded-lg px-3 py-2 text-xs"><option>Entrada</option><option>Saída</option></select>
        <input type="text" required placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <input type="number" required step="0.01" placeholder="Valor" value={valor} onChange={(e) => setValor(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl bg-teal-600 text-white text-xs font-bold">Lançar</button>
      </form>
      <div className="bg-white rounded-xl border divide-y text-xs">
        {movimentacoes.map((m) => (
          <div key={m.id} className="p-3 flex justify-between">
            <span>{m.descricao} ({m.tipo})</span>
            <span className="font-bold">{formatarBRL(m.valor)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewRelatorios({ clientes }) {
  const [subAba, setSubAba] = useState("vendas");
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const [notas, setNotas] = useState({});

  const vendasDoMes = useMemo(() => {
    return clientes
      .filter((c) => {
        const ct = c.contrato || {};
        const bruto = (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0);
        const valorPago = Math.max(0, bruto - (Number(ct.desconto) || 0));
        return (valorPago > 0 || Boolean(ct.assinaturaContrato)) && (ct.dataContrato || "").startsWith(mes);
      })
      .map((c) => {
        const ct = c.contrato || {};
        const bruto = (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0);
        return { id: c.id, nome: c.nome, plano: ct.plano || "Pacote", data: ct.dataContrato, valorPago: Math.max(0, bruto - (Number(ct.desconto) || 0)), numeroNF: ct.numeroNF || "" };
      });
  }, [clientes, mes]);

  const planosAtivos = useMemo(() => {
    return clientes
      .map((c) => {
        const ct = c.contrato || {};
        const compradas = Number(ct.numSessoes) || 0;
        const realizadas = (c.sessoesRealizadas || []).length;
        return { id: c.id, nome: c.nome, plano: ct.plano || "Pacote", compradas, realizadas, restantes: Math.max(0, compradas - realizadas), validadeAte: ct.validadeAte || "" };
      })
      .filter((p) => p.compradas > 0 && p.restantes > 0 && !isPlanoExpirado(p.validadeAte));
  }, [clientes]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setSubAba("vendas")} className={`px-4 py-2 rounded-xl text-xs font-bold ${subAba === "vendas" ? "bg-teal-600 text-white" : "bg-white border"}`}>Vendas Mensais (NF)</button>
        <button onClick={() => setSubAba("ativos")} className={`px-4 py-2 rounded-xl text-xs font-bold ${subAba === "ativos" ? "bg-teal-600 text-white" : "bg-white border"}`}>Planos Ativos ({planosAtivos.length})</button>
        <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} className="border rounded-xl px-3 py-1.5 text-xs bg-white" />
      </div>

      {subAba === "vendas" ? (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead><tr className="bg-slate-100 border-b"><th className="p-2.5">Data</th><th className="p-2.5">Cliente</th><th className="p-2.5">Plano</th><th className="p-2.5">Valor</th><th className="p-2.5">Nota Fiscal</th></tr></thead>
            <tbody>
              {vendasDoMes.map((v) => (
                <tr key={v.id} className="border-b">
                  <td className="p-2.5">{formatarDataBR(v.data)}</td>
                  <td className="p-2.5 font-semibold">{v.nome}</td>
                  <td className="p-2.5">{v.plano}</td>
                  <td className="p-2.5 font-bold text-teal-800">{formatarBRL(v.valorPago)}</td>
                  <td className="p-2.5 flex gap-1.5">
                    <input
                      type="text"
                      value={notas[v.id] !== undefined ? notas[v.id] : v.numeroNF}
                      onChange={(e) => setNotas((prev) => ({ ...prev, [v.id]: e.target.value }))}
                      className="border rounded px-2 py-1 w-28"
                      placeholder="Nº NF"
                    />
                    <button
                      onClick={() => updateDoc(doc(db, "clientes", v.id), { "contrato.numeroNF": (notas[v.id] ?? v.numeroNF).trim() })}
                      className="px-2.5 py-1 rounded bg-teal-600 text-white font-semibold"
                    >
                      Salvar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead><tr className="bg-slate-100 border-b"><th className="p-2.5">Cliente</th><th className="p-2.5">Plano</th><th className="p-2.5">Sessões</th><th className="p-2.5">Validade</th></tr></thead>
            <tbody>
              {planosAtivos.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="p-2.5 font-semibold">{p.nome}</td>
                  <td className="p-2.5">{p.plano}</td>
                  <td className="p-2.5">{p.realizadas}/{p.compradas} ({p.restantes} rest.)</td>
                  <td className="p-2.5">{formatarDataBR(p.validadeAte)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==========================================
// APLICAÇÃO PRINCIPAL
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [emailLogin, setEmailLogin] = useState("");
  const [senhaLogin, setSenhaLogin] = useState("");
  const [erroLogin, setErroLogin] = useState("");

  const params = new URLSearchParams(window.location.search);
  const [modoCliente, setModoCliente] = useState(params.get("modo") === "cliente");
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

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setCarregandoAuth(false); }), []);

  useEffect(() => {
    if (!user || modoCliente) return;
    const unsubC = onSnapshot(query(collection(db, "clientes"), orderBy("criadoEm", "desc")), (s) => setClientes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubP = onSnapshot(query(collection(db, "pacotes"), orderBy("criadoEm", "desc")), (s) => setPacotes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubA = onSnapshot(query(collection(db, "atendentes"), orderBy("criadoEm", "desc")), (s) => setAtendentes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubX = onSnapshot(query(collection(db, "caixa"), orderBy("criadoEm", "desc")), (s) => setMovimentacoesCaixa(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const unsubM = onSnapshot(query(collection(db, "maquinas"), orderBy("mes", "desc")), (s) => setRegistrosMaquinas(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { unsubC(); unsubP(); unsubA(); unsubX(); unsubM(); };
  }, [user, modoCliente]);

  const cpfJaExiste = (cpf, ignorarId = null) => {
    const dig = soDigitos(cpf);
    if (!dig) return false;
    return clientes.some((c) => c.id !== ignorarId && soDigitos(c.cpf) === dig);
  };

  const salvarCliente = async () => {
    if (!formDados.nome || !formDados.celular) return;
    if (cpfJaExiste(formDados.cpf, editandoId)) {
      alert("Já existe um cliente cadastrado com este CPF. Não é permitido duplicar.");
      return;
    }
    setSalvando(true);
    try {
      const payload = {
        ...formDados,
        anamneseStatus: formDados.assinatura ? "Preenchida" : formDados.anamneseStatus,
        atualizadoEm: serverTimestamp(),
      };
      if (editandoId) await updateDoc(doc(db, "clientes", editandoId), payload);
      else await addDoc(collection(db, "clientes"), { ...payload, criadoEm: serverTimestamp() });
      setModalAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  const salvarPublico = async () => {
    if (!formDados.nome || !formDados.celular) return;
    if (cpfJaExiste(formDados.cpf)) {
      alert("Este CPF já está cadastrado na Befree Mamanguape.");
      return;
    }
    setSalvando(true);
    try {
      await addDoc(collection(db, "clientes"), { ...formDados, anamneseStatus: "Preenchida pelo Cliente", criadoEm: serverTimestamp(), atualizadoEm: serverTimestamp() });
      setEnviadoPublico(true);
    } finally {
      setSalvando(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin("");
    try { await signInWithEmailAndPassword(auth, emailLogin, senhaLogin); }
    catch { setErroLogin("E-mail ou senha incorretos."); }
  };

  const linkPublico = `${window.location.origin}${window.location.pathname}?modo=cliente`;

  if (modoCliente) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-teal-800 text-center mb-4">Befree • Mamanguape</h1>
          {enviadoPublico ? (
            <div className="bg-white rounded-2xl border p-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
              <p className="font-bold">Ficha enviada com sucesso!</p>
            </div>
          ) : (
            <FormularioAnamnese dados={formDados} setDados={setFormDados} onSave={salvarPublico} salvando={salvando} modoPublico={true} />
          )}
          {user && (
            <button onClick={() => setModoCliente(false)} className="fixed bottom-4 right-4 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
          )}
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
    { id: "registrar_sessoes", label: "Registrar Sessões", icon: CheckCircle2 },
    { id: "pacotes", label: "Pacotes", icon: Package },
    { id: "atendentes", label: "Atendentes", icon: UserCog },
    { id: "maquinas", label: "Máquinas", icon: Cpu },
    { id: "caixa", label: "Caixa", icon: Wallet },
    { id: "relatorios", label: "Relatórios", icon: BarChart3 },
  ];

  const clientesFiltrados = clientes
    .filter((c) => `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-teal-800">Befree • Mamanguape</h1>
              <p className="text-[11px] text-slate-500">{user.email}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <BotaoLimparSessoesPadrao clientesExistentes={clientes} />
              <BotaoImportarCSV clientesExistentes={clientes} />
              <BotaoImportarPacotes clientesExistentes={clientes} />
              <button onClick={() => setModalLinkAberto(true)} className="px-3 py-2 rounded-xl border bg-teal-50 text-teal-800 text-xs font-semibold flex items-center gap-1">
                <Link2 className="w-4 h-4" /> Link Público
              </button>
              <button
                onClick={() => { setEditandoId(null); setFormDados(criarFormularioVazio()); setModalAberto(true); }}
                className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Novo Cliente
              </button>
              <button onClick={() => signOut(auth)} className="p-2 rounded-xl text-slate-500 hover:bg-slate-100">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="flex gap-1.5 overflow-x-auto pb-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setAbaAtiva(id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap ${
                  abaAtiva === id ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5">
        {abaAtiva === "agenda" && <ViewAgenda clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "contrato_venda" && <ViewContratoVenda clientes={clientes} pacotes={pacotes} />}
        {abaAtiva === "registrar_sessoes" && <ViewRegistrarSessoes clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "pacotes" && <ViewPacotes pacotes={pacotes} />}
        {abaAtiva === "atendentes" && <ViewAtendentes atendentes={atendentes} />}
        {abaAtiva === "maquinas" && <ViewMaquinas registrosMaquinas={registrosMaquinas} />}
        {abaAtiva === "caixa" && <ViewCaixa movimentacoes={movimentacoesCaixa} />}
        {abaAtiva === "relatorios" && <ViewRelatorios clientes={clientes} />}

        {abaAtiva === "clientes" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cliente por nome, CPF ou celular..." className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clientesFiltrados.map((c) => {
                const expirado = isPlanoExpirado(c.contrato?.validadeAte);
                return (
                  <div key={c.id} className={`bg-white rounded-2xl border p-4 space-y-2 ${expirado ? "border-rose-300" : "border-slate-200"}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-sm text-slate-800">{c.nome}</p>
                        <p className="text-xs text-slate-500">{c.cpf || "Sem CPF"} • {c.celular}</p>
                      </div>
                      {expirado && (
                        <button
                          onClick={() => prolongarValidadeNoFirebase(c.id, c.nome, c.contrato?.validadeAte)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold flex items-center gap-1"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" /> Prolongar
                        </button>
                      )}
                    </div>
                    <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => { setEditandoId(c.id); setFormDados({ ...criarFormularioVazio(), ...c }); setModalAberto(true); }}
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-700"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteDoc(doc(db, "clientes", c.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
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
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-slate-800">{editandoId ? "Editar Cliente" : "Novo Cliente"}</h2>
              <button onClick={() => setModalAberto(false)}><X className="w-5 h-5" /></button>
            </div>
            <FormularioAnamnese dados={formDados} setDados={setFormDados} onSave={salvarCliente} salvando={salvando} onCancel={() => setModalAberto(false)} />
          </div>
        </div>
      )}

      {modalLinkAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm">Link Público de Anamnese</h3>
              <button onClick={() => setModalLinkAberto(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex gap-2">
              <input readOnly value={linkPublico} className="flex-1 border rounded-lg px-3 py-2 text-xs bg-slate-50" />
              <button onClick={() => { navigator.clipboard.writeText(linkPublico); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }} className="px-3 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold flex items-center gap-1">
                <Copy className="w-3.5 h-3.5" /> {copiado ? "Copiado!" : "Copiar"}
              </button>
            </div>
            <button onClick={() => { setModalLinkAberto(false); setModoCliente(true); }} className="w-full py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5">
              <Eye className="w-4 h-4" /> Testar Link Público
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

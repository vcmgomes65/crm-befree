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
  Printer,
  Trash2,
  Edit3,
  Eye,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Save,
  ShieldAlert,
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

// ==========================================
// OPÇÕES DO PDF (FICHA ANAMNESE BEFREE)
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
  {
    id: "p5",
    label: "5. Usou/usa ácido glicólico, retinóico ou outros ácidos na área a tratar?",
  },
  {
    id: "p6",
    label:
      "6. Realizou ou pretende realizar tratamento com toxina botulínica (botox) ou preenchimento (ácido hialurônico) no local?",
  },
  {
    id: "p7",
    label: "7. Usou ou usa Roacutan (Isotretinoína) ou medicamento similar?",
    critica: true,
  },
  {
    id: "p9",
    label:
      "9. Tem algum implante, fio metálico, tatuagem ou maquiagem definitiva na área a tratar?",
  },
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

const criarContratoVazio = () => ({
  plano: "",
  validadeAte: "",
  servicos: "",
  numSessoes: 12,
  valorUnitario: 0,
  desconto: 0,
  formaPagamento: "PIX",
  parcelas: 1,
  dataContrato: new Date().toISOString().split("T")[0],
  assinaturaContrato: "",
  aceiteTermos: false,
  dataHoraAssinatura: "",
  clienteNovo: true,
});

const criarFormularioVazio = () => ({
  // CRM Interno
  crmStatus: "Novo Lead",
  anamneseStatus: "Pendente",
  responsavel: "Sara (Gerente)",
  proximoContato: "",
  observacoes: "",
  // 1. Dados Pessoais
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
  // 2. Depilação e Sol
  problemasDepilacao: [],
  problemasDepilacaoOutro: "",
  expostoSol15Dias: "",
  bronzeadoAtualmente: "",
  reacaoSol: "",
  // 3. Histórico Atual
  historico: [],
  // 4. Questionário Clínico
  respostas: PERGUNTAS_CLINICAS.reduce((acc, p) => {
    acc[p.id] = { valor: "", especificar: "" };
    return acc;
  }, {}),
  // 5. Declaração e Assinatura
  confirmacao: false,
  dataAssinatura: new Date().toISOString().split("T")[0],
  assinatura: "",
  // 6. Contrato & Pacote
  contrato: criarContratoVazio(),
  // 7. Controle de Sessões e Pulsos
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
  const digitos = (celular || "").replace(/\D/g, "");
  if (!digitos) return null;
  const numero = digitos.startsWith("55") ? digitos : `55${digitos}`;
  const queryMsg = mensagem ? `?text=${encodeURIComponent(mensagem)}` : "";
  return `https://wa.me/${numero}${queryMsg}`;
}

function formatarBRL(val) {
  return Number(val || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ==========================================
// COMPONENTE DE ASSINATURA DIGITAL (CANVAS)
// ==========================================
function SignaturePad({ value, onChange }) {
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
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setDesenhando(true);
  };

  const mover = (e) => {
    if (!desenhando) return;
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
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  };

  return (
    <div className="space-y-2">
      <div className="border-2 border-dashed border-slate-300 rounded-xl bg-white overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          width={600}
          height={180}
          className="w-full h-40 cursor-crosshair"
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
        <span>Assine acima com o dedo ou mouse conforme o RG</span>
        <button
          type="button"
          onClick={limpar}
          className="text-rose-600 font-medium hover:underline"
        >
          Limpar assinatura
        </button>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: FICHA COMPLETA DO CLIENTE (RESUMO)
// ==========================================
function AbaFichaCompleta({ dados, todosClientes = [], onAbrirAba }) {
  const soDigitos = (str) => (str || "").replace(/\D/g, "");
  const cpfAtual = soDigitos(dados.cpf);
  const celAtual = soDigitos(dados.celular);

  const contratosDoCliente = useMemo(() => {
    const relacionados = todosClientes.filter((c) => {
      if (dados.id && c.id === dados.id) return true;
      const cCpf = soDigitos(c.cpf);
      const cCel = soDigitos(c.celular);
      if (cpfAtual && cCpf && cpfAtual === cCpf) return true;
      if (celAtual && cCel && celAtual === cCel) return true;
      return false;
    });

    const lista =
      relacionados.length > 0 ? relacionados : dados.nome ? [dados] : [];

    return lista
      .filter(
        (c) =>
          c.contrato &&
          (c.contrato.plano ||
            c.contrato.assinaturaContrato ||
            Number(c.contrato.valorUnitario) > 0)
      )
      .map((c) => {
        const ct = c.contrato || {};
        const numSessoes = Number(ct.numSessoes) || 0;
        const valorUnitario = Number(ct.valorUnitario) || 0;
        const desconto = Number(ct.desconto) || 0;
        const valorBruto = numSessoes * valorUnitario;
        const valorPago = Math.max(0, valorBruto - desconto);
        const sessoes = Array.isArray(c.sessoesRealizadas)
          ? c.sessoesRealizadas
          : [];
        const realizadas = sessoes.length;
        const restantes = Math.max(0, numSessoes - realizadas);

        return {
          id: c.id || "atual",
          plano: ct.plano || "Pacote sem nome",
          servicos: ct.servicos || "-",
          dataContrato: ct.dataContrato || "",
          validadeAte: ct.validadeAte || "",
          assinado: Boolean(ct.assinaturaContrato),
          clienteNovo: ct.clienteNovo !== false,
          formaPagamento: ct.formaPagamento || "-",
          parcelas: Number(ct.parcelas) || 1,
          numSessoes,
          realizadas,
          restantes,
          valorBruto,
          desconto,
          valorPago,
        };
      })
      .sort((a, b) => (b.dataContrato || "").localeCompare(a.dataContrato || ""));
  }, [dados, todosClientes, cpfAtual, celAtual]);

  const alertas = verificarAlertas(dados);
  const todasSessoes = Array.isArray(dados.sessoesRealizadas)
    ? dados.sessoesRealizadas
    : [];
  const totalCompradasGeral = contratosDoCliente.reduce(
    (acc, item) => acc + item.numSessoes,
    0
  );
  const totalRealizadasGeral = contratosDoCliente.reduce(
    (acc, item) => acc + item.realizadas,
    0
  );
  const totalRestantesGeral = Math.max(
    0,
    totalCompradasGeral - totalRealizadasGeral
  );

  return (
    <div className="space-y-4">
      {alertas.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-amber-900 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Alertas Clínicos:</p>
            <p>{alertas.join(" • ")}</p>
          </div>
        </div>
      )}

      {/* 1. Dados Pessoais */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-teal-800">Dados Pessoais</h3>
          {onAbrirAba && (
            <button
              type="button"
              onClick={() => onAbrirAba("anamnese")}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Editar ficha
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
          <p>
            <strong className="text-slate-500">Nome:</strong> {dados.nome || "-"}
          </p>
          <p>
            <strong className="text-slate-500">CPF:</strong> {dados.cpf || "-"}
          </p>
          <p>
            <strong className="text-slate-500">Celular / WhatsApp:</strong>{" "}
            {dados.celular || "-"}
          </p>
          <p>
            <strong className="text-slate-500">E-mail:</strong> {dados.email || "-"}
          </p>
          <p>
            <strong className="text-slate-500">Nascimento:</strong>{" "}
            {dados.dataNasc ? dados.dataNasc.split("-").reverse().join("/") : "-"}
          </p>
          <p>
            <strong className="text-slate-500">Profissão:</strong>{" "}
            {dados.profissao || "-"}
          </p>
          <p className="sm:col-span-2">
            <strong className="text-slate-500">Endereço:</strong>{" "}
            {[dados.endereco, dados.bairro, dados.cidade, dados.cep]
              .filter(Boolean)
              .join(", ") || "-"}
          </p>
          <p className="sm:col-span-2">
            <strong className="text-slate-500">Como conheceu:</strong>{" "}
            {(dados.comoConheceu || []).length > 0
              ? dados.comoConheceu.join(", ")
              : "-"}
          </p>
        </div>
      </div>

      {/* 2. Resumo Geral de Sessões */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
          <p className="text-[11px] text-slate-500">Total Compradas</p>
          <p className="text-xl font-bold text-slate-800">{totalCompradasGeral}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
          <p className="text-[11px] text-slate-500">Total Realizadas</p>
          <p className="text-xl font-bold text-teal-700">{totalRealizadasGeral}</p>
        </div>
        <div className="bg-teal-50 rounded-xl border border-teal-200 p-3 text-center">
          <p className="text-[11px] text-teal-800 font-semibold">Saldo Restante</p>
          <p className="text-xl font-bold text-teal-900">{totalRestantesGeral}</p>
        </div>
      </div>

      {/* 3. Contratos e Pacotes Comprados */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-teal-800">
            Contratos & Pacotes ({contratosDoCliente.length})
          </h3>
          {onAbrirAba && (
            <button
              type="button"
              onClick={() => onAbrirAba("contrato")}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Abrir Contrato
            </button>
          )}
        </div>

        {contratosDoCliente.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">
            Nenhum contrato ou pacote registrado para este cliente ainda.
          </p>
        ) : (
          <div className="space-y-3">
            {contratosDoCliente.map((ct, idx) => (
              <div
                key={`${ct.id}-${idx}`}
                className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{ct.plano}</p>
                    <p className="text-slate-600">{ct.servicos}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        ct.assinado
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {ct.assinado ? "Assinado ✓" : "Pendente"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-slate-200 text-slate-700">
                      {ct.clienteNovo ? "1ª Compra" : "Renovação"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-200/70">
                  <div>
                    <p className="text-[10px] text-slate-500">Data</p>
                    <p className="font-semibold text-slate-700">
                      {ct.dataContrato
                        ? ct.dataContrato.split("-").reverse().join("/")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Valor Pago</p>
                    <p className="font-bold text-teal-800">
                      {formatarBRL(ct.valorPago)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Pagamento</p>
                    <p className="font-semibold text-slate-700">
                      {ct.formaPagamento}
                      {ct.parcelas > 1 ? ` (${ct.parcelas}x)` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Sessões</p>
                    <p className="font-bold text-slate-800">
                      {ct.realizadas}/{ct.numSessoes} feitas{" "}
                      <span className="text-teal-700">({ct.restantes} rest.)</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Últimas Sessões Registradas */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-teal-800">
            Histórico de Sessões ({todasSessoes.length})
          </h3>
          {onAbrirAba && (
            <button
              type="button"
              onClick={() => onAbrirAba("sessoes")}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Registrar Sessão
            </button>
          )}
        </div>

        {todasSessoes.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            Nenhuma sessão registrada ainda.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {todasSessoes.map((s) => (
              <div key={s.id} className="py-2 flex justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-800">
                    {s.data ? s.data.split("-").reverse().join("/") : "-"} • {s.regiao}
                  </p>
                  <p className="text-slate-500">
                    Técnica: {s.profissional} | Pulsos: {Number(s.pulsos) || 0}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// FORMULÁRIO COMPLETO DE ANAMNESE (5 ABAS)
// ==========================================
function FormularioAnamnese({
  dados,
  setDados,
  onSave,
  salvando,
  modoPublico = false,
  onCancel,
}) {
  const [aba, setAba] = useState(0);
  const abas = [
    "1. Dados Pessoais",
    "2. Depilação & Sol",
    "3. Histórico Atual",
    "4. Questionário",
    "5. Assinatura",
  ];

  const toggleLista = (campo, item) => {
    const atual = dados[campo] || [];
    const novo = atual.includes(item)
      ? atual.filter((i) => i !== item)
      : [...atual, item];
    setDados({ ...dados, [campo]: novo });
  };

  const setResposta = (id, key, val) => {
    setDados({
      ...dados,
      respostas: {
        ...dados.respostas,
        [id]: { ...(dados.respostas?.[id] || {}), [key]: val },
      },
    });
  };

  const alertas = verificarAlertas(dados);

  return (
    <div className="space-y-5">
      {alertas.length > 0 && !modoPublico && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-amber-900 text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Atenção Clínica Detectada:</p>
            <p className="text-xs mt-0.5">{alertas.join(" • ")}</p>
          </div>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {abas.map((nome, idx) => (
          <button
            key={nome}
            type="button"
            onClick={() => setAba(idx)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              aba === idx
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {nome}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
        {aba === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={dados.nome}
                  onChange={(e) => setDados({ ...dados, nome: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="Nome completo conforme RG"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Celular / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={dados.celular}
                  onChange={(e) => setDados({ ...dados, celular: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="(83) 99999-9999"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  value={dados.dataNasc}
                  onChange={(e) => setDados({ ...dados, dataNasc: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">CPF</label>
                <input
                  type="text"
                  value={dados.cpf}
                  onChange={(e) => setDados({ ...dados, cpf: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  placeholder="000.000.000-00"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Sexo</label>
                <select
                  value={dados.sexo}
                  onChange={(e) => setDados({ ...dados, sexo: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                >
                  <option value="F">Feminino (F)</option>
                  <option value="M">Masculino (M)</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
                <input
                  type="email"
                  value={dados.email}
                  onChange={(e) => setDados({ ...dados, email: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Profissão
                </label>
                <input
                  type="text"
                  value={dados.profissao}
                  onChange={(e) => setDados({ ...dados, profissao: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Endereço
                </label>
                <input
                  type="text"
                  value={dados.endereco}
                  onChange={(e) => setDados({ ...dados, endereco: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Bairro</label>
                <input
                  type="text"
                  value={dados.bairro}
                  onChange={(e) => setDados({ ...dados, bairro: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={dados.cidade}
                    onChange={(e) => setDados({ ...dados, cidade: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">CEP</label>
                  <input
                    type="text"
                    value={dados.cep}
                    onChange={(e) => setDados({ ...dados, cep: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Como conheceu a Befree?
              </p>
              <div className="flex flex-wrap gap-2">
                {COMO_CONHECEU.map((opt) => (
                  <label
                    key={opt}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border cursor-pointer transition ${
                      (dados.comoConheceu || []).includes(opt)
                        ? "bg-teal-50 border-teal-500 text-teal-800 font-medium"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={(dados.comoConheceu || []).includes(opt)}
                      onChange={() => toggleLista("comoConheceu", opt)}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {aba === 1 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Como é a depilação com os métodos que você utiliza hoje?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PROBLEMAS_DEPILACAO.map((opt) => (
                  <label
                    key={opt}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer ${
                      (dados.problemasDepilacao || []).includes(opt)
                        ? "bg-teal-50 border-teal-500 text-teal-900 font-medium"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={(dados.problemasDepilacao || []).includes(opt)}
                      onChange={() => toggleLista("problemasDepilacao", opt)}
                      className="accent-teal-600"
                    />
                    {opt}
                  </label>
                ))}
              </div>
              <input
                type="text"
                placeholder="Outro (especifique)"
                value={dados.problemasDepilacaoOutro}
                onChange={(e) =>
                  setDados({ ...dados, problemasDepilacaoOutro: e.target.value })
                }
                className="mt-2 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Esteve exposto(a) ao sol ou raios UVA nos últimos 15 dias?
                </p>
                <div className="flex gap-3">
                  {["Sim", "Não"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setDados({ ...dados, expostoSol15Dias: v })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border ${
                        dados.expostoSol15Dias === v
                          ? "bg-teal-600 text-white border-teal-600"
                          : "bg-white text-slate-600 border-slate-300"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Encontra-se atualmente bronzeado(a)?
                </p>
                <div className="flex gap-3">
                  {["Sim", "Não"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setDados({ ...dados, bronzeadoAtualmente: v })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border ${
                        dados.bronzeadoAtualmente === v
                          ? "bg-teal-600 text-white border-teal-600"
                          : "bg-white text-slate-600 border-slate-300"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Como sua pele reage quando você se expõe ao sol?
              </p>
              <div className="space-y-2">
                {[
                  "A pele apresenta vermelhidão",
                  "Após a vermelhidão, sua pele fica bronzeada",
                  "Não apresento vermelhidão, apenas bronzeado (cor dourada)",
                ].map((opt) => (
                  <label
                    key={opt}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border text-xs cursor-pointer ${
                      dados.reacaoSol === opt
                        ? "bg-teal-50 border-teal-500 text-teal-900 font-medium"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="reacaoSol"
                      checked={dados.reacaoSol === opt}
                      onChange={() => setDados({ ...dados, reacaoSol: opt })}
                      className="accent-teal-600"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {aba === 2 && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Por favor, assinale as opções que se aplicam ao seu histórico:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HISTORICO_ATUAL.map((item) => {
                const marcado = (dados.historico || []).includes(item);
                const critico = ALERTAS_CRITICOS.includes(item);
                return (
                  <label
                    key={item}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                      marcado
                        ? critico
                          ? "bg-amber-50 border-amber-500 text-amber-900 font-semibold"
                          : "bg-teal-50 border-teal-500 text-teal-900 font-medium"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={marcado}
                      onChange={() => toggleLista("historico", item)}
                      className="accent-teal-600"
                    />
                    <span className="flex-1">{item}</span>
                    {critico && marcado && (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {aba === 3 && (
          <div className="space-y-3">
            {PERGUNTAS_CLINICAS.map((p) => {
              const resp = dados.respostas?.[p.id] || { valor: "", especificar: "" };
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-800">{p.label}</p>
                    <div className="flex gap-2 shrink-0">
                      {["Sim", "Não"].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setResposta(p.id, "valor", v)}
                          className={`px-3.5 py-1 rounded-lg text-xs font-semibold border transition ${
                            resp.valor === v
                              ? v === "Sim" && p.critica
                                ? "bg-amber-600 text-white border-amber-600"
                                : "bg-teal-600 text-white border-teal-600"
                              : "bg-white text-slate-600 border-slate-300"
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  {resp.valor === "Sim" && (
                    <input
                      type="text"
                      placeholder="Especificar..."
                      value={resp.especificar || ""}
                      onChange={(e) => setResposta(p.id, "especificar", e.target.value)}
                      className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {aba === 4 && (
          <div className="space-y-4">
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer">
              <input
                type="checkbox"
                checked={dados.confirmacao}
                onChange={(e) => setDados({ ...dados, confirmacao: e.target.checked })}
                className="mt-0.5 accent-teal-600"
              />
              <span className="text-xs text-teal-950 font-medium">
                Confirmo ter respondido ao presente questionário com total sinceridade.
              </span>
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Data</label>
              <input
                type="date"
                value={dados.dataAssinatura}
                onChange={(e) => setDados({ ...dados, dataAssinatura: e.target.value })}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Assinatura do cliente conforme RG
              </label>
              <SignaturePad
                value={dados.assinatura}
                onChange={(sig) => setDados({ ...dados, assinatura: sig })}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex gap-2">
          {aba > 0 && (
            <button
              type="button"
              onClick={() => setAba(aba - 1)}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
          )}
          {onCancel && !modoPublico && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl text-slate-500 text-sm hover:bg-slate-100"
            >
              Cancelar
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {aba < 4 ? (
            <button
              type="button"
              onClick={() => setAba(aba + 1)}
              className="flex items-center gap-1 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 shadow-sm"
            >
              Próximo <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={salvando || !dados.nome || !dados.celular}
              onClick={onSave}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 shadow-sm"
            >
              <Save className="w-4 h-4" />
              {salvando
                ? "Salvando..."
                : modoPublico
                ? "Enviar Ficha de Anamnese"
                : "Salvar no CRM"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE DE CONTRATO E PACOTE (ATENDENTE)
// ==========================================
function AbaContrato({ dados, setDados, onSave, salvando, pacotes = [] }) {
  const contrato = { ...criarContratoVazio(), ...(dados.contrato || {}) };

  const atualizarContrato = (campo, valor) => {
    setDados({
      ...dados,
      contrato: { ...contrato, [campo]: valor },
    });
  };

  const numSessoes = Number(contrato.numSessoes) || 0;
  const valorUnitario = Number(contrato.valorUnitario) || 0;
  const desconto = Number(contrato.desconto) || 0;
  const parcelas = Math.max(1, Number(contrato.parcelas) || 1);

  const subtotal = numSessoes * valorUnitario;
  const totalFinal = Math.max(0, subtotal - desconto);
  const valorParcela = totalFinal / parcelas;
  const valorEfetivoSessao = numSessoes > 0 ? totalFinal / numSessoes : 0;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
        <h3 className="text-sm font-bold text-teal-800">
          Dados do Pacote (Preenchimento da Atendente)
        </h3>

        {pacotes.length > 0 && (
          <div className="bg-teal-50/70 border border-teal-200 rounded-lg p-3">
            <label className="block text-[11px] font-bold text-teal-800 mb-1">
              Usar Pacote Pronto (preenchimento automático)
            </label>
            <select
              defaultValue=""
              onChange={(e) => {
                const escolhido = pacotes.find((p) => p.id === e.target.value);
                if (!escolhido) return;
                setDados({
                  ...dados,
                  contrato: {
                    ...contrato,
                    plano: escolhido.nome || "",
                    servicos: escolhido.servicos || "",
                    numSessoes: Number(escolhido.numSessoes) || 1,
                    valorUnitario: Number(escolhido.valorUnitario) || 0,
                    desconto: Number(escolhido.descontoPadrao) || 0,
                  },
                });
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Plano Contratado
            </label>
            <input
              type="text"
              placeholder="Ex.: Anual Pass 3"
              value={contrato.plano}
              onChange={(e) => atualizarContrato("plano", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Validade até
            </label>
            <input
              type="date"
              value={contrato.validadeAte}
              onChange={(e) => atualizarContrato("validadeAte", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Serviços / Regiões
            </label>
            <input
              type="text"
              placeholder="Ex.: Axila, virilha e perianal"
              value={contrato.servicos}
              onChange={(e) => atualizarContrato("servicos", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nº de Sessões
            </label>
            <input
              type="number"
              min="1"
              value={contrato.numSessoes}
              onChange={(e) => atualizarContrato("numSessoes", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Valor Unitário (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={contrato.valorUnitario}
              onChange={(e) => atualizarContrato("valorUnitario", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Desconto (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={contrato.desconto}
              onChange={(e) => atualizarContrato("desconto", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Pagamento
              </label>
              <select
                value={contrato.formaPagamento}
                onChange={(e) => atualizarContrato("formaPagamento", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2 py-2 text-sm outline-none"
              >
                <option value="Dinheiro">Dinheiro</option>
                <option value="PIX">PIX</option>
                <option value="Cartão de Crédito">Cartão Crédito</option>
                <option value="Cartão de Débito">Cartão Débito</option>
                <option value="Recorrente">Recorrente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Parcelas
              </label>
              <input
                type="number"
                min="1"
                value={contrato.parcelas}
                onChange={(e) => atualizarContrato("parcelas", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 sm:col-span-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 cursor-pointer">
            <input
              type="checkbox"
              checked={contrato.clienteNovo !== false}
              onChange={(e) => atualizarContrato("clienteNovo", e.target.checked)}
              className="accent-teal-600"
            />
            Primeira compra deste cliente (Cliente Novo)
          </label>
        </div>

        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div>
            <p className="text-[11px] text-teal-800">Subtotal</p>
            <p className="font-bold text-sm text-teal-950">{formatarBRL(subtotal)}</p>
          </div>
          <div>
            <p className="text-[11px] text-teal-800">Total Final</p>
            <p className="font-bold text-sm text-teal-950">{formatarBRL(totalFinal)}</p>
          </div>
          <div>
            <p className="text-[11px] text-teal-800">Valor Parcela</p>
            <p className="font-bold text-sm text-teal-950">
              {parcelas}x {formatarBRL(valorParcela)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-teal-800">Efetivo/Sessão</p>
            <p className="font-bold text-sm text-teal-950">
              {formatarBRL(valorEfetivoSessao)}
            </p>
          </div>
        </div>
      </div>

      {/* Pré-visualização do Contrato */}
      <div className="bg-white rounded-xl border border-slate-300 p-5 text-xs text-slate-800 space-y-3 leading-relaxed">
        <div className="text-center border-b pb-3">
          <h2 className="font-bold text-sm uppercase">
            Contrato de Prestação de Serviços Estéticos
          </h2>
          <p className="font-semibold text-teal-800">
            Depilação por Luz Intensa Pulsada (IPL)
          </p>
        </div>

        <p>
          <strong>CONTRATADA:</strong> BEFREE DEPILAÇÃO A LASER LTDA, inscrita no CNPJ nº
          69.239.904/0001-70, com sede na Av. Getúlio Vargas, nº 198, Centro,
          Mamanguape/PB, CEP 58280-000.
        </p>

        <p>
          <strong>CONTRATANTE:</strong> {dados.nome || "________________"} —{" "}
          <strong>CPF:</strong> {dados.cpf || "________________"}
          <br />
          <strong>Endereço:</strong> {dados.endereco || "________________"} —{" "}
          <strong>Cidade:</strong> {dados.cidade || "Mamanguape"}
          <br />
          <strong>Telefone/WhatsApp:</strong> {dados.celular || "________________"} —{" "}
          <strong>E-mail:</strong> {dados.email || "________________"}
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
          <p className="font-bold text-center uppercase text-[11px] mb-1">
            Quadro-Resumo da Contratação
          </p>
          <p>
            <strong>Plano:</strong> {contrato.plano || "-"} &nbsp;|&nbsp;{" "}
            <strong>Validade até:</strong> {contrato.validadeAte || "-"}
          </p>
          <p>
            <strong>Serviços:</strong> {contrato.servicos || "-"}
          </p>
          <p>
            <strong>Nº de sessões:</strong> {numSessoes} &nbsp;|&nbsp;{" "}
            <strong>Valor unitário:</strong> {formatarBRL(valorUnitario)} &nbsp;|&nbsp;{" "}
            <strong>Desconto:</strong> {formatarBRL(desconto)}
          </p>
          <p>
            <strong>Total:</strong> {formatarBRL(totalFinal)} &nbsp;|&nbsp;{" "}
            <strong>Forma de pagamento:</strong> {contrato.formaPagamento} ({parcelas}x de{" "}
            {formatarBRL(valorParcela)})
          </p>
          <p>
            <strong>Valor efetivo por sessão:</strong> {formatarBRL(valorEfetivoSessao)}
          </p>
        </div>

        {/* Cláusulas 1 a 16 — TEXTO INTEGRAL */}
        <div className="space-y-2.5 max-h-96 overflow-y-auto border border-slate-200 rounded-lg p-4 bg-slate-50/60 text-[11px] text-slate-700 leading-relaxed">
          <p>
            <strong>CLÁUSULA 1 - DO OBJETO -</strong> O presente contrato tem por objeto a
            prestação de serviços estéticos de depilação por luz intensa pulsada (IPL), nas
            regiões corporais expressamente indicadas no quadro-resumo. O serviço será
            realizado mediante agendamento prévio, avaliação das condições da pele e dos
            pelos e observância dos protocolos técnicos e de segurança aplicáveis. A
            contratação compreende exclusivamente as regiões e a quantidade de sessões
            indicadas no quadro-resumo. A inclusão de novas regiões ou serviços dependerá de
            contratação adicional, mediante concordância expressa do CONTRATANTE.
          </p>
          <p>
            <strong>CLÁUSULA 2 – DO PREÇO E DAS CONDIÇÕES DE PAGAMENTO -</strong> O
            CONTRATANTE pagará o valor total indicado no quadro-resumo, conforme a forma de
            pagamento escolhida. Os descontos promocionais concedidos na contratação serão
            identificados no quadro-resumo, ficando vedada qualquer cobrança adicional não
            previamente informada e aceita pelo CONTRATANTE. Em caso de atraso no pagamento,
            poderão ser cobrados: multa moratória de 2% sobre a parcela vencida; juros de
            mora de 1% ao mês, calculados proporcionalmente aos dias de atraso. A CONTRATADA
            poderá suspender temporariamente novos agendamentos enquanto houver parcelas
            vencidas e não regularizadas, mediante comunicação ao CONTRATANTE, sem prejuízo
            dos direitos legais deste. O CONTRATANTE poderá antecipar pagamentos, total ou
            parcialmente, observadas as reduções legalmente aplicáveis.
          </p>
          <p>
            <strong>CLÁUSULA 3 – DA EXECUÇÃO DOS SERVIÇOS -</strong> 3.1. As sessões serão
            realizadas por profissionais legalmente habilitados e capacitados para operar o
            equipamento utilizado, respeitando as atribuições profissionais e os protocolos
            aplicáveis. A CONTRATADA poderá designar diferentes profissionais habilitados
            para realizar as sessões, não havendo garantia de atendimento por um profissional
            específico. A CONTRATADA poderá suspender ou adiar uma sessão quando identificar
            condição que possa comprometer a segurança do procedimento. A quantidade de
            sessões e os intervalos entre elas serão definidos de acordo com a avaliação
            individual, as características da região tratada, a resposta ao tratamento e as
            orientações técnicas aplicáveis. O intervalo inicialmente estimado entre as
            sessões poderá variar, não constituindo obrigação de realização em datas fixas.
          </p>
          <p>
            <strong>CLÁUSULA 4 – DA ANAMNESE E DAS INFORMAÇÕES DE SAÚDE -</strong> O
            CONTRATANTE deverá preencher corretamente a ficha de anamnese e informar todas
            as condições de saúde relevantes para a realização do procedimento. Deverão ser
            comunicados, entre outros fatores: a) uso de medicamentos e tratamentos
            hormonais; b) gravidez, amamentação ou suspeita de gravidez; c) histórico de
            doenças dermatológicas; d) alterações de pigmentação, sensibilidade ou lesões na
            pele; e) exposição solar recente ou bronzeamento; f) histórico de reações
            adversas a procedimentos estéticos; g) outros fatores que possam interferir na
            segurança ou eficácia do procedimento. O CONTRATANTE deverá atualizar essas
            informações sempre que houver alteração entre as sessões. A CONTRATADA poderá
            solicitar avaliação complementar ou documentação técnica quando houver
            justificativa relacionada à segurança do procedimento. A realização do
            procedimento dependerá da avaliação de segurança, podendo ser adiada ou
            contraindicada quando necessário. A omissão de informações relevantes poderá
            comprometer a segurança do procedimento e será considerada na apuração de
            eventual responsabilidade, sem afastar os deveres legais da CONTRATADA.
          </p>
          <p>
            <strong>CLÁUSULA 5 - DOS RESULTADOS E DAS LIMITAÇÕES DO TRATAMENTO -</strong> O
            CONTRATANTE declara estar ciente de que a resposta à luz intensa pulsada varia
            conforme características individuais, incluindo fatores genéticos, hormonais,
            fisiológicos, fototipo, espessura e coloração dos pelos e condições da pele. A
            CONTRATADA não garante a eliminação total ou definitiva dos pelos, nem resultado
            idêntico entre diferentes regiões ou pessoas. A quantidade de sessões necessária
            poderá variar conforme a resposta individual ao procedimento. Poderão ser
            necessárias sessões adicionais ou manutenções, que não estarão incluídas no valor
            contratado, salvo quando expressamente previstas no quadro-resumo. A luz intensa
            pulsada apresenta limitações de resposta em pelos brancos, grisalhos, loiros
            muito claros e ruivos, assim como em determinadas condições individuais. O
            CONTRATANTE declara ter recebido informações claras sobre as características,
            limitações e expectativas razoáveis do tratamento.
          </p>
          <p>
            <strong>CLÁUSULA 6 – DAS ORIENTAÇÕES E DOS CUIDADOS -</strong> O CONTRATANTE
            compromete-se a seguir as orientações fornecidas antes e depois de cada sessão.
            Entre os cuidados que poderão ser recomendados, conforme avaliação individual,
            estão: evitar exposição solar e bronzeamento nos períodos indicados pelo
            profissional; utilizar proteção solar adequada; evitar métodos de remoção dos
            pelos pela raiz, como cera e pinça, quando contraindicado pelo protocolo;
            informar alterações na pele, uso de medicamentos ou tratamentos recentes; seguir
            as orientações específicas de higiene e cuidados da região tratada. O
            CONTRATANTE deverá comunicar imediatamente à CONTRATADA qualquer reação adversa,
            desconforto anormal ou alteração observada após o procedimento. A CONTRATADA
            deverá orientar o CONTRATANTE quanto às medidas adequadas de acompanhamento e
            avaliação, conforme a natureza da intercorrência.
          </p>
          <p>
            <strong>CLÁUSULA 7 - DOS RISCOS E DAS INTERCORRÊNCIAS -</strong> O CONTRATANTE
            declara estar ciente de que a luz intensa pulsada pode ocasionar efeitos
            adversos, incluindo vermelhidão, sensibilidade, ardência, edema, alterações
            temporárias de pigmentação, descamação, formação de crostas e, em situações menos
            frequentes, queimaduras ou lesões cutâneas. A ocorrência de efeitos adversos
            deverá ser comunicada imediatamente à CONTRATADA. A CONTRATADA realizará a
            avaliação da intercorrência e adotará as providências compatíveis com sua
            responsabilidade técnica e legal, podendo encaminhar o CONTRATANTE a profissional
            de saúde quando necessário. A existência de riscos inerentes ao procedimento não
            representa renúncia do CONTRATANTE aos seus direitos, nem exclui a
            responsabilidade legal da CONTRATADA por eventuais falhas na prestação do
            serviço.
          </p>
          <p>
            <strong>CLÁUSULA 8 - DOS AGENDAMENTOS, CANCELAMENTOS E REAGENDAMENTOS -</strong>{" "}
            As sessões serão realizadas mediante agendamento prévio. O CONTRATANTE deverá
            comunicar eventual impossibilidade de comparecimento com antecedência mínima de
            24 horas, sempre que possível. A falta de comparecimento sem comunicação poderá
            resultar na perda da reserva de horário, mas não implicará automaticamente o
            consumo da sessão. A eventual cobrança por ausência ou cancelamento fora do prazo
            deverá observar critérios de razoabilidade, informação prévia e proporcionalidade,
            sem configurar penalidade abusiva. A CONTRATADA poderá reagendar sessões em caso
            de indisponibilidade técnica, manutenção de equipamentos, ausência do
            profissional ou outras situações justificadas, oferecendo nova data ao
            CONTRATANTE. Quando a sessão não puder ser realizada por contraindicação
            identificada na avaliação, deverá ser reagendada, sem cobrança de sessão
            adicional.
          </p>
          <p>
            <strong>CLÁUSULA 9 – DA VIGÊNCIA E DA VALIDADE DO PACOTE -</strong> O contrato
            terá início na data de sua assinatura e permanecerá vigente até a conclusão das
            sessões contratadas ou até sua rescisão. O prazo de validade do pacote será
            aquele indicado no quadro-resumo. Situações justificadas que impeçam
            temporariamente a realização do procedimento, especialmente contraindicações de
            saúde, poderão ser analisadas pela CONTRATADA para suspensão ou prorrogação do
            prazo de validade. A CONTRATADA deverá informar ao CONTRATANTE, de forma clara, o
            prazo de validade e as condições de utilização do pacote no momento da
            contratação.
          </p>
          <p>
            <strong>CLÁUSULA 10 - DO CANCELAMENTO E DA RESCISÃO -</strong> O CONTRATANTE
            poderá solicitar o cancelamento do contrato a qualquer momento, mediante
            comunicação à CONTRATADA. Em caso de cancelamento, será realizado o seguinte
            cálculo: a) apuração do valor efetivamente pago pelo CONTRATANTE; b) dedução do
            valor correspondente às sessões efetivamente realizadas, considerando o preço
            unitário informado no quadro-resumo ou, quando houver desconto de pacote,
            critério proporcional previamente informado e aceito; c) apuração de eventual
            saldo a restituir ao CONTRATANTE. <strong>Parágrafo primeiro.</strong> Havendo
            valor remanescente em dívida à data do cancelamento (parcelas vencidas ou
            vincendas relativas às sessões ainda não realizadas), será aplicada taxa de
            cancelamento correspondente a 30% (trinta por cento) sobre esse valor
            remanescente em dívida, a qual substituirá a exigibilidade do restante do saldo
            devedor. <strong>Parágrafo segundo.</strong> Havendo saldo em favor do
            CONTRATANTE, a restituição será realizada por meio de pagamento acordado entre as
            partes, em prazo informado no distrato. <strong>Parágrafo terceiro.</strong> Caso
            a interrupção decorra de contraindicação definitiva ou de impossibilidade de
            continuidade por motivo de saúde, a situação será analisada individualmente, com
            observância dos direitos do consumidor. A CONTRATADA também poderá rescindir o
            contrato em caso de descumprimento contratual relevante, mediante comunicação ao
            CONTRATANTE e observância dos direitos legais aplicáveis.
          </p>
          <p>
            <strong>CLÁUSULA 11 - DO DIREITO DE ARREPENDIMENTO -</strong> Quando este
            contrato for assinado fora do estabelecimento comercial da CONTRATADA, inclusive
            por meio eletrônico ou à distância, o CONTRATANTE poderá desistir da contratação
            no prazo de 7 (sete) dias corridos, contados da data da assinatura, nos termos do
            art. 49 do Código de Defesa do Consumidor (Lei nº 8.078/1990), mediante
            comunicação à CONTRATADA, sem qualquer custo, taxa ou penalidade. Exercido o
            direito de arrependimento dentro do prazo, os valores eventualmente pagos serão
            restituídos ao CONTRATANTE de forma imediata, integral e monetariamente
            atualizados, pelo mesmo meio de pagamento utilizado, no prazo máximo de 5 (cinco)
            dias úteis.
          </p>
          <p>
            <strong>CLÁUSULA 12 – DA PROTEÇÃO DE DADOS PESSOAIS (LGPD) -</strong> A
            CONTRATADA tratará os dados pessoais do CONTRATANTE para finalidades relacionadas
            à execução do contrato, atendimento, agendamento, cobrança, registro dos
            procedimentos, segurança e cumprimento de obrigações legais. Os dados relativos à
            saúde e à anamnese serão tratados com acesso restrito e medidas de segurança
            compatíveis com sua natureza sensível. O CONTRATANTE poderá exercer os direitos
            previstos na Lei nº 13.709/2018 (LGPD), inclusive solicitar informações sobre o
            tratamento de seus dados, correção de informações e revogação de consentimentos,
            observadas as hipóteses legais de conservação. A CONTRATADA não utilizará os
            dados pessoais para finalidades incompatíveis com aquelas informadas ao
            CONTRATANTE.
          </p>
          <p>
            <strong>CLÁUSULA 13 - DO REGISTRO FOTOGRÁFICO E USO DE IMAGEM -</strong>{" "}
            Fotografias poderão ser realizadas para registro técnico e acompanhamento da
            evolução do tratamento, quando necessárias e justificadas, com informação ao
            CONTRATANTE. O uso de fotografias, vídeos ou imagens para publicidade, redes
            sociais, campanhas comerciais ou divulgação institucional dependerá de autorização
            específica, destacada e independente deste contrato. A recusa à autorização de
            uso publicitário de imagem não impedirá a contratação nem a realização dos
            serviços. A autorização de uso de imagem poderá ser revogada mediante
            solicitação, respeitados os limites legais e os usos legitimamente realizados
            antes da revogação.
          </p>
          <p>
            <strong>CLÁUSULA 14 - DAS COMUNICAÇÕES -</strong> As comunicações relativas a
            agendamentos, pagamentos, orientações e assuntos contratuais poderão ocorrer
            pelos contatos informados pelo CONTRATANTE. O CONTRATANTE deverá manter seus
            dados de contato atualizados. As comunicações eletrônicas poderão ser utilizadas
            como meio de registro das solicitações e manifestações das partes.
          </p>
          <p>
            <strong>CLÁUSULA 15 - DAS DISPOSIÇÕES GERAIS -</strong> Este contrato não
            representa promessa de resultado estético específico, mas obrigação de prestação
            adequada do serviço, observadas as condições técnicas, os protocolos de segurança
            e os direitos do consumidor. Qualquer alteração de preço, região, quantidade de
            sessões ou condições comerciais dependerá de concordância expressa das partes. A
            eventual invalidade de alguma disposição contratual não prejudicará as demais
            cláusulas, desde que possam subsistir de forma independente. O presente contrato
            deverá ser disponibilizado ao CONTRATANTE, que declara ter tido oportunidade de
            ler e esclarecer suas dúvidas antes da assinatura.
          </p>
          <p>
            <strong>CLÁUSULA 16 – DO FORO -</strong> Fica assegurado ao CONTRATANTE o direito
            de recorrer ao foro legalmente competente, inclusive ao de seu domicílio, quando
            aplicável, conforme a legislação de proteção ao consumidor. E, por estarem de
            acordo, as partes assinam o presente instrumento.
          </p>
          <div className="pt-2 border-t border-slate-200">
            <p className="font-bold uppercase text-center mb-1">
              Declaração de Ciência do Contratante
            </p>
            <p>
              Declaro que recebi informações sobre o procedimento de luz intensa pulsada,
              seus riscos, limitações, cuidados necessários e expectativas de resultado.
              Declaro também que tive oportunidade de esclarecer minhas dúvidas e que as
              informações prestadas na anamnese são verdadeiras.
            </p>
          </div>
        </div>

        <p className="text-[11px] pt-2">
          <strong>Local:</strong> Mamanguape &nbsp;|&nbsp; <strong>Data:</strong>{" "}
          {contrato.dataContrato}
        </p>

        <div className="pt-2 space-y-3">
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(contrato.aceiteTermos)}
              onChange={(e) => {
                const marcado = e.target.checked;
                setDados({
                  ...dados,
                  contrato: {
                    ...contrato,
                    aceiteTermos: marcado,
                    dataHoraAssinatura: marcado
                      ? contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR")
                      : "",
                  },
                });
              }}
              className="mt-0.5 accent-teal-600"
            />
            <span className="text-[11px] text-teal-950 font-medium leading-snug">
              Li integralmente e concordo com todos os termos, cláusulas e condições
              comerciais deste contrato.
              {contrato.dataHoraAssinatura && (
                <span className="block text-teal-700 font-normal mt-0.5">
                  Aceite registrado em: {contrato.dataHoraAssinatura}
                </span>
              )}
            </span>
          </label>

          <div className="space-y-2">
            <p className="font-semibold text-xs text-slate-700">
              Assinatura do Contratante ({dados.nome || "Cliente"})
            </p>
            <SignaturePad
              value={contrato.assinaturaContrato}
              onChange={(sig) => atualizarContrato("assinaturaContrato", sig)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
        >
          <Printer className="w-4 h-4" /> Imprimir / Salvar PDF
        </button>
        <button
          type="button"
          disabled={
            salvando ||
            !dados.nome ||
            (Boolean(contrato.assinaturaContrato) && !contrato.aceiteTermos)
          }
          onClick={onSave}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {salvando ? "Salvando..." : "Salvar Contrato no CRM"}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: CONTROLE DE SESSÕES & PULSOS
// ==========================================
function AbaSessoes({ dados, setDados, onSave, salvando }) {
  const [novaData, setNovaData] = useState(new Date().toISOString().split("T")[0]);
  const [novaRegiao, setNovaRegiao] = useState(dados.contrato?.servicos || "");
  const [profissional, setProfissional] = useState(dados.responsavel || "");
  const [pulsos, setPulsos] = useState("");
  const [novaObs, setNovaObs] = useState("");

  const totalCompradas = Number(dados.contrato?.numSessoes) || 0;
  const realizadas = Array.isArray(dados.sessoesRealizadas)
    ? dados.sessoesRealizadas
    : [];
  const totalRealizadas = realizadas.length;
  const restantes = Math.max(0, totalCompradas - totalRealizadas);
  const progresso =
    totalCompradas > 0
      ? Math.min(100, Math.round((totalRealizadas / totalCompradas) * 100))
      : 0;

  const registrarSessao = () => {
    if (!novaData) return;
    if (totalCompradas > 0 && restantes <= 0) {
      const confirmar = window.confirm(
        "Este cliente já realizou todas as sessões contratadas. Deseja registrar mesmo assim?"
      );
      if (!confirmar) return;
    }

    const novaSessao = {
      id: Date.now().toString(),
      data: novaData,
      regiao: novaRegiao.trim() || "Não informada",
      profissional: profissional.trim() || "Não informado",
      pulsos: Number(pulsos) || 0,
      observacao: novaObs.trim(),
    };

    setDados({
      ...dados,
      sessoesRealizadas: [novaSessao, ...realizadas],
    });
    setPulsos("");
    setNovaObs("");
  };

  const removerSessao = (id) => {
    if (!window.confirm("Deseja estornar (excluir) esta sessão do histórico?")) return;
    setDados({
      ...dados,
      sessoesRealizadas: realizadas.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center">
          <p className="text-[11px] text-slate-500">Compradas</p>
          <p className="text-2xl font-bold text-slate-800 mt-0.5">{totalCompradas}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center">
          <p className="text-[11px] text-slate-500">Realizadas</p>
          <p className="text-2xl font-bold text-teal-700 mt-0.5">{totalRealizadas}</p>
        </div>
        <div className="bg-teal-50 rounded-xl border border-teal-200 p-3.5 text-center">
          <p className="text-[11px] text-teal-800 font-semibold">Restantes</p>
          <p className="text-2xl font-bold text-teal-900 mt-0.5">{restantes}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1.5">
        <div className="flex justify-between text-xs font-semibold text-slate-700">
          <span>Progresso do Pacote</span>
          <span>
            {totalRealizadas} de {totalCompradas} ({progresso}%)
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-600 transition-all duration-300"
            style={{ width: `${progresso}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <h3 className="text-sm font-bold text-teal-800">Registrar Nova Sessão</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Data da Sessão
            </label>
            <input
              type="date"
              value={novaData}
              onChange={(e) => setNovaData(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Técnica / Profissional
            </label>
            <input
              type="text"
              placeholder="Nome de quem atendeu"
              value={profissional}
              onChange={(e) => setProfissional(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Área / Região Tratada
            </label>
            <input
              type="text"
              placeholder="Ex.: Axila, virilha"
              value={novaRegiao}
              onChange={(e) => setNovaRegiao(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Pulsos Gastos (disparos)
            </label>
            <input
              type="number"
              min="0"
              placeholder="Ex.: 120"
              value={pulsos}
              onChange={(e) => setPulsos(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Observação (opcional)
            </label>
            <input
              type="text"
              placeholder="Ex.: Potência 14J, pele tranquila"
              value={novaObs}
              onChange={(e) => setNovaObs(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={registrarSessao}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
          >
            <Plus className="w-4 h-4" /> Registrar e Abater 1 Sessão
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-xs font-bold text-slate-700 uppercase">
            Histórico de Sessões ({totalRealizadas})
          </h3>
        </div>
        {realizadas.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-400">
            Nenhuma sessão registrada ainda para este cliente.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {realizadas.map((s, idx) => (
              <div
                key={s.id}
                className="p-3.5 flex items-start justify-between gap-3 hover:bg-slate-50"
              >
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-slate-800">
                    Sessão #{realizadas.length - idx} •{" "}
                    {s.data.split("-").reverse().join("/")}
                  </p>
                  <p className="text-slate-600">
                    <strong>Região:</strong> {s.regiao} &nbsp;|&nbsp;{" "}
                    <strong>Pulsos:</strong> {Number(s.pulsos) || 0} &nbsp;|&nbsp;{" "}
                    <strong>Técnica:</strong> {s.profissional}
                  </p>
                  {s.observacao && (
                    <p className="text-slate-500 italic">{s.observacao}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removerSessao(s.id)}
                  title="Estornar sessão"
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={salvando || !dados.nome}
          onClick={onSave}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {salvando ? "Salvando..." : "Salvar Sessões no CRM"}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: AGENDA DE SESSÕES (FIREBASE)
// ==========================================
function ModalAgenda({ clientes, onClose }) {
  const hoje = new Date().toISOString().split("T")[0];
  const [dataFiltro, setDataFiltro] = useState(hoje);
  const [verTodos, setVerTodos] = useState(false);
  const [agendamentos, setAgendamentos] = useState([]);
  const [salvando, setSalvando] = useState(false);

  const [clienteId, setClienteId] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [celular, setCelular] = useState("");
  const [data, setData] = useState(hoje);
  const [hora, setHora] = useState("09:00");
  const [regiao, setRegiao] = useState("");
  const [tecnica, setTecnica] = useState("Sara (Gerente)");
  const [obs, setObs] = useState("");

  useEffect(() => {
    const q = query(collection(db, "agendamentos"), orderBy("data", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAgendamentos(lista);
    });
    return unsub;
  }, []);

  const selecionarCliente = (id) => {
    setClienteId(id);
    const encontrado = clientes.find((c) => c.id === id);
    if (encontrado) {
      setClienteNome(encontrado.nome || "");
      setCelular(encontrado.celular || "");
      setRegiao(encontrado.contrato?.servicos || "");
    }
  };

  const criarAgendamento = async (e) => {
    e.preventDefault();
    if (!clienteNome.trim() || !data || !hora) return;
    setSalvando(true);
    try {
      await addDoc(collection(db, "agendamentos"), {
        clienteId: clienteId || null,
        clienteNome: clienteNome.trim(),
        celular: celular.trim(),
        data,
        hora,
        regiao: regiao.trim() || "Não informada",
        tecnica: tecnica.trim() || "Não informada",
        observacao: obs.trim(),
        status: "Agendado",
        criadoEm: serverTimestamp(),
      });
      setClienteId("");
      setClienteNome("");
      setCelular("");
      setRegiao("");
      setObs("");
      setDataFiltro(data);
    } catch (err) {
      alert("Erro ao agendar: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const atualizarStatus = async (id, novoStatus) => {
    await updateDoc(doc(db, "agendamentos", id), { status: novoStatus });
  };

  const excluirAgendamento = async (id) => {
    if (!window.confirm("Deseja remover este agendamento?")) return;
    await deleteDoc(doc(db, "agendamentos", id));
  };

  const listaFiltrada = useMemo(() => {
    return agendamentos
      .filter((a) => verTodos || a.data === dataFiltro)
      .sort((a, b) => `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`));
  }, [agendamentos, dataFiltro, verTodos]);

  const corStatus = (status) => {
    switch (status) {
      case "Confirmado":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Concluído":
        return "bg-teal-50 text-teal-800 border-teal-200";
      case "Faltou":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "Cancelado":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-50 w-full max-w-4xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-teal-800">Agenda de Sessões</h2>
            <p className="text-xs text-slate-500">Befree • Mamanguape</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={criarAgendamento}
          className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
        >
          <h3 className="text-sm font-bold text-teal-800">Novo Agendamento</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Selecionar Cliente Cadastrado
              </label>
              <select
                value={clienteId}
                onChange={(e) => selecionarCliente(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">— Escolher cliente ou digitar abaixo —</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} {c.celular ? `(${c.celular})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Técnica
              </label>
              <input
                type="text"
                value={tecnica}
                onChange={(e) => setTecnica(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Nome da técnica"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Nome do Cliente *
              </label>
              <input
                type="text"
                required
                value={clienteNome}
                onChange={(e) => setClienteNome(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Nome completo"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Celular / WhatsApp
              </label>
              <input
                type="tel"
                value={celular}
                onChange={(e) => setCelular(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="(83) 99999-9999"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Data *
                </label>
                <input
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Hora *
                </label>
                <input
                  type="time"
                  required
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Área / Região
              </label>
              <input
                type="text"
                value={regiao}
                onChange={(e) => setRegiao(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Ex.: Axila, virilha e perianal"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Observação (opcional)
              </label>
              <input
                type="text"
                value={obs}
                onChange={(e) => setObs(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Ex.: Avaliar pele"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={salvando || !clienteNome.trim()}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {salvando ? "Agendando..." : "Salvar Agendamento"}
            </button>
          </div>
        </form>

        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">Dia:</label>
            <input
              type="date"
              disabled={verTodos}
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => {
                setVerTodos(false);
                setDataFiltro(hoje);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
            >
              Hoje
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={verTodos}
              onChange={(e) => setVerTodos(e.target.checked)}
              className="accent-teal-600"
            />
            Mostrar todos os dias ({agendamentos.length})
          </label>
        </div>

        <div className="space-y-2.5">
          {listaFiltrada.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-400">
              Nenhum agendamento encontrado para{" "}
              {verTodos ? "a agenda" : dataFiltro.split("-").reverse().join("/")}.
            </div>
          ) : (
            listaFiltrada.map((a) => {
              const zap = formatarWhatsAppLink(
                a.celular,
                `Olá ${a.clienteNome}! Lembrete do seu horário na Befree Mamanguape no dia ${a.data
                  .split("-")
                  .reverse()
                  .join("/")} às ${a.hora} (${a.regiao}). Podemos confirmar?`
              );
              return (
                <div
                  key={a.id}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-teal-600 text-white text-xs font-bold">
                        {a.hora}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">
                        {a.data.split("-").reverse().join("/")}
                      </span>
                      <span className="text-sm font-bold text-slate-800">
                        {a.clienteNome}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong>Área:</strong> {a.regiao} &nbsp;|&nbsp;{" "}
                      <strong>Técnica:</strong> {a.tecnica}
                    </p>
                    {a.observacao && (
                      <p className="text-[11px] text-slate-500 italic">{a.observacao}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={a.status || "Agendado"}
                      onChange={(e) => atualizarStatus(a.id, e.target.value)}
                      className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border outline-none ${corStatus(
                        a.status
                      )}`}
                    >
                      <option value="Agendado">Agendado</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Concluído">Concluído</option>
                      <option value="Faltou">Faltou</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>

                    {zap && (
                      <a
                        href={zap}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        title="Confirmar pelo WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => excluirAgendamento(a.id)}
                      className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      title="Excluir agendamento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: CATÁLOGO DE PACOTES E VALORES
// ==========================================
function ModalPacotes({ pacotes, onClose }) {
  const [nome, setNome] = useState("");
  const [servicos, setServicos] = useState("");
  const [numSessoes, setNumSessoes] = useState(12);
  const [valorUnitario, setValorUnitario] = useState("");
  const [descontoPadrao, setDescontoPadrao] = useState(0);
  const [salvando, setSalvando] = useState(false);

  const valorTotal = Math.max(
    0,
    (Number(numSessoes) || 0) * (Number(valorUnitario) || 0) -
      (Number(descontoPadrao) || 0)
  );

  const salvarPacote = async (e) => {
    e.preventDefault();
    if (!nome.trim() || !numSessoes || !valorUnitario) return;
    setSalvando(true);
    try {
      await addDoc(collection(db, "pacotes"), {
        nome: nome.trim(),
        servicos: servicos.trim(),
        numSessoes: Number(numSessoes) || 1,
        valorUnitario: Number(valorUnitario) || 0,
        descontoPadrao: Number(descontoPadrao) || 0,
        criadoEm: serverTimestamp(),
      });
      setNome("");
      setServicos("");
      setNumSessoes(12);
      setValorUnitario("");
      setDescontoPadrao(0);
    } catch (err) {
      alert("Erro ao salvar pacote: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const excluirPacote = async (id, nomePacote) => {
    if (!window.confirm(`Deseja excluir o pacote "${nomePacote}"?`)) return;
    await deleteDoc(doc(db, "pacotes", id));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-50 w-full max-w-3xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-teal-800">Pacotes e Valores</h2>
            <p className="text-xs text-slate-500">
              Befree • Mamanguape — Catálogo padrão para contratos
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={salvarPacote}
          className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
        >
          <h3 className="text-sm font-bold text-teal-800">Cadastrar Novo Pacote</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Nome do Pacote *
              </label>
              <input
                type="text"
                required
                placeholder="Ex.: Anual Pass 3"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Regiões / Serviços Inclusos
              </label>
              <input
                type="text"
                placeholder="Ex.: Axila, virilha e perianal"
                value={servicos}
                onChange={(e) => setServicos(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Nº Sessões *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={numSessoes}
                  onChange={(e) => setNumSessoes(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Valor Unitário (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0,00"
                  value={valorUnitario}
                  onChange={(e) => setValorUnitario(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Desconto Padrão (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={descontoPadrao}
                  onChange={(e) => setDescontoPadrao(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-600">
              Valor final do pacote:{" "}
              <strong className="text-teal-800">{formatarBRL(valorTotal)}</strong>
            </p>
            <button
              type="submit"
              disabled={salvando || !nome.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {salvando ? "Salvando..." : "Salvar Pacote"}
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {pacotes.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-400">
              Nenhum pacote cadastrado ainda. Adicione o primeiro acima.
            </div>
          ) : (
            pacotes.map((p) => {
              const bruto = (Number(p.numSessoes) || 0) * (Number(p.valorUnitario) || 0);
              const final = Math.max(0, bruto - (Number(p.descontoPadrao) || 0));
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold text-slate-800 text-sm">{p.nome}</p>
                    <p className="text-slate-600">
                      {p.servicos || "Regiões não informadas"}
                    </p>
                    <p className="text-slate-500">
                      {p.numSessoes} sessões × {formatarBRL(p.valorUnitario)}
                      {Number(p.descontoPadrao) > 0
                        ? ` • Desc.: ${formatarBRL(p.descontoPadrao)}`
                        : ""}{" "}
                      = <strong className="text-teal-800">{formatarBRL(final)}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => excluirPacote(p.id, p.nome)}
                    className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                    title="Excluir pacote"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// RELATÓRIO 1: CONTRATOS ASSINADOS
// ==========================================
function ModalRelatorioContratos({ clientes, onClose }) {
  const mesAtual = new Date().toISOString().slice(0, 7);
  const [tipoFiltro, setTipoFiltro] = useState("mes");
  const [mesSelecionado, setMesSelecionado] = useState(mesAtual);
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");

  const contratosFiltrados = useMemo(() => {
    return clientes
      .filter((c) => Boolean(c.contrato?.assinaturaContrato))
      .map((c) => {
        const ct = c.contrato || {};
        const numSessoes = Number(ct.numSessoes) || 0;
        const valorUnitario = Number(ct.valorUnitario) || 0;
        const desconto = Number(ct.desconto) || 0;
        const valorBruto = numSessoes * valorUnitario;
        const valorPago = Math.max(0, valorBruto - desconto);
        return {
          id: c.id,
          nome: c.nome,
          dataContrato: ct.dataContrato || "",
          valorBruto,
          desconto,
          valorPago,
          formaPagamento: ct.formaPagamento || "-",
          parcelas: Number(ct.parcelas) || 1,
        };
      })
      .filter((item) => {
        if (!item.dataContrato) return false;
        if (tipoFiltro === "mes") {
          return !mesSelecionado || item.dataContrato.startsWith(mesSelecionado);
        }
        if (dataInicio && item.dataContrato < dataInicio) return false;
        if (dataFim && item.dataContrato > dataFim) return false;
        return true;
      })
      .sort((a, b) => (b.dataContrato || "").localeCompare(a.dataContrato || ""));
  }, [clientes, tipoFiltro, mesSelecionado, dataInicio, dataFim]);

  const totais = useMemo(
    () =>
      contratosFiltrados.reduce(
        (acc, item) => ({
          bruto: acc.bruto + item.valorBruto,
          desconto: acc.desconto + item.desconto,
          pago: acc.pago + item.valorPago,
        }),
        { bruto: 0, desconto: 0, pago: 0 }
      ),
    [contratosFiltrados]
  );

  const exportarCSV = () => {
    const cabecalho = [
      "Data",
      "Nome",
      "Valor Bruto",
      "Desconto",
      "Valor Pago",
      "Forma de Pagamento",
      "Parcelas",
    ];
    const linhas = contratosFiltrados.map((i) => [
      i.dataContrato,
      `"${i.nome}"`,
      i.valorBruto.toFixed(2).replace(".", ","),
      i.desconto.toFixed(2).replace(".", ","),
      i.valorPago.toFixed(2).replace(".", ","),
      `"${i.formaPagamento}"`,
      i.parcelas,
    ]);
    const csv =
      "\uFEFF" + [cabecalho.join(";"), ...linhas.map((l) => l.join(";"))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relatorio-contratos-${
      tipoFiltro === "mes" ? mesSelecionado : "periodo"
    }.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-50 w-full max-w-4xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-teal-800">
              Relatório de Contratos Assinados
            </h2>
            <p className="text-xs text-slate-500">Befree • Mamanguape</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportarCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              Exportar Excel (CSV)
            </button>
            <button
              onClick={() => window.print()}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              title="Imprimir / Salvar PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Filtrar por
            </label>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setTipoFiltro("mes")}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  tipoFiltro === "mes"
                    ? "bg-white text-teal-800 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                Mês
              </button>
              <button
                type="button"
                onClick={() => setTipoFiltro("periodo")}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  tipoFiltro === "periodo"
                    ? "bg-white text-teal-800 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                Datas
              </button>
            </div>
          </div>

          {tipoFiltro === "mes" ? (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Selecione o Mês
              </label>
              <input
                type="month"
                value={mesSelecionado}
                onChange={(e) => setMesSelecionado(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Data Inicial
                </label>
                <input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Data Final
                </label>
                <input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Contratos</p>
            <p className="text-lg font-bold text-slate-800">{contratosFiltrados.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Valor Bruto</p>
            <p className="text-lg font-bold text-slate-800">{formatarBRL(totais.bruto)}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Total Descontos</p>
            <p className="text-lg font-bold text-amber-600">{formatarBRL(totais.desconto)}</p>
          </div>
          <div className="bg-teal-50 rounded-xl border border-teal-200 p-3">
            <p className="text-[11px] text-teal-800 font-semibold">Valor Pago</p>
            <p className="text-lg font-bold text-teal-900">{formatarBRL(totais.pago)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <th className="py-2.5 px-3 font-semibold">Data</th>
                <th className="py-2.5 px-3 font-semibold">Nome</th>
                <th className="py-2.5 px-3 font-semibold text-right">Valor Bruto</th>
                <th className="py-2.5 px-3 font-semibold text-right">Desconto</th>
                <th className="py-2.5 px-3 font-semibold text-right">Valor Pago</th>
                <th className="py-2.5 px-3 font-semibold">Pagamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contratosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    Nenhum contrato assinado encontrado neste período.
                  </td>
                </tr>
              ) : (
                contratosFiltrados.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {item.dataContrato.split("-").reverse().join("/")}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {item.nome}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700 whitespace-nowrap">
                      {formatarBRL(item.valorBruto)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-amber-600 whitespace-nowrap">
                      {formatarBRL(item.desconto)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-teal-800 whitespace-nowrap">
                      {formatarBRL(item.valorPago)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                      {item.formaPagamento}
                      {item.parcelas > 1 ? ` (${item.parcelas}x)` : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// RELATÓRIO 2: PULSOS E TÉCNICAS
// ==========================================
function ModalRelatorioPulsos({ clientes, onClose }) {
  const mesAtual = new Date().toISOString().slice(0, 7);
  const [mesSelecionado, setMesSelecionado] = useState(mesAtual);
  const [filtroTecnica, setFiltroTecnica] = useState("Todas");

  const todasSessoes = useMemo(() => {
    const lista = [];
    clientes.forEach((c) => {
      const realizadas = Array.isArray(c.sessoesRealizadas)
        ? c.sessoesRealizadas
        : [];
      realizadas.forEach((s) => {
        if (!s.data) return;
        lista.push({
          id: `${c.id}-${s.id}`,
          data: s.data,
          cliente: c.nome || "Cliente",
          regiao: s.regiao || "-",
          pulsos: Number(s.pulsos) || 0,
          profissional: (s.profissional || "Não informado").trim(),
          observacao: s.observacao || "",
        });
      });
    });
    return lista.sort((a, b) => b.data.localeCompare(a.data));
  }, [clientes]);

  const tecnicasUnicas = useMemo(() => {
    const set = new Set(todasSessoes.map((s) => s.profissional));
    return ["Todas", ...Array.from(set).sort()];
  }, [todasSessoes]);

  const sessoesFiltradas = useMemo(() => {
    return todasSessoes.filter((s) => {
      const bateMes = !mesSelecionado || s.data.startsWith(mesSelecionado);
      const bateTecnica =
        filtroTecnica === "Todas" || s.profissional === filtroTecnica;
      return bateMes && bateTecnica;
    });
  }, [todasSessoes, mesSelecionado, filtroTecnica]);

  const totalSessoes = sessoesFiltradas.length;
  const totalPulsos = sessoesFiltradas.reduce((acc, s) => acc + s.pulsos, 0);

  const resumoPorTecnica = useMemo(() => {
    const mapa = {};
    sessoesFiltradas.forEach((s) => {
      if (!mapa[s.profissional]) {
        mapa[s.profissional] = { tecnica: s.profissional, sessoes: 0, pulsos: 0 };
      }
      mapa[s.profissional].sessoes += 1;
      mapa[s.profissional].pulsos += s.pulsos;
    });
    return Object.values(mapa).sort((a, b) => b.sessoes - a.sessoes);
  }, [sessoesFiltradas]);

  const exportarCSV = () => {
    const cabecalho = [
      "Data",
      "Cliente",
      "Area/Regiao",
      "Pulsos Gastos",
      "Tecnica",
      "Observacao",
    ];
    const linhas = sessoesFiltradas.map((s) => [
      s.data,
      `"${s.cliente}"`,
      `"${s.regiao}"`,
      s.pulsos,
      `"${s.profissional}"`,
      `"${s.observacao}"`,
    ]);
    const csv =
      "\uFEFF" + [cabecalho.join(";"), ...linhas.map((l) => l.join(";"))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relatorio-pulsos-${mesSelecionado}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-50 w-full max-w-4xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-teal-800">
              Relatório Mensal de Pulsos & Técnicas
            </h2>
            <p className="text-xs text-slate-500">Befree • Mamanguape</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportarCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              Exportar Excel (CSV)
            </button>
            <button
              onClick={() => window.print()}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              title="Imprimir / Salvar PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Mês
            </label>
            <input
              type="month"
              value={mesSelecionado}
              onChange={(e) => setMesSelecionado(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Técnica
            </label>
            <select
              value={filtroTecnica}
              onChange={(e) => setFiltroTecnica(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
            >
              {tecnicasUnicas.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Total de Sessões</p>
            <p className="text-xl font-bold text-slate-800">{totalSessoes}</p>
          </div>
          <div className="bg-teal-50 rounded-xl border border-teal-200 p-3">
            <p className="text-[11px] text-teal-800 font-semibold">
              Total de Pulsos Gastos
            </p>
            <p className="text-xl font-bold text-teal-900">
              {totalPulsos.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3 col-span-2 sm:col-span-1">
            <p className="text-[11px] text-slate-500">Técnicas Ativas no Mês</p>
            <p className="text-xl font-bold text-slate-800">
              {resumoPorTecnica.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase">
              Resumo por Técnica
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 px-3 font-semibold">Técnica</th>
                <th className="py-2 px-3 font-semibold text-right">Sessões Feitas</th>
                <th className="py-2 px-3 font-semibold text-right">Pulsos Gastos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resumoPorTecnica.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-5 text-center text-slate-400">
                    Nenhuma sessão registrada neste mês.
                  </td>
                </tr>
              ) : (
                resumoPorTecnica.map((r) => (
                  <tr key={r.tecnica} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-800">
                      {r.tecnica}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-700">{r.sessoes}</td>
                    <td className="py-2 px-3 text-right font-bold text-teal-800">
                      {r.pulsos.toLocaleString("pt-BR")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase">
              Detalhamento das Sessões
            </h3>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 px-3 font-semibold">Data</th>
                <th className="py-2 px-3 font-semibold">Cliente</th>
                <th className="py-2 px-3 font-semibold">Área</th>
                <th className="py-2 px-3 font-semibold text-right">Pulsos</th>
                <th className="py-2 px-3 font-semibold">Técnica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessoesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-slate-400">
                    Nenhum registro encontrado para este filtro.
                  </td>
                </tr>
              ) : (
                sessoesFiltradas.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                      {s.data.split("-").reverse().join("/")}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-800">
                      {s.cliente}
                    </td>
                    <td className="py-2 px-3 text-slate-700">{s.regiao}</td>
                    <td className="py-2 px-3 text-right font-bold text-teal-800 whitespace-nowrap">
                      {s.pulsos.toLocaleString("pt-BR")}
                    </td>
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap">
                      {s.profissional}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// RELATÓRIO 3: CONTRATOS DE CLIENTES NOVOS (1ª COMPRA)
// ==========================================
function ModalRelatorioClientesNovos({ clientes, onClose }) {
  const mesAtual = new Date().toISOString().slice(0, 7);
  const [mesSelecionado, setMesSelecionado] = useState(mesAtual);
  const soDigitos = (str) => (str || "").replace(/\D/g, "");

  const primeiraCompraPorPessoa = useMemo(() => {
    const mapa = {};
    clientes.forEach((c) => {
      const data = c.contrato?.dataContrato;
      if (!c.contrato?.assinaturaContrato || !data) return;
      const chaveCpf = soDigitos(c.cpf);
      const chaveCel = soDigitos(c.celular);
      [chaveCpf && `cpf:${chaveCpf}`, chaveCel && `cel:${chaveCel}`]
        .filter(Boolean)
        .forEach((chave) => {
          if (!mapa[chave] || data < mapa[chave]) {
            mapa[chave] = data;
          }
        });
    });
    return mapa;
  }, [clientes]);

  const novosClientes = useMemo(() => {
    const inicioMes = `${mesSelecionado}-01`;
    return clientes
      .filter((c) => {
        const ct = c.contrato || {};
        if (!ct.assinaturaContrato || !ct.dataContrato) return false;
        if (!ct.dataContrato.startsWith(mesSelecionado)) return false;
        if (ct.clienteNovo === false) return false;

        const chaveCpf = soDigitos(c.cpf);
        const chaveCel = soDigitos(c.celular);
        const dataMaisAntigaCpf = chaveCpf ? primeiraCompraPorPessoa[`cpf:${chaveCpf}`] : null;
        const dataMaisAntigaCel = chaveCel ? primeiraCompraPorPessoa[`cel:${chaveCel}`] : null;
        if (dataMaisAntigaCpf && dataMaisAntigaCpf < inicioMes) return false;
        if (dataMaisAntigaCel && dataMaisAntigaCel < inicioMes) return false;

        const sessoes = Array.isArray(c.sessoesRealizadas) ? c.sessoesRealizadas : [];
        if (sessoes.some((s) => s.data && s.data < inicioMes)) return false;

        return true;
      })
      .map((c) => {
        const ct = c.contrato || {};
        const numSessoes = Number(ct.numSessoes) || 0;
        const valorUnitario = Number(ct.valorUnitario) || 0;
        const desconto = Number(ct.desconto) || 0;
        const valorBruto = numSessoes * valorUnitario;
        const valorPago = Math.max(0, valorBruto - desconto);
        return {
          id: c.id,
          nome: c.nome,
          celular: c.celular || "-",
          plano: ct.plano || "-",
          dataContrato: ct.dataContrato,
          valorBruto,
          desconto,
          valorPago,
          formaPagamento: ct.formaPagamento || "-",
          parcelas: Number(ct.parcelas) || 1,
        };
      })
      .sort((a, b) => b.dataContrato.localeCompare(a.dataContrato));
  }, [clientes, mesSelecionado, primeiraCompraPorPessoa]);

  const totais = useMemo(
    () =>
      novosClientes.reduce(
        (acc, i) => ({
          bruto: acc.bruto + i.valorBruto,
          desconto: acc.desconto + i.desconto,
          pago: acc.pago + i.valorPago,
        }),
        { bruto: 0, desconto: 0, pago: 0 }
      ),
    [novosClientes]
  );

  const exportarCSV = () => {
    const cabecalho = [
      "Data",
      "Nome",
      "Celular",
      "Plano",
      "Valor Bruto",
      "Desconto",
      "Valor Pago",
      "Forma de Pagamento",
      "Parcelas",
    ];
    const linhas = novosClientes.map((i) => [
      i.dataContrato,
      `"${i.nome}"`,
      `"${i.celular}"`,
      `"${i.plano}"`,
      i.valorBruto.toFixed(2).replace(".", ","),
      i.desconto.toFixed(2).replace(".", ","),
      i.valorPago.toFixed(2).replace(".", ","),
      `"${i.formaPagamento}"`,
      i.parcelas,
    ]);
    const csv =
      "\uFEFF" + [cabecalho.join(";"), ...linhas.map((l) => l.join(";"))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clientes-novos-${mesSelecionado}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-50 w-full max-w-4xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-teal-800">
              Contratos de Clientes Novos (1ª Compra)
            </h2>
            <p className="text-xs text-slate-500">
              Befree • Mamanguape — Apenas clientes sem compras anteriores ao mês
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportarCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              Exportar Excel (CSV)
            </button>
            <button
              onClick={() => window.print()}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              title="Imprimir / Salvar PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Selecione o Mês
            </label>
            <input
              type="month"
              value={mesSelecionado}
              onChange={(e) => setMesSelecionado(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Clientes Novos</p>
            <p className="text-lg font-bold text-slate-800">{novosClientes.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Valor Bruto</p>
            <p className="text-lg font-bold text-slate-800">{formatarBRL(totais.bruto)}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] text-slate-500">Descontos</p>
            <p className="text-lg font-bold text-amber-600">{formatarBRL(totais.desconto)}</p>
          </div>
          <div className="bg-teal-50 rounded-xl border border-teal-200 p-3">
            <p className="text-[11px] text-teal-800 font-semibold">Total Pago</p>
            <p className="text-lg font-bold text-teal-900">{formatarBRL(totais.pago)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <th className="py-2.5 px-3 font-semibold">Data</th>
                <th className="py-2.5 px-3 font-semibold">Nome</th>
                <th className="py-2.5 px-3 font-semibold">Plano</th>
                <th className="py-2.5 px-3 font-semibold text-right">Bruto</th>
                <th className="py-2.5 px-3 font-semibold text-right">Desconto</th>
                <th className="py-2.5 px-3 font-semibold text-right">Valor Pago</th>
                <th className="py-2.5 px-3 font-semibold">Pagamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {novosClientes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    Nenhum contrato de cliente novo encontrado neste mês.
                  </td>
                </tr>
              ) : (
                novosClientes.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {item.dataContrato.split("-").reverse().join("/")}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {item.nome}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{item.plano}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700 whitespace-nowrap">
                      {formatarBRL(item.valorBruto)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-amber-600 whitespace-nowrap">
                      {formatarBRL(item.desconto)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-teal-800 whitespace-nowrap">
                      {formatarBRL(item.valorPago)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                      {item.formaPagamento}
                      {item.parcelas > 1 ? ` (${item.parcelas}x)` : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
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

  // Modo público (link enviado para cliente no WhatsApp)
  const params = new URLSearchParams(window.location.search);
  const [modoCliente, setModoCliente] = useState(
    params.get("modo") === "cliente" || params.get("anamnese") === "publica"
  );
  const [enviadoPublico, setEnviadoPublico] = useState(false);

  // Dados do CRM
  const [clientes, setClientes] = useState([]);
  const [pacotes, setPacotes] = useState([]);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroAlerta, setFiltroAlerta] = useState(false);

  // Modais e abas
  const [modalAberto, setModalAberto] = useState(false);
  const [modalLinkAberto, setModalLinkAberto] = useState(false);
  const [modalAgendaAberto, setModalAgendaAberto] = useState(false);
  const [modalPacotesAberto, setModalPacotesAberto] = useState(false);
  const [modalRelatorioAberto, setModalRelatorioAberto] = useState(false);
  const [modalPulsosAberto, setModalPulsosAberto] = useState(false);
  const [modalNovosAberto, setModalNovosAberto] = useState(false);
  const [abaModal, setAbaModal] = useState("ficha");
  const [editandoId, setEditandoId] = useState(null);
  const [formDados, setFormDados] = useState(criarFormularioVazio());
  const [salvando, setSalvando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setCarregandoAuth(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user || modoCliente) return;
    const q = query(collection(db, "clientes"), orderBy("criadoEm", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setClientes(lista);
    });
    return unsub;
  }, [user, modoCliente]);

  useEffect(() => {
    if (!user || modoCliente) return;
    const q = query(collection(db, "pacotes"), orderBy("criadoEm", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPacotes(lista);
    });
    return unsub;
  }, [user, modoCliente]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin("");
    try {
      await signInWithEmailAndPassword(auth, emailLogin, senhaLogin);
    } catch {
      setErroLogin("E-mail ou senha incorretos. Verifique os dados cadastrados no Firebase.");
    }
  };

  const abrirNovoCliente = () => {
    setEditandoId(null);
    setFormDados(criarFormularioVazio());
    setAbaModal("anamnese");
    setModalAberto(true);
  };

  const abrirEdicao = (cliente, abaInicial = "ficha") => {
    setEditandoId(cliente.id);
    setFormDados({
      ...criarFormularioVazio(),
      ...cliente,
      contrato: { ...criarContratoVazio(), ...(cliente.contrato || {}) },
      sessoesRealizadas: Array.isArray(cliente.sessoesRealizadas)
        ? cliente.sessoesRealizadas
        : [],
    });
    setAbaModal(abaInicial);
    setModalAberto(true);
  };

  const salvarCliente = async () => {
    if (!formDados.nome || !formDados.celular) return;
    setSalvando(true);
    try {
      const payload = {
        ...formDados,
        anamneseStatus: formDados.assinatura ? "Preenchida" : formDados.anamneseStatus,
        atualizadoEm: serverTimestamp(),
      };
      if (editandoId) {
        await updateDoc(doc(db, "clientes", editandoId), payload);
      } else {
        await addDoc(collection(db, "clientes"), {
          ...payload,
          criadoEm: serverTimestamp(),
        });
      }
      setModalAberto(false);
    } catch (err) {
      alert("Erro ao salvar no banco de dados: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const salvarPublico = async () => {
    if (!formDados.nome || !formDados.celular) return;
    setSalvando(true);
    try {
      await addDoc(collection(db, "clientes"), {
        ...formDados,
        crmStatus: "Novo Lead",
        anamneseStatus: "Preenchida pelo Cliente",
        criadoEm: serverTimestamp(),
        atualizadoEm: serverTimestamp(),
      });
      setEnviadoPublico(true);
    } catch {
      alert("Erro ao enviar ficha. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const excluirCliente = async (id, nome) => {
    if (!window.confirm(`Deseja realmente excluir o cadastro de "${nome}"?`)) return;
    await deleteDoc(doc(db, "clientes", id));
  };

  const linkPublico = `${window.location.origin}${window.location.pathname}?modo=cliente`;

  const copiarLink = () => {
    navigator.clipboard.writeText(linkPublico);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const clientesFiltrados = useMemo(() => {
    return clientes.filter((c) => {
      const texto = `${c.nome} ${c.cpf} ${c.celular} ${c.email}`.toLowerCase();
      const bateBusca = texto.includes(busca.toLowerCase());
      const bateStatus = filtroStatus === "Todos" || c.crmStatus === filtroStatus;
      const temAlerta = verificarAlertas(c).length > 0;
      const bateAlerta = !filtroAlerta || temAlerta;
      return bateBusca && bateStatus && bateAlerta;
    });
  }, [clientes, busca, filtroStatus, filtroAlerta]);

  // MODO PÚBLICO (CLIENTE)
  if (modoCliente) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-teal-800">Befree • Mamanguape</h1>
            <p className="text-sm text-slate-600">
              Ficha de Anamnese Digital — Preencha antes do seu atendimento
            </p>
          </div>

          {enviadoPublico ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-3">
              <CheckCircle2 className="w-14 h-14 text-teal-600 mx-auto" />
              <h2 className="text-xl font-bold text-slate-800">Ficha enviada com sucesso!</h2>
              <p className="text-sm text-slate-600">
                Obrigada, <strong>{formDados.nome}</strong>! Seus dados já chegaram para a
                nossa equipe em Mamanguape.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFormDados(criarFormularioVazio());
                  setEnviadoPublico(false);
                }}
                className="mt-4 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold"
              >
                Preencher nova ficha
              </button>
            </div>
          ) : (
            <FormularioAnamnese
              dados={formDados}
              setDados={setFormDados}
              onSave={salvarPublico}
              salvando={salvando}
              modoPublico={true}
            />
          )}

          {user && (
            <button
              onClick={() => {
                setModoCliente(false);
                window.history.pushState({}, "", window.location.pathname);
              }}
              className="fixed bottom-4 right-4 flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-slate-800"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar ao CRM
            </button>
          )}
        </div>
      </div>
    );
  }

  // CARREGAMENTO / LOGIN
  if (carregandoAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Carregando sistema Befree...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-slate-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white w-full max-w-sm rounded-2xl shadow-lg border border-slate-200 p-7 space-y-5"
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold text-teal-800">Befree CRM</h1>
            <p className="text-xs text-slate-500 mt-1">Unidade Mamanguape • Acesso Restrito</p>
          </div>

          {erroLogin && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg p-3">
              {erroLogin}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
              <input
                type="email"
                required
                value={emailLogin}
                onChange={(e) => setEmailLogin(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="seu@email.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Senha</label>
              <input
                type="password"
                required
                value={senhaLogin}
                onChange={(e) => setSenhaLogin(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition"
          >
            Entrar no CRM
          </button>
        </form>
      </div>
    );
  }

  // PAINEL INTERNO CRM
  const totalAlertas = clientes.filter((c) => verificarAlertas(c).length > 0).length;
  const totalPreenchidas = clientes.filter((c) =>
    (c.anamneseStatus || "").includes("Preenchida")
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-teal-800 leading-tight">
              Befree • Mamanguape
            </h1>
            <p className="text-[11px] text-slate-500">
              CRM, Anamnese & Contrato • Conectado como {user.email}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setModalAgendaAberto(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-teal-300 bg-teal-50 text-teal-800 text-xs font-semibold hover:bg-teal-100"
            >
              <FileText className="w-4 h-4" /> Agenda
            </button>
            <button
              onClick={() => setModalPacotesAberto(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              <FileText className="w-4 h-4" /> Pacotes
            </button>
            <button
              onClick={() => setModalRelatorioAberto(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              <FileText className="w-4 h-4" /> Relatório
            </button>
            <button
              onClick={() => setModalPulsosAberto(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              <FileText className="w-4 h-4" /> Pulsos
            </button>
            <button
              onClick={() => setModalNovosAberto(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-teal-300 bg-teal-50 text-teal-800 text-xs font-semibold hover:bg-teal-100"
            >
              <FileText className="w-4 h-4" /> Novos Clientes
            </button>
            <button
              onClick={() => setModalLinkAberto(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-800 text-xs font-semibold hover:bg-teal-100"
            >
              <Link2 className="w-4 h-4" /> Link Público
            </button>
            <button
              onClick={abrirNovoCliente}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Novo Cliente
            </button>
            <button
              onClick={() => signOut(auth)}
              title="Sair"
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-5 space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Total de Clientes</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{clientes.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Anamneses Prontas</p>
            <p className="text-2xl font-bold text-teal-700 mt-0.5">{totalPreenchidas}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Alertas Clínicos</p>
            <p className="text-2xl font-bold text-amber-600 mt-0.5">{totalAlertas}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por nome, CPF, celular ou e-mail..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none"
          >
            <option value="Todos">Todos os status</option>
            {STATUS_CRM.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            onClick={() => setFiltroAlerta(!filtroAlerta)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              filtroAlerta
                ? "bg-amber-100 border-amber-400 text-amber-900"
                : "bg-white border-slate-300 text-slate-600"
            }`}
          >
            <ShieldAlert className="w-4 h-4" /> Alertas
          </button>
        </div>

        {clientesFiltrados.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">
            Nenhum cliente encontrado. Clique em <strong>Novo Cliente</strong> ou envie o{" "}
            <strong>Link Público</strong> para começar.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {clientesFiltrados.map((c) => {
              const alertas = verificarAlertas(c);
              const zap = formatarWhatsAppLink(
                c.celular,
                `Olá ${c.nome}, tudo bem? Aqui é da Befree Mamanguape!`
              );
              const contratoAssinado = Boolean(c.contrato?.assinaturaContrato);
              const numSessoes = Number(c.contrato?.numSessoes) || 0;
              const feitas = Array.isArray(c.sessoesRealizadas)
                ? c.sessoesRealizadas.length
                : 0;

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3 hover:border-teal-300 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{c.nome}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {c.celular} {c.cidade ? `• ${c.cidade}` : ""}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                      {c.crmStatus || "Novo Lead"}
                    </span>
                  </div>

                  {alertas.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-[11px] text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{alertas.join(", ")}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />{" "}
                        {c.anamneseStatus || "Pendente"}
                      </span>
                      {contratoAssinado && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                          Contrato ✓
                        </span>
                      )}
                      {numSessoes > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                          {feitas}/{numSessoes} sessões
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {zap && (
                        <a
                          href={zap}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          title="Abrir WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => abrirEdicao(c, "sessoes")}
                        className="px-2 py-1 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 font-semibold text-[11px]"
                        title="Controle de Sessões"
                      >
                        Sessões
                      </button>
                      <button
                        onClick={() => abrirEdicao(c, "contrato")}
                        className="px-2 py-1 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 font-semibold text-[11px]"
                        title="Abrir Contrato e Pacote"
                      >
                        Contrato
                      </button>
                      <button
                        onClick={() => abrirEdicao(c, "ficha")}
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                        title="Resumo Completo do Cliente"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => excluirCliente(c.id, c.nome)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* MODAL: CLIENTE (RESUMO + ANAMNESE + CONTRATO + SESSÕES) */}
      {modalAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-slate-50 w-full max-w-3xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                {editandoId ? "Cliente, Anamnese, Contrato & Sessões" : "Novo Cliente"}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  title="Imprimir / PDF"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setModalAberto(false)}
                  className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Etapa do Funil
                </label>
                <select
                  value={formDados.crmStatus}
                  onChange={(e) => setFormDados({ ...formDados, crmStatus: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                >
                  {STATUS_CRM.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Responsável
                </label>
                <input
                  type="text"
                  value={formDados.responsavel}
                  onChange={(e) =>
                    setFormDados({ ...formDados, responsavel: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Próximo Contato
                </label>
                <input
                  type="date"
                  value={formDados.proximoContato}
                  onChange={(e) =>
                    setFormDados({ ...formDados, proximoContato: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setAbaModal("ficha")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  abaModal === "ficha"
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-slate-200/70 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Resumo do Cliente
              </button>
              <button
                type="button"
                onClick={() => setAbaModal("anamnese")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  abaModal === "anamnese"
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-slate-200/70 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Ficha de Anamnese
              </button>
              <button
                type="button"
                onClick={() => setAbaModal("contrato")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  abaModal === "contrato"
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-slate-200/70 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Contrato & Pacote
              </button>
              <button
                type="button"
                onClick={() => setAbaModal("sessoes")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  abaModal === "sessoes"
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-slate-200/70 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Sessões ({(formDados.sessoesRealizadas || []).length}/
                {formDados.contrato?.numSessoes || 0})
              </button>
            </div>

            {abaModal === "ficha" ? (
              <AbaFichaCompleta
                dados={formDados}
                todosClientes={clientes}
                onAbrirAba={(aba) => setAbaModal(aba)}
              />
            ) : abaModal === "anamnese" ? (
              <FormularioAnamnese
                dados={formDados}
                setDados={setFormDados}
                onSave={salvarCliente}
                salvando={salvando}
                onCancel={() => setModalAberto(false)}
              />
            ) : abaModal === "contrato" ? (
              <AbaContrato
                dados={formDados}
                setDados={setFormDados}
                onSave={salvarCliente}
                salvando={salvando}
                pacotes={pacotes}
              />
            ) : (
              <AbaSessoes
                dados={formDados}
                setDados={setFormDados}
                onSave={salvarCliente}
                salvando={salvando}
              />
            )}
          </div>
        </div>
      )}

      {modalAgendaAberto && (
        <ModalAgenda
          clientes={clientes}
          onClose={() => setModalAgendaAberto(false)}
        />
      )}

      {modalPacotesAberto && (
        <ModalPacotes
          pacotes={pacotes}
          onClose={() => setModalPacotesAberto(false)}
        />
      )}

      {modalRelatorioAberto && (
        <ModalRelatorioContratos
          clientes={clientes}
          onClose={() => setModalRelatorioAberto(false)}
        />
      )}

      {modalPulsosAberto && (
        <ModalRelatorioPulsos
          clientes={clientes}
          onClose={() => setModalPulsosAberto(false)}
        />
      )}

      {modalNovosAberto && (
        <ModalRelatorioClientesNovos
          clientes={clientes}
          onClose={() => setModalNovosAberto(false)}
        />
      )}

      {modalLinkAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Link Público de Anamnese</h3>
              <button onClick={() => setModalLinkAberto(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Envie este link no WhatsApp da cliente. Quando ela preencher e assinar, a ficha
              cairá automaticamente no seu CRM.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={linkPublico}
                className="flex-1 bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700"
              />
              <button
                onClick={copiarLink}
                className="px-3 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> {copiado ? "Copiado!" : "Copiar"}
              </button>
            </div>
            <div className="flex gap-2 pt-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Olá! Para agilizar seu atendimento na Befree Mamanguape, preencha sua ficha de anamnese digital neste link: ${linkPublico}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold text-center flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" /> Enviar no WhatsApp
              </a>
              <button
                onClick={() => {
                  setModalLinkAberto(false);
                  setModoCliente(true);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" /> Testar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
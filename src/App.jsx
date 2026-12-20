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
  Calendar,
  Users,
  Package,
  BarChart3,
  Wallet,
  UserCog,
  Lock,
  CalendarPlus,
  Cpu,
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
  assinaturaContrato: "",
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

function somarDiasBase(dataBaseIso, dias) {
  const hojeIso = new Date().toISOString().split("T")[0];
  const baseStr = dataBaseIso && dataBaseIso >= hojeIso ? dataBaseIso : hojeIso;
  const [ano, mes, dia] = baseStr.split("-").map(Number);
  const dt = new Date(ano, mes - 1, dia);
  dt.setDate(dt.getDate() + dias);
  return dt.toISOString().split("T")[0];
}

// Ação reutilizável: padrão de 30 dias, editável para qualquer quantidade de dias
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
        <button type="button" onClick={limpar} className="text-rose-600 font-medium hover:underline">
          Limpar assinatura
        </button>
      </div>
    </div>
  );
}

// ==========================================
// BOTÃO: LIMPAR PACOTES PADRÃO 0/12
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

    if (
      !window.confirm(
        `Foram encontrados ${alvos.length} clientes sem plano/contrato que estão com 12 sessões padrão.\nDeseja zerar para 0 sessões?`
      )
    ) {
      return;
    }

    setLimpando(true);
    try {
      let count = 0;
      for (const c of alvos) {
        await updateDoc(doc(db, "clientes", c.id), {
          "contrato.numSessoes": 0,
          atualizadoEm: serverTimestamp(),
        });
        count++;
      }
      alert(`Pronto! ${count} fichas foram corrigidas para 0 sessões.`);
    } catch (err) {
      alert("Erro ao limpar: " + err.message);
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

// ==========================================
// BOTÃO: IMPORTAR CSV DE CLIENTES EM MASSA
// ==========================================
function BotaoImportarCSV({ clientesExistentes }) {
  const [importando, setImportando] = useState(false);
  const [progresso, setProgresso] = useState("");
  const inputRef = useRef(null);

  const soDigitos = (str) => (str || "").replace(/\D/g, "");

  const processarCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportando(true);
    setProgresso("Lendo ficheiro...");

    try {
      const texto = await file.text();
      const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (linhas.length < 2) {
        alert("Ficheiro CSV vazio ou sem dados.");
        return;
      }

      const sep = linhas[0].includes(";") ? ";" : ",";
      const existentesCpf = new Set(
        clientesExistentes.map((c) => soDigitos(c.cpf)).filter(Boolean)
      );
      const existentesCel = new Set(
        clientesExistentes.map((c) => soDigitos(c.celular)).filter(Boolean)
      );

      let adicionados = 0;
      let ignorados = 0;

      for (let i = 1; i < linhas.length; i++) {
        const cols = linhas[i]
          .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
          .map((v) => v.replace(/^"|"$/g, "").trim());

        const [nome, cpf, email, celular, cidade, status] = cols;
        if (!nome) continue;

        const cpfDig = soDigitos(cpf);
        const celDig = soDigitos(celular);

        if (
          (cpfDig && existentesCpf.has(cpfDig)) ||
          (celDig && existentesCel.has(celDig))
        ) {
          ignorados++;
          continue;
        }

        await addDoc(collection(db, "clientes"), {
          ...criarFormularioVazio(),
          nome: nome || "",
          cpf: cpf || "",
          email: email || "",
          celular: celular || "",
          cidade: cidade || "Mamanguape",
          crmStatus: "Novo Lead",
          anamneseStatus: "Pendente",
          observacoes:
            status && status !== "Completo"
              ? `Importado CSV (${status})`
              : "Importado CSV",
          criadoEm: serverTimestamp(),
          atualizadoEm: serverTimestamp(),
        });

        if (cpfDig) existentesCpf.add(cpfDig);
        if (celDig) existentesCel.add(celDig);
        adicionados++;

        if (adicionados % 10 === 0 || i === linhas.length - 1) {
          setProgresso(`Importando: ${i}/${linhas.length - 1} (${adicionados} novos)`);
        }
      }

      alert(
        `Importação concluída!\n• ${adicionados} clientes adicionados\n• ${ignorados} já existiam (ignorados)`
      );
    } catch (err) {
      alert("Erro ao importar CSV: " + err.message);
    } finally {
      setImportando(false);
      setProgresso("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={processarCSV}
      />
      <button
        type="button"
        disabled={importando}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 disabled:opacity-60"
      >
        <Plus className="w-4 h-4" />
        {importando ? progresso || "Importando..." : "Importar CSV"}
      </button>
    </>
  );
}

// ==========================================
// BOTÃO: IMPORTAR PACOTES/VOUCHERS (CSV)
// ==========================================
function BotaoImportarPacotes({ clientesExistentes }) {
  const [importando, setImportando] = useState(false);
  const [progresso, setProgresso] = useState("");
  const inputRef = useRef(null);

  const soDigitos = (str) => (str || "").replace(/\D/g, "");
  const normNome = (str) =>
    (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();

  const processarCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportando(true);
    setProgresso("Lendo vouchers...");

    try {
      const texto = await file.text();
      const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (linhas.length < 2) {
        alert("Ficheiro CSV vazio ou sem dados.");
        return;
      }

      const sep = linhas[0].includes(";") ? ";" : ",";
      const porCpf = {};
      const porNome = {};
      clientesExistentes.forEach((c) => {
        const cpfD = soDigitos(c.cpf);
        const nm = normNome(c.nome);
        if (cpfD) {
          if (!porCpf[cpfD]) porCpf[cpfD] = [];
          porCpf[cpfD].push(c);
        }
        if (nm) {
          if (!porNome[nm]) porNome[nm] = [];
          porNome[nm].push(c);
        }
      });

      let atualizados = 0;
      let criados = 0;

      for (let i = 1; i < linhas.length; i++) {
        const cols = linhas[i]
          .split(new RegExp(`${sep}(?=(?:[^"]*"[^"]*")*[^"]*$)`, "g"))
          .map((v) => v.replace(/^"|"$/g, "").trim());

        const [clienteNome, cpf, produto, realStr, totalStr, , , validadeIso] = cols;
        if (!clienteNome) continue;

        const realizadasQtd = Math.max(0, Number(realStr) || 0);
        const totalQtd = Math.max(0, Number(totalStr) || 0);
        const cpfDig = soDigitos(cpf);
        const nomeNorm = normNome(clienteNome);

        const candidatos = (cpfDig && porCpf[cpfDig]) || porNome[nomeNorm] || [];
        const semPacote = candidatos.find(
          (c) => !c.contrato?.plano && !(Number(c.contrato?.numSessoes) > 0)
        );

        const sessoesIniciais = Array.from({ length: realizadasQtd }, (_, idx) => ({
          id: `imp-${Date.now()}-${i}-${idx}`,
          data: "",
          profissional: "Saldo Inicial (PDF)",
          regiao: produto || "Pacote Importado",
          pulsos: 0,
          potencia: "",
          observacao: "Importado do relatório de vouchers",
        }));

        const novoContrato = {
          ...criarContratoVazio(),
          plano: produto || "Pacote Importado",
          servicos: produto || "",
          numSessoes: totalQtd,
          validadeAte: validadeIso || "",
          dataContrato: new Date().toISOString().split("T")[0],
          clienteNovo: false,
        };

        if (semPacote) {
          await updateDoc(doc(db, "clientes", semPacote.id), {
            contrato: novoContrato,
            sessoesRealizadas: sessoesIniciais,
            atualizadoEm: serverTimestamp(),
          });
          semPacote.contrato = novoContrato;
          atualizados++;
        } else {
          const base = candidatos[0] || {};
          const docRef = await addDoc(collection(db, "clientes"), {
            ...criarFormularioVazio(),
            nome: base.nome || clienteNome,
            cpf: base.cpf || cpf || "",
            celular: base.celular || "",
            email: base.email || "",
            cidade: base.cidade || "Mamanguape",
            crmStatus: "Fechado",
            anamneseStatus: base.anamneseStatus || "Pendente",
            contrato: novoContrato,
            sessoesRealizadas: sessoesIniciais,
            observacoes: "Pacote importado via CSV (vouchers_limpo.csv)",
            criadoEm: serverTimestamp(),
            atualizadoEm: serverTimestamp(),
          });
          const novoObj = {
            id: docRef.id,
            nome: base.nome || clienteNome,
            cpf: base.cpf || cpf || "",
            contrato: novoContrato,
          };
          if (cpfDig) {
            if (!porCpf[cpfDig]) porCpf[cpfDig] = [];
            porCpf[cpfDig].push(novoObj);
          }
          if (nomeNorm) {
            if (!porNome[nomeNorm]) porNome[nomeNorm] = [];
            porNome[nomeNorm].push(novoObj);
          }
          criados++;
        }

        if (i % 10 === 0 || i === linhas.length - 1) {
          setProgresso(`Pacotes: ${i}/${linhas.length - 1}`);
        }
      }

      alert(
        `Importação de pacotes concluída!\n• ${atualizados} fichas atualizadas\n• ${criados} pacotes adicionais/novos criados`
      );
    } catch (err) {
      alert("Erro ao importar pacotes: " + err.message);
    } finally {
      setImportando(false);
      setProgresso("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={processarCSV}
      />
      <button
        type="button"
        disabled={importando}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-800 text-xs font-semibold hover:bg-indigo-100 disabled:opacity-60"
      >
        <Package className="w-4 h-4" />
        {importando ? progresso || "Importando..." : "Importar Pacotes (CSV)"}
      </button>
    </>
  );
}

// ==========================================
// VIEW: MÁQUINAS (SALA 1 E SALA 2 - PULSOS FIM DO MÊS)
// ==========================================
function ViewMaquinas({ registrosMaquinas = [] }) {
  const mesAtual = new Date().toISOString().slice(0, 7);
  const [mes, setMes] = useState(mesAtual);
  const [pulsosSala1, setPulsosSala1] = useState("");
  const [pulsosSala2, setPulsosSala2] = useState("");
  const [observacao, setObservacao] = useState("");
  const [salvando, setSalvando] = useState(false);

  const registrosOrdenados = useMemo(
    () =>
      [...registrosMaquinas].sort((a, b) =>
        (b.mes || "").localeCompare(a.mes || "")
      ),
    [registrosMaquinas]
  );

  const salvarLeitura = async (e) => {
    e.preventDefault();
    if (!mes || (pulsosSala1 === "" && pulsosSala2 === "")) return;
    setSalvando(true);
    try {
      const existente = registrosMaquinas.find((r) => r.mes === mes);
      const payload = {
        mes,
        pulsosSala1: Number(pulsosSala1) || 0,
        pulsosSala2: Number(pulsosSala2) || 0,
        observacao: observacao.trim(),
        atualizadoEm: serverTimestamp(),
      };
      if (existente) {
        await updateDoc(doc(db, "maquinas", existente.id), payload);
      } else {
        await addDoc(collection(db, "maquinas"), {
          ...payload,
          criadoEm: serverTimestamp(),
        });
      }
      setPulsosSala1("");
      setPulsosSala2("");
      setObservacao("");
      alert(`Leitura das máquinas de ${mes} salva com sucesso!`);
    } catch (err) {
      alert("Erro ao salvar leitura: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={salvarLeitura}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-sm"
      >
        <div>
          <h2 className="text-base font-bold text-teal-800">
            Registro Mensal de Pulsos das Máquinas
          </h2>
          <p className="text-xs text-slate-500">
            Informe no fim do mês a quantidade total de pulsos marcada no visor de cada máquina.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Mês de Referência *
            </label>
            <input
              type="month"
              required
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Máquina Sala 1 (pulsos) *
            </label>
            <input
              type="number"
              min="0"
              required
              placeholder="Ex.: 150240"
              value={pulsosSala1}
              onChange={(e) => setPulsosSala1(e.target.value)}
              className="w-full border border-teal-300 bg-teal-50/40 rounded-lg px-3 py-2 text-xs outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Máquina Sala 2 (pulsos) *
            </label>
            <input
              type="number"
              min="0"
              required
              placeholder="Ex.: 98450"
              value={pulsosSala2}
              onChange={(e) => setPulsosSala2(e.target.value)}
              className="w-full border border-amber-300 bg-amber-50/40 rounded-lg px-3 py-2 text-xs outline-none font-semibold"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Observação (opcional)
            </label>
            <input
              type="text"
              placeholder="Ex.: Troca de lâmpada, manutenção, etc."
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={salvando || !mes}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {salvando ? "Salvando..." : "Salvar Leitura do Mês"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 uppercase">
            Histórico Mensal de Pulsos
          </h3>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
              <th className="py-2.5 px-3">Mês</th>
              <th className="py-2.5 px-3 text-right">Máquina Sala 1</th>
              <th className="py-2.5 px-3 text-right">Gasto Sala 1</th>
              <th className="py-2.5 px-3 text-right">Máquina Sala 2</th>
              <th className="py-2.5 px-3 text-right">Gasto Sala 2</th>
              <th className="py-2.5 px-3">Observação</th>
              <th className="py-2.5 px-3 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {registrosOrdenados.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-slate-400">
                  Nenhuma leitura de máquina registrada ainda.
                </td>
              </tr>
            ) : (
              registrosOrdenados.map((r, idx) => {
                const anterior = registrosOrdenados[idx + 1];
                const gasto1 = anterior
                  ? (Number(r.pulsosSala1) || 0) - (Number(anterior.pulsosSala1) || 0)
                  : null;
                const gasto2 = anterior
                  ? (Number(r.pulsosSala2) || 0) - (Number(anterior.pulsosSala2) || 0)
                  : null;
                return (
                  <tr key={r.id}>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{r.mes}</td>
                    <td className="py-2.5 px-3 text-right font-semibold text-teal-800">
                      {Number(r.pulsosSala1 || 0).toLocaleString("pt-BR")}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {gasto1 !== null ? gasto1.toLocaleString("pt-BR") : "-"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-amber-800">
                      {Number(r.pulsosSala2 || 0).toLocaleString("pt-BR")}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {gasto2 !== null ? gasto2.toLocaleString("pt-BR") : "-"}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 italic">
                      {r.observacao || "-"}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          window.confirm(`Excluir leitura de ${r.mes}?`) &&
                          deleteDoc(doc(db, "maquinas", r.id))
                        }
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
  );
}

// ==========================================
// ABA: FICHA COMPLETA DO CLIENTE (RESUMO)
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
    const lista = relacionados.length > 0 ? relacionados : dados.nome ? [dados] : [];
    return lista
      .filter((c) => c.contrato && (c.contrato.plano || c.contrato.assinaturaContrato || Number(c.contrato.valorUnitario) > 0))
      .map((c) => {
        const ct = c.contrato || {};
        const numSessoes = Number(ct.numSessoes) || 0;
        const valorUnitario = Number(ct.valorUnitario) || 0;
        const desconto = Number(ct.desconto) || 0;
        const valorBruto = numSessoes * valorUnitario;
        const valorPago = Math.max(0, valorBruto - desconto);
        const sessoes = Array.isArray(c.sessoesRealizadas) ? c.sessoesRealizadas : [];
        return {
          id: c.id || "atual",
          nome: c.nome || dados.nome,
          plano: ct.plano || "Pacote sem nome",
          servicos: ct.servicos || "-",
          dataContrato: ct.dataContrato || "",
          validadeAte: ct.validadeAte || "",
          expirado: isPlanoExpirado(ct.validadeAte),
          assinado: Boolean(ct.assinaturaContrato),
          clienteNovo: ct.clienteNovo !== false,
          formaPagamento: ct.formaPagamento || "-",
          parcelas: Number(ct.parcelas) || 1,
          numSessoes,
          realizadas: sessoes.length,
          restantes: Math.max(0, numSessoes - sessoes.length),
          valorPago,
        };
      })
      .sort((a, b) => (b.dataContrato || "").localeCompare(a.dataContrato || ""));
  }, [dados, todosClientes, cpfAtual, celAtual]);

  const alertas = verificarAlertas(dados);
  const todasSessoes = Array.isArray(dados.sessoesRealizadas) ? dados.sessoesRealizadas : [];
  const totalCompradasGeral = contratosDoCliente.reduce((acc, i) => acc + i.numSessoes, 0);
  const totalRealizadasGeral = contratosDoCliente.reduce((acc, i) => acc + i.realizadas, 0);
  const totalRestantesGeral = Math.max(0, totalCompradasGeral - totalRealizadasGeral);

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

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-teal-800">Dados Pessoais</h3>
          {onAbrirAba && (
            <button type="button" onClick={() => onAbrirAba("anamnese")} className="text-xs font-semibold text-teal-700 hover:underline">
              Editar ficha
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
          <p><strong className="text-slate-500">Nome:</strong> {dados.nome || "-"}</p>
          <p><strong className="text-slate-500">CPF:</strong> {dados.cpf || "-"}</p>
          <p><strong className="text-slate-500">Celular:</strong> {dados.celular || "-"}</p>
          <p><strong className="text-slate-500">E-mail:</strong> {dados.email || "-"}</p>
          <p><strong className="text-slate-500">Nascimento:</strong> {formatarDataBR(dados.dataNasc)}</p>
          <p><strong className="text-slate-500">Profissão:</strong> {dados.profissao || "-"}</p>
          <p className="sm:col-span-2">
            <strong className="text-slate-500">Endereço:</strong>{" "}
            {[dados.endereco, dados.bairro, dados.cidade, dados.cep].filter(Boolean).join(", ") || "-"}
          </p>
        </div>
      </div>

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

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-teal-800">Contratos & Pacotes ({contratosDoCliente.length})</h3>
          {onAbrirAba && (
            <button type="button" onClick={() => onAbrirAba("contrato")} className="text-xs font-semibold text-teal-700 hover:underline">
              Abrir Contrato
            </button>
          )}
        </div>
        {contratosDoCliente.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">Nenhum contrato registrado ainda.</p>
        ) : (
          <div className="space-y-3">
            {contratosDoCliente.map((ct, idx) => (
              <div
                key={`${ct.id}-${idx}`}
                className={`border rounded-xl p-3 space-y-2 text-xs ${
                  ct.expirado ? "border-rose-300 bg-rose-50/70" : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{ct.plano}</p>
                    <p className="text-slate-600">{ct.servicos}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ct.expirado && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Vencido
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${ct.assinado ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"}`}>
                      {ct.assinado ? "Assinado ✓" : "Pendente"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-slate-200 text-slate-700">
                      {ct.clienteNovo ? "1ª Compra" : "Renovação"}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-200/70">
                  <div>
                    <p className="text-[10px] text-slate-500">Validade</p>
                    <p className={`font-semibold ${ct.expirado ? "text-rose-700" : "text-slate-700"}`}>
                      {formatarDataBR(ct.validadeAte)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Valor Pago</p>
                    <p className="font-bold text-teal-800">{formatarBRL(ct.valorPago)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Pagamento</p>
                    <p className="font-semibold text-slate-700">{ct.formaPagamento}{ct.parcelas > 1 ? ` (${ct.parcelas}x)` : ""}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Sessões</p>
                    <p className="font-bold text-slate-800">{ct.realizadas}/{ct.numSessoes} <span className="text-teal-700">({ct.restantes} rest.)</span></p>
                  </div>
                </div>
                {ct.id !== "atual" && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => prolongarValidadeNoFirebase(ct.id, ct.nome, ct.validadeAte)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 font-semibold hover:bg-amber-200"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" /> Prolongar Validade
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-teal-800">Histórico de Sessões ({todasSessoes.length})</h3>
        </div>
        {todasSessoes.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">Nenhuma sessão registrada ainda.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {todasSessoes.map((s) => (
              <div key={s.id} className="py-2">
                <p className="font-semibold text-slate-800">{s.data ? s.data.split("-").reverse().join("/") : "-"} • {s.regiao}</p>
                <p className="text-slate-500">
                  Técnica: {s.profissional} | Pulsos: {Number(s.pulsos) || 0}{s.potencia ? ` | Potência: ${s.potencia}` : ""}
                </p>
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
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${aba === idx ? "bg-teal-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nome Completo *</label>
                <input type="text" required value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Celular / WhatsApp *</label>
                <input type="tel" required value={dados.celular} onChange={(e) => setDados({ ...dados, celular: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Data de Nascimento</label>
                <input type="date" value={dados.dataNasc} onChange={(e) => setDados({ ...dados, dataNasc: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">CPF</label>
                <input type="text" value={dados.cpf} onChange={(e) => setDados({ ...dados, cpf: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Sexo</label>
                <select value={dados.sexo} onChange={(e) => setDados({ ...dados, sexo: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none">
                  <option value="F">Feminino (F)</option>
                  <option value="M">Masculino (M)</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label>
                <input type="email" value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Profissão</label>
                <input type="text" value={dados.profissao} onChange={(e) => setDados({ ...dados, profissao: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Endereço</label>
                <input type="text" value={dados.endereco} onChange={(e) => setDados({ ...dados, endereco: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Bairro</label>
                <input type="text" value={dados.bairro} onChange={(e) => setDados({ ...dados, bairro: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Cidade</label>
                  <input type="text" value={dados.cidade} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">CEP</label>
                  <input type="text" value={dados.cep} onChange={(e) => setDados({ ...dados, cep: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Como conheceu a Befree?</p>
              <div className="flex flex-wrap gap-2">
                {COMO_CONHECEU.map((opt) => (
                  <label key={opt} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border cursor-pointer ${(dados.comoConheceu || []).includes(opt) ? "bg-teal-50 border-teal-500 text-teal-800 font-medium" : "bg-white border-slate-200 text-slate-600"}`}>
                    <input type="checkbox" className="hidden" checked={(dados.comoConheceu || []).includes(opt)} onChange={() => toggleLista("comoConheceu", opt)} />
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
              <p className="text-xs font-semibold text-slate-700 mb-2">Como é a depilação com os métodos que você utiliza hoje?</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PROBLEMAS_DEPILACAO.map((opt) => (
                  <label key={opt} className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer ${(dados.problemasDepilacao || []).includes(opt) ? "bg-teal-50 border-teal-500 text-teal-900 font-medium" : "bg-white border-slate-200 text-slate-600"}`}>
                    <input type="checkbox" checked={(dados.problemasDepilacao || []).includes(opt)} onChange={() => toggleLista("problemasDepilacao", opt)} className="accent-teal-600" />
                    {opt}
                  </label>
                ))}
              </div>
              <input type="text" placeholder="Outro (especifique)" value={dados.problemasDepilacaoOutro} onChange={(e) => setDados({ ...dados, problemasDepilacaoOutro: e.target.value })} className="mt-2 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Exposição ao sol nos últimos 15 dias?</p>
                <div className="flex gap-3">
                  {["Sim", "Não"].map((v) => (
                    <button key={v} type="button" onClick={() => setDados({ ...dados, expostoSol15Dias: v })} className={`flex-1 py-2 rounded-lg text-sm font-medium border ${dados.expostoSol15Dias === v ? "bg-teal-600 text-white border-teal-600" : "bg-white text-slate-600 border-slate-300"}`}>{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Encontra-se bronzeado(a) atualmente?</p>
                <div className="flex gap-3">
                  {["Sim", "Não"].map((v) => (
                    <button key={v} type="button" onClick={() => setDados({ ...dados, bronzeadoAtualmente: v })} className={`flex-1 py-2 rounded-lg text-sm font-medium border ${dados.bronzeadoAtualmente === v ? "bg-teal-600 text-white border-teal-600" : "bg-white text-slate-600 border-slate-300"}`}>{v}</button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">Como sua pele reage ao sol?</p>
              <div className="space-y-2">
                {["A pele apresenta vermelhidão", "Após a vermelhidão, sua pele fica bronzeada", "Não apresento vermelhidão, apenas bronzeado (cor dourada)"].map((opt) => (
                  <label key={opt} className={`flex items-center gap-2.5 p-3 rounded-lg border text-xs cursor-pointer ${dados.reacaoSol === opt ? "bg-teal-50 border-teal-500 text-teal-900 font-medium" : "bg-white border-slate-200 text-slate-600"}`}>
                    <input type="radio" name="reacaoSol" checked={dados.reacaoSol === opt} onChange={() => setDados({ ...dados, reacaoSol: opt })} className="accent-teal-600" />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {aba === 2 && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">Assinale as opções que se aplicam ao seu histórico:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {HISTORICO_ATUAL.map((item) => {
                const marcado = (dados.historico || []).includes(item);
                const critico = ALERTAS_CRITICOS.includes(item);
                return (
                  <label key={item} className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer ${marcado ? (critico ? "bg-amber-50 border-amber-500 text-amber-900 font-semibold" : "bg-teal-50 border-teal-500 text-teal-900 font-medium") : "bg-white border-slate-200 text-slate-700"}`}>
                    <input type="checkbox" checked={marcado} onChange={() => toggleLista("historico", item)} className="accent-teal-600" />
                    <span className="flex-1">{item}</span>
                    {critico && marcado && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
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
                <div key={p.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-800">{p.label}</p>
                    <div className="flex gap-2 shrink-0">
                      {["Sim", "Não"].map((v) => (
                        <button key={v} type="button" onClick={() => setResposta(p.id, "valor", v)} className={`px-3.5 py-1 rounded-lg text-xs font-semibold border ${resp.valor === v ? (v === "Sim" && p.critica ? "bg-amber-600 text-white border-amber-600" : "bg-teal-600 text-white border-teal-600") : "bg-white text-slate-600 border-slate-300"}`}>{v}</button>
                      ))}
                    </div>
                  </div>
                  {resp.valor === "Sim" && (
                    <input type="text" placeholder="Especificar..." value={resp.especificar || ""} onChange={(e) => setResposta(p.id, "especificar", e.target.value)} className="w-full border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs outline-none" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {aba === 4 && (
          <div className="space-y-4">
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer">
              <input type="checkbox" checked={dados.confirmacao} onChange={(e) => setDados({ ...dados, confirmacao: e.target.checked })} className="mt-0.5 accent-teal-600" />
              <span className="text-xs text-teal-950 font-medium">Confirmo ter respondido ao presente questionário com total sinceridade.</span>
            </label>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Data</label>
              <input type="date" value={dados.dataAssinatura} onChange={(e) => setDados({ ...dados, dataAssinatura: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assinatura do cliente conforme RG</label>
              <SignaturePad value={dados.assinatura} onChange={(sig) => setDados({ ...dados, assinatura: sig })} />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex gap-2">
          {aba > 0 && (
            <button type="button" onClick={() => setAba(aba - 1)} className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50">
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
          )}
          {onCancel && !modoPublico && (
            <button type="button" onClick={onCancel} className="px-4 py-2.5 rounded-xl text-slate-500 text-sm hover:bg-slate-100">
              Cancelar
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {aba < 4 ? (
            <button type="button" onClick={() => setAba(aba + 1)} className="flex items-center gap-1 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 shadow-sm">
              Próximo <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" disabled={salvando || !dados.nome || !dados.celular} onClick={onSave} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 shadow-sm">
              <Save className="w-4 h-4" />
              {salvando ? "Salvando..." : modoPublico ? "Enviar Ficha de Anamnese" : "Salvar no CRM"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ABA: CONTRATO E PACOTE (16 CLÁUSULAS)
// ==========================================
function AbaContrato({ dados, setDados, onSave, salvando, pacotes = [] }) {
  const contrato = { ...criarContratoVazio(), ...(dados.contrato || {}) };
  const atualizarContrato = (campo, valor) => setDados({ ...dados, contrato: { ...contrato, [campo]: valor } });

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
        <h3 className="text-sm font-bold text-teal-800">Dados do Pacote (Preenchimento da Atendente)</h3>

        {pacotes.length > 0 && (
          <div className="bg-teal-50/70 border border-teal-200 rounded-lg p-3">
            <label className="block text-[11px] font-bold text-teal-800 mb-1">Usar Pacote Pronto (preenchimento automático)</label>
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
                <option key={p.id} value={p.id}>{p.nome} ({p.numSessoes} sessões • {formatarBRL(p.valorUnitario)}/sessão)</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Plano Contratado</label>
            <input type="text" placeholder="Ex.: Anual Pass 3" value={contrato.plano} onChange={(e) => atualizarContrato("plano", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Validade até</label>
            <input type="date" value={contrato.validadeAte} onChange={(e) => atualizarContrato("validadeAte", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Serviços / Regiões</label>
            <input type="text" placeholder="Ex.: Axila, virilha e perianal" value={contrato.servicos} onChange={(e) => atualizarContrato("servicos", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nº de Sessões</label>
            <input type="number" min="0" value={contrato.numSessoes} onChange={(e) => atualizarContrato("numSessoes", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Valor Unitário (R$)</label>
            <input type="number" step="0.01" min="0" value={contrato.valorUnitario} onChange={(e) => atualizarContrato("valorUnitario", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Desconto (R$)</label>
            <input type="number" step="0.01" min="0" value={contrato.desconto} onChange={(e) => atualizarContrato("desconto", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pagamento</label>
              <select value={contrato.formaPagamento} onChange={(e) => atualizarContrato("formaPagamento", e.target.value)} className="w-full border border-slate-300 rounded-lg px-2 py-2 text-sm outline-none">
                {FORMAS_PAGAMENTO.map((fp) => (
                  <option key={fp} value={fp}>{fp}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Parcelas</label>
              <input type="number" min="1" value={contrato.parcelas} onChange={(e) => atualizarContrato("parcelas", e.target.value)} className="w-full border border-slate-300 rounded-lg px-2 py-2 text-sm outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Data do Contrato / Venda</label>
            <input type="date" value={contrato.dataContrato} onChange={(e) => atualizarContrato("dataContrato", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nº Nota Fiscal (NF)</label>
            <input type="text" placeholder="Ex.: 000123" value={contrato.numeroNF || ""} onChange={(e) => atualizarContrato("numeroNF", e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none" />
          </div>
          <label className="flex items-center gap-2 sm:col-span-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 cursor-pointer">
            <input type="checkbox" checked={contrato.clienteNovo !== false} onChange={(e) => atualizarContrato("clienteNovo", e.target.checked)} className="accent-teal-600" />
            Primeira compra deste cliente (Cliente Novo)
          </label>
        </div>

        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div><p className="text-[11px] text-teal-800">Subtotal</p><p className="font-bold text-sm text-teal-950">{formatarBRL(subtotal)}</p></div>
          <div><p className="text-[11px] text-teal-800">Total Final</p><p className="font-bold text-sm text-teal-950">{formatarBRL(totalFinal)}</p></div>
          <div><p className="text-[11px] text-teal-800">Valor Parcela</p><p className="font-bold text-sm text-teal-950">{parcelas}x {formatarBRL(valorParcela)}</p></div>
          <div><p className="text-[11px] text-teal-800">Efetivo/Sessão</p><p className="font-bold text-sm text-teal-950">{formatarBRL(valorEfetivoSessao)}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-300 p-5 text-xs text-slate-800 space-y-3 leading-relaxed">
        <div className="text-center border-b pb-3">
          <h2 className="font-bold text-sm uppercase">Contrato de Prestação de Serviços Estéticos</h2>
          <p className="font-semibold text-teal-800">Depilação por Luz Intensa Pulsada (IPL)</p>
        </div>
        <p><strong>CONTRATADA:</strong> BEFREE DEPILAÇÃO A LASER LTDA, inscrita no CNPJ nº 69.239.904/0001-70, com sede na Av. Getúlio Vargas, nº 198, Centro, Mamanguape/PB, CEP 58280-000.</p>
        <p><strong>CONTRATANTE:</strong> {dados.nome || "________________"} — <strong>CPF:</strong> {dados.cpf || "________________"}<br /><strong>Endereço:</strong> {dados.endereco || "________________"} — <strong>Cidade:</strong> {dados.cidade || "Mamanguape"}<br /><strong>Telefone/WhatsApp:</strong> {dados.celular || "________________"} — <strong>E-mail:</strong> {dados.email || "________________"}</p>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
          <p className="font-bold text-center uppercase text-[11px] mb-1">Quadro-Resumo da Contratação</p>
          <p><strong>Plano:</strong> {contrato.plano || "-"} | <strong>Validade até:</strong> {formatarDataBR(contrato.validadeAte)}</p>
          <p><strong>Serviços:</strong> {contrato.servicos || "-"}</p>
          <p><strong>Nº de sessões:</strong> {numSessoes} | <strong>Unitário:</strong> {formatarBRL(valorUnitario)} | <strong>Desconto:</strong> {formatarBRL(desconto)}</p>
          <p><strong>Total:</strong> {formatarBRL(totalFinal)} | <strong>Pagamento:</strong> {contrato.formaPagamento} ({parcelas}x de {formatarBRL(valorParcela)})</p>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto border border-slate-200 rounded-lg p-4 bg-slate-50/60 text-[11px] text-slate-700">
          <p><strong>CLÁUSULA 1 - DO OBJETO -</strong> Prestação de serviços estéticos de depilação por luz intensa pulsada (IPL), nas regiões corporais expressamente indicadas no quadro-resumo, mediante agendamento prévio e observância dos protocolos técnicos e de segurança.</p>
          <p><strong>CLÁUSULA 2 – DO PREÇO E PAGAMENTO -</strong> O CONTRATANTE pagará o valor total indicado no quadro-resumo. Em caso de atraso: multa moratória de 2% e juros de 1% ao mês.</p>
          <p><strong>CLÁUSULA 3 – DA EXECUÇÃO -</strong> Sessões realizadas por profissionais habilitados, respeitando intervalos individuais conforme resposta ao tratamento.</p>
          <p><strong>CLÁUSULA 4 – DA ANAMNESE -</strong> O CONTRATANTE deverá informar todas as condições de saúde relevantes e atualizá-las sempre que houver alteração.</p>
          <p><strong>CLÁUSULA 5 - DOS RESULTADOS -</strong> A resposta à luz intensa pulsada varia conforme fatores individuais, não havendo garantia de eliminação total ou definitiva.</p>
          <p><strong>CLÁUSULA 6 – DOS CUIDADOS -</strong> Seguir as orientações pré e pós-sessão (evitar sol, usar protetor solar, evitar cera/pinça).</p>
          <p><strong>CLÁUSULA 7 - DOS RISCOS -</strong> Poderão ocorrer vermelhidão, sensibilidade, ardência, edema ou alterações temporárias de pigmentação.</p>
          <p><strong>CLÁUSULA 8 - DOS AGENDAMENTOS -</strong> Comunicar ausência com antecedência mínima de 24 horas sempre que possível.</p>
          <p><strong>CLÁUSULA 9 – DA VIGÊNCIA -</strong> Vigente até a conclusão das sessões contratadas ou validade do pacote.</p>
          <p><strong>CLÁUSULA 10 - DO CANCELAMENTO -</strong> Em caso de cancelamento, apura-se valor pago menos sessões realizadas. Havendo valor remanescente em dívida, aplica-se taxa de cancelamento de 30% sobre esse saldo.</p>
          <p><strong>CLÁUSULA 11 - DO ARREPENDIMENTO -</strong> Quando assinado fora do estabelecimento ou por meio eletrônico, prazo de 7 dias corridos (art. 49 do CDC).</p>
          <p><strong>CLÁUSULA 12 – DA LGPD -</strong> Dados tratados exclusivamente para execução do contrato, atendimento e obrigações legais (Lei nº 13.709/2018).</p>
          <p><strong>CLÁUSULA 13 - DO USO DE IMAGEM -</strong> Uso publicitário depende de autorização específica e independente.</p>
          <p><strong>CLÁUSULA 14 - DAS COMUNICAÇÕES -</strong> Comunicações realizadas pelos contatos informados pelo CONTRATANTE.</p>
          <p><strong>CLÁUSULA 15 - DAS DISPOSIÇÕES GERAIS -</strong> Alterações comerciais dependem de concordância expressa das partes.</p>
          <p><strong>CLÁUSULA 16 – DO FORO -</strong> Assegurado o foro legalmente competente, inclusive o de domicílio do consumidor.</p>
        </div>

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
                  dataHoraAssinatura: marcado ? contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR") : "",
                },
              });
            }}
            className="mt-0.5 accent-teal-600"
          />
          <span className="text-[11px] text-teal-950 font-medium leading-snug">
            Li integralmente e concordo com todos os termos, cláusulas e condições comerciais deste contrato.
            {contrato.dataHoraAssinatura && <span className="block text-teal-700 font-normal mt-0.5">Aceite registrado em: {contrato.dataHoraAssinatura}</span>}
          </span>
        </label>

        <div className="space-y-2">
          <p className="font-semibold text-xs text-slate-700">Assinatura do Contratante ({dados.nome || "Cliente"})</p>
          <SignaturePad value={contrato.assinaturaContrato} onChange={(sig) => atualizarContrato("assinaturaContrato", sig)} />
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50">
          <Printer className="w-4 h-4" /> Imprimir / PDF
        </button>
        <button type="button" disabled={salvando || !dados.nome || (Boolean(contrato.assinaturaContrato) && !contrato.aceiteTermos)} onClick={onSave} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50">
          <Save className="w-4 h-4" /> {salvando ? "Salvando..." : "Salvar Contrato"}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// ABA: SESSÕES DO CLIENTE (RESUMO POR PACOTE)
// ==========================================
function AbaSessoes({ dados, todosClientes = [] }) {
  const soDigitos = (str) => (str || "").replace(/\D/g, "");
  const cpfAtual = soDigitos(dados.cpf);
  const celAtual = soDigitos(dados.celular);

  const pacotesDoCliente = useMemo(() => {
    const relacionados = todosClientes.filter((c) => {
      if (dados.id && c.id === dados.id) return true;
      const cCpf = soDigitos(c.cpf);
      const cCel = soDigitos(c.celular);
      if (cpfAtual && cCpf && cpfAtual === cCpf) return true;
      if (celAtual && cCel && celAtual === cCel) return true;
      return false;
    });

    const lista = relacionados.length > 0 ? relacionados : dados.nome ? [dados] : [];
    return lista
      .filter(
        (c) =>
          c.contrato &&
          (c.contrato.plano ||
            c.contrato.assinaturaContrato ||
            Number(c.contrato.numSessoes) > 0)
      )
      .map((c) => {
        const compradas = Number(c.contrato?.numSessoes) || 0;
        const realizadas = Array.isArray(c.sessoesRealizadas)
          ? c.sessoesRealizadas.length
          : 0;
        const restantes = Math.max(0, compradas - realizadas);
        const progresso =
          compradas > 0
            ? Math.min(100, Math.round((realizadas / compradas) * 100))
            : 0;
        const validadeAte = c.contrato?.validadeAte || "";
        return {
          id: c.id || "atual",
          nome: c.nome || dados.nome,
          plano: c.contrato?.plano || "Pacote sem nome",
          servicos: c.contrato?.servicos || "-",
          validadeAte,
          expirado: isPlanoExpirado(validadeAte),
          compradas,
          realizadas,
          restantes,
          progresso,
        };
      });
  }, [dados, todosClientes, cpfAtual, celAtual]);

  if (pacotesDoCliente.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-400">
        Nenhum pacote contratado ainda para este cliente.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pacotesDoCliente.map((p, idx) => (
        <div
          key={`${p.id}-${idx}`}
          className={`bg-white rounded-xl border p-4 space-y-3 ${
            p.expirado ? "border-rose-300" : "border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-bold text-teal-800">{p.plano}</h3>
              <p className="text-xs text-slate-500">{p.servicos}</p>
              <p className={`text-[11px] font-semibold mt-0.5 ${p.expirado ? "text-rose-600" : "text-slate-600"}`}>
                Validade: {formatarDataBR(p.validadeAte)} {p.expirado ? "(VENCIDO — BLOQUEADO)" : ""}
              </p>
            </div>
            {p.id !== "atual" && (
              <button
                type="button"
                onClick={() => prolongarValidadeNoFirebase(p.id, p.nome, p.validadeAte)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-200"
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Prolongar Validade
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 text-center">
              <p className="text-[11px] text-slate-500">Compradas</p>
              <p className="text-2xl font-bold text-slate-800">{p.compradas}</p>
            </div>
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 text-center">
              <p className="text-[11px] text-slate-500">Realizadas</p>
              <p className="text-2xl font-bold text-teal-700">{p.realizadas}</p>
            </div>
            <div className="bg-teal-50 rounded-xl border border-teal-200 p-3 text-center">
              <p className="text-[11px] text-teal-800 font-semibold">Restantes</p>
              <p className="text-2xl font-bold text-teal-900">{p.restantes}</p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold text-slate-600">
              <span>Progresso</span>
              <span>
                {p.realizadas} de {p.compradas} ({p.progresso}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 transition-all"
                style={{ width: `${p.progresso}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// VIEW: REGISTRAR SESSÕES FEITAS (COM BLOQUEIO DE VALIDADE)
// ==========================================
function ViewRegistrarSessoes({ clientes, atendentes }) {
  const [clienteId, setClienteId] = useState("");
  const [buscaCli, setBuscaCli] = useState("");
  const [data, setData] = useState(new Date().toISOString().split("T")[0]);
  const [tecnica, setTecnica] = useState(atendentes[0]?.nome || "Sara (Gerente)");
  const [area, setArea] = useState("");
  const [pulsos, setPulsos] = useState("");
  const [potencia, setPotencia] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!tecnica && atendentes.length > 0) setTecnica(atendentes[0].nome);
  }, [atendentes, tecnica]);

  const clientesOrdenados = useMemo(() => {
    return [...clientes]
      .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"))
      .filter((c) => {
        if (!buscaCli.trim()) return true;
        return `${c.nome} ${c.celular} ${c.cpf}`.toLowerCase().includes(buscaCli.toLowerCase());
      });
  }, [clientes, buscaCli]);

  const clienteSelecionado = clientes.find((c) => c.id === clienteId);
  const validadeAtual = clienteSelecionado?.contrato?.validadeAte || "";
  const planoBloqueado = Boolean(clienteSelecionado) && isPlanoExpirado(validadeAtual);

  const selecionarCliente = (id) => {
    setClienteId(id);
    const enc = clientes.find((c) => c.id === id);
    if (enc) setArea(enc.contrato?.servicos || "");
  };

  const darBaixa = async (e) => {
    e.preventDefault();
    if (!clienteSelecionado || !data) return;
    if (isPlanoExpirado(clienteSelecionado.contrato?.validadeAte)) {
      alert(
        "Pacote vencido! A validade deste plano expirou. A gerente precisa prolongar a validade para liberar novas sessões."
      );
      return;
    }
    setSalvando(true);
    try {
      const realizadas = Array.isArray(clienteSelecionado.sessoesRealizadas)
        ? clienteSelecionado.sessoesRealizadas
        : [];
      const novaSessao = {
        id: Date.now().toString(),
        data,
        profissional: tecnica.trim() || "Não informada",
        regiao: area.trim() || "Não informada",
        pulsos: Number(pulsos) || 0,
        potencia: potencia.trim(),
        observacao: observacoes.trim(),
      };
      await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
        sessoesRealizadas: [novaSessao, ...realizadas],
        atualizadoEm: serverTimestamp(),
      });
      setPulsos("");
      setPotencia("");
      setObservacoes("");
      alert("Sessão registrada com sucesso!");
    } catch (err) {
      alert("Erro ao registrar sessão: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={darBaixa}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-sm"
      >
        <div>
          <h2 className="text-base font-bold text-teal-800">
            Registrar Sessão Feita
          </h2>
          <p className="text-xs text-slate-500">
            Dê baixa na sessão realizada para abater automaticamente do pacote do cliente e alimentar o relatório de pulsos por técnica.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2 space-y-2">
            <label className="block text-[11px] font-semibold text-slate-500">
              Buscar e Selecionar Cliente / Pacote *
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Digite o nome para filtrar a lista..."
                value={buscaCli}
                onChange={(e) => setBuscaCli(e.target.value)}
                className="w-full border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none"
              />
            </div>
            <select
              required
              value={clienteId}
              onChange={(e) => selecionarCliente(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            >
              <option value="">— Selecione o cliente —</option>
              {clientesOrdenados.map((c) => {
                const compradas = Number(c.contrato?.numSessoes) || 0;
                const feitas = Array.isArray(c.sessoesRealizadas)
                  ? c.sessoesRealizadas.length
                  : 0;
                const vencido = isPlanoExpirado(c.contrato?.validadeAte);
                return (
                  <option key={c.id} value={c.id}>
                    {vencido ? "[VENCIDO] " : ""}
                    {c.nome} — {c.contrato?.plano || "Sem pacote"} ({feitas}/{compradas})
                  </option>
                );
              })}
            </select>
          </div>

          {planoBloqueado && (
            <div className="sm:col-span-2 bg-rose-50 border border-rose-300 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-rose-900">
              <div className="flex items-start gap-2.5 text-xs">
                <Lock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Pacote Vencido — Cliente Trancado</p>
                  <p>
                    A validade deste plano expirou em{" "}
                    <strong>{formatarDataBR(validadeAtual)}</strong>. Não é possível registrar novas sessões até a gerente prolongar a validade.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  prolongarValidadeNoFirebase(
                    clienteSelecionado.id,
                    clienteSelecionado.nome,
                    validadeAtual
                  )
                }
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 shrink-0 shadow-sm"
              >
                <CalendarPlus className="w-4 h-4" /> Prolongar Validade (Gerente)
              </button>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Data *
            </label>
            <input
              type="date"
              required
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Técnica que fez *
            </label>
            {atendentes.length > 0 ? (
              <select
                value={tecnica}
                onChange={(e) => setTecnica(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
              >
                {atendentes.map((a) => (
                  <option key={a.id} value={a.nome}>
                    {a.nome}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                value={tecnica}
                onChange={(e) => setTecnica(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
              />
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Área Tratada *
            </label>
            <input
              type="text"
              required
              placeholder="Ex.: Axila, virilha e perianal"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Pulsos Gastos *
            </label>
            <input
              type="number"
              min="0"
              required
              placeholder="Ex.: 120"
              value={pulsos}
              onChange={(e) => setPulsos(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Potência (J)
            </label>
            <input
              type="text"
              placeholder="Ex.: 14 J"
              value={potencia}
              onChange={(e) => setPotencia(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Observações
            </label>
            <textarea
              rows={3}
              placeholder="Reação da pele, recomendações, etc."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={salvando || !clienteId || planoBloqueado}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {planoBloqueado ? <Lock className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {planoBloqueado
              ? "Bloqueado (Validade Expirada)"
              : salvando
              ? "Registrando..."
              : "Dar Baixa na Sessão"}
          </button>
        </div>
      </form>

      {clienteSelecionado && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase">
              Últimas sessões de {clienteSelecionado.nome}
            </h3>
            {validadeAtual && (
              <span
                className={`text-[11px] font-semibold ${
                  planoBloqueado ? "text-rose-600" : "text-teal-700"
                }`}
              >
                Validade: {formatarDataBR(validadeAtual)}
              </span>
            )}
          </div>
          {(clienteSelecionado.sessoesRealizadas || []).length === 0 ? (
            <p className="text-xs text-slate-400">Nenhuma sessão registrada ainda.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {clienteSelecionado.sessoesRealizadas.map((s) => (
                <div key={s.id} className="py-2">
                  <p className="font-semibold text-slate-800">
                    {s.data ? s.data.split("-").reverse().join("/") : "-"} •{" "}
                    {s.regiao}
                  </p>
                  <p className="text-slate-600">
                    Técnica: {s.profissional} | Pulsos: {Number(s.pulsos) || 0}{" "}
                    {s.potencia ? `| Potência: ${s.potencia}` : ""}
                  </p>
                  {s.observacao && (
                    <p className="text-slate-500 italic">{s.observacao}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
// ==========================================
// VIEW: AGENDA (4 COLUNAS + BUSCA + EDITAR + FECHAMENTO AO CONCLUIR)
// ==========================================
function ViewAgenda({ clientes, atendentes }) {
  const hoje = new Date().toISOString().split("T")[0];
  const mesAtual = hoje.slice(0, 7);
  const [modoVisao, setModoVisao] = useState("dia");
  const [dataFiltro, setDataFiltro] = useState(hoje);
  const [mesFiltro, setMesFiltro] = useState(mesAtual);
  const [agendamentos, setAgendamentos] = useState([]);
  const [salvando, setSalvando] = useState(false);

  // Estado de edição do agendamento
  const [editandoAgId, setEditandoAgId] = useState(null);

  const [sala, setSala] = useState("SALA 01");
  const [buscaCliente, setBuscaCliente] = useState("");
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
  const [clienteId, setClienteId] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [celular, setCelular] = useState("");
  const [data, setData] = useState(hoje);
  const [hora, setHora] = useState("08:00");
  const [horaFim, setHoraFim] = useState("08:30");
  const [regiao, setRegiao] = useState("");
  const [tecnica, setTecnica] = useState(atendentes[0]?.nome || "Sara (Gerente)");
  const [obs, setObs] = useState("");

  // Estado do modal de Fechamento (ao clicar em Concluído)
  const [agFechamento, setAgFechamento] = useState(null);
  const [fototipo, setFototipo] = useState("Fototipo III");
  const [procedimentosFech, setProcedimentosFech] = useState([]);
  const [obsFechamento, setObsFechamento] = useState("");
  const [salvandoFech, setSalvandoFech] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "agendamentos"), orderBy("data", "asc"));
    const unsub = onSnapshot(q, (snap) =>
      setAgendamentos(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, []);

  const sugestoesClientes = useMemo(() => {
    const termo = buscaCliente.trim().toLowerCase();
    if (!termo) return [];
    return [...clientes]
      .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"))
      .filter((c) => `${c.nome} ${c.celular} ${c.cpf}`.toLowerCase().includes(termo))
      .slice(0, 12);
  }, [clientes, buscaCliente]);

  const selecionarCliente = (cliente) => {
    setClienteId(cliente.id);
    setClienteNome(cliente.nome || "");
    setCelular(cliente.celular || "");
    setRegiao(cliente.contrato?.servicos || "");
    setBuscaCliente(cliente.nome || "");
    setMostrarSugestoes(false);
  };

  const limparFormulario = () => {
    setEditandoAgId(null);
    setClienteId("");
    setClienteNome("");
    setBuscaCliente("");
    setCelular("");
    setRegiao("");
    setObs("");
  };

  const iniciarEdicao = (a) => {
    setEditandoAgId(a.id);
    setSala(a.sala || "SALA 01");
    setClienteId(a.clienteId || "");
    setClienteNome(a.clienteNome || "");
    setBuscaCliente(a.clienteNome || "");
    setCelular(a.celular || "");
    setData(a.data || hoje);
    setHora(a.hora || "08:00");
    setHoraFim(a.horaFim || "08:30");
    setRegiao(a.regiao || "");
    setTecnica(a.tecnica || atendentes[0]?.nome || "Sara (Gerente)");
    setObs(a.observacao || "");
    setMostrarSugestoes(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const salvarAgendamento = async (e) => {
    e.preventDefault();
    if (!clienteNome.trim() || !data || !hora) return;
    setSalvando(true);
    try {
      const payload = {
        sala: sala || "SALA 01",
        clienteId: clienteId || null,
        clienteNome: clienteNome.trim(),
        celular: celular.trim(),
        data,
        hora,
        horaFim: horaFim || "",
        regiao: regiao.trim() || "Não informada",
        tecnica: tecnica.trim() || "Não informada",
        observacao: obs.trim(),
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
      limparFormulario();
      setDataFiltro(data);
      setMesFiltro(data.slice(0, 7));
    } catch (err) {
      alert("Erro ao salvar agendamento: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const abrirModalFechamento = (agendamento) => {
    const areasTexto = (agendamento.regiao || "").trim();
    const areasLista = areasTexto
      ? areasTexto
          .split(/[,;/]+|\s+e\s+/i)
          .map((s) => s.trim())
          .filter(Boolean)
      : ["Procedimento"];

    const fechAntigo = agendamento.fechamento || {};
    setFototipo(fechAntigo.fototipo || "Fototipo III");
    setObsFechamento(fechAntigo.observacao || "");

    if (Array.isArray(fechAntigo.procedimentos) && fechAntigo.procedimentos.length > 0) {
      setProcedimentosFech(fechAntigo.procedimentos);
    } else {
      setProcedimentosFech(
        areasLista.map((area) => ({
          area,
          tecnologia: "IPL",
          energia: "0",
          pulsos: "0",
          usarVoucher: true,
          desconto: "0",
        }))
      );
    }
    setAgFechamento(agendamento);
  };

  const alterarStatusAgendamento = (a, novoStatus) => {
    if (novoStatus === "Concluído") {
      abrirModalFechamento(a);
      return;
    }
    updateDoc(doc(db, "agendamentos", a.id), { status: novoStatus });
  };

  const atualizarProcFech = (idx, campo, valor) => {
    setProcedimentosFech((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    );
  };

  const clienteDoFechamento = useMemo(() => {
    if (!agFechamento) return null;
    if (agFechamento.clienteId) {
      return clientes.find((c) => c.id === agFechamento.clienteId) || null;
    }
    const nomeNorm = (agFechamento.clienteNome || "").trim().toLowerCase();
    return clientes.find((c) => (c.nome || "").trim().toLowerCase() === nomeNorm) || null;
  }, [agFechamento, clientes]);

  const salvarFechamento = async (e) => {
    e.preventDefault();
    if (!agFechamento) return;
    setSalvandoFech(true);
    try {
      const totalPulsos = procedimentosFech.reduce(
        (acc, p) => acc + (Number(p.pulsos) || 0),
        0
      );
      const qtdBaixaVoucher = procedimentosFech.filter((p) => p.usarVoucher).length;

      const fechamentoData = {
        fototipo,
        procedimentos: procedimentosFech,
        observacao: obsFechamento.trim(),
        totalPulsos,
        vouchersBaixados: qtdBaixaVoucher,
        registradoEm: new Date().toISOString(),
      };

      await updateDoc(doc(db, "agendamentos", agFechamento.id), {
        status: "Concluído",
        fechamento: fechamentoData,
        atualizadoEm: serverTimestamp(),
      });

      // Dá baixa em 1 sessão/voucher para CADA área marcada (ex.: 3 áreas = 3 vouchers)
      if (clienteDoFechamento && qtdBaixaVoucher > 0) {
        const realizadas = Array.isArray(clienteDoFechamento.sessoesRealizadas)
          ? clienteDoFechamento.sessoesRealizadas
          : [];

        const novasSessoes = procedimentosFech
          .filter((p) => p.usarVoucher)
          .map((p, idx) => ({
            id: `fech-${agFechamento.id}-${Date.now()}-${idx}`,
            data: agFechamento.data || hoje,
            profissional: agFechamento.tecnica || "Não informada",
            regiao: p.area,
            pulsos: Number(p.pulsos) || 0,
            potencia: `${p.tecnologia} ${p.energia || 0} J/cm²`,
            fototipo,
            observacao: obsFechamento.trim() || "Baixa por área via Agenda (Fechamento)",
          }));

        await updateDoc(doc(db, "clientes", clienteDoFechamento.id), {
          sessoesRealizadas: [...novasSessoes, ...realizadas],
          atualizadoEm: serverTimestamp(),
        });
      }

      setAgFechamento(null);
      alert(
        `Atendimento concluído!\n• ${qtdBaixaVoucher} voucher(s) / sessão(ões) abatido(s) do pacote.`
      );
    } catch (err) {
      alert("Erro ao salvar fechamento: " + err.message);
    } finally {
      setSalvandoFech(false);
    }
  };

  const mudarDia = (delta) => {
    const [a, m, d] = dataFiltro.split("-").map(Number);
    const dt = new Date(a, m - 1, d + delta);
    const iso = dt.toISOString().split("T")[0];
    setDataFiltro(iso);
    setData(iso);
    setMesFiltro(iso.slice(0, 7));
  };

  const diasDoMes = useMemo(() => {
    const [anoStr, mesStr] = mesFiltro.split("-");
    const ano = Number(anoStr);
    const mes = Number(mesStr) - 1;
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDias = new Date(ano, mes + 1, 0).getDate();
    const celulas = [];
    for (let i = 0; i < primeiroDiaSemana; i++) celulas.push(null);
    for (let d = 1; d <= totalDias; d++) {
      const diaStr = String(d).padStart(2, "0");
      const dataCompleta = `${anoStr}-${mesStr}-${diaStr}`;
      const diaSemana = new Date(ano, mes, d).getDay();
      celulas.push({
        dia: d,
        dataCompleta,
        ehDomingo: diaSemana === 0,
        itens: agendamentos
          .filter((a) => a.data === dataCompleta)
          .sort((a, b) => (a.hora || "").localeCompare(b.hora || "")),
      });
    }
    return celulas;
  }, [mesFiltro, agendamentos]);

  const listaDoDia = useMemo(
    () =>
      agendamentos
        .filter((a) => a.data === dataFiltro)
        .sort((a, b) => (a.hora || "").localeCompare(b.hora || "")),
    [agendamentos, dataFiltro]
  );

  const dataFormatadaExtenso = useMemo(() => {
    const [a, m, d] = dataFiltro.split("-").map(Number);
    const dt = new Date(a, m - 1, d);
    return dt.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [dataFiltro]);

  return (
    <div className="space-y-5">
      <form
        onSubmit={salvarAgendamento}
        className={`bg-white rounded-2xl border p-4 sm:p-5 space-y-3 shadow-sm ${
          editandoAgId ? "border-amber-400 ring-2 ring-amber-100" : "border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-teal-800">
            {editandoAgId ? "Editar Agendamento" : "Novo Agendamento"}
          </h2>
          {editandoAgId && (
            <button
              type="button"
              onClick={limparFormulario}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Cancelar edição
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Agenda / Sala *
            </label>
            <select
              value={sala}
              onChange={(e) => setSala(e.target.value)}
              className="w-full border border-teal-300 bg-teal-50/50 rounded-lg px-3 py-2 text-xs font-bold text-teal-900 outline-none"
            >
              {SALAS_AGENDA.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 relative">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Buscar Cliente por Nome (preenche automático)
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Digite o nome da cliente..."
                value={buscaCliente}
                onFocus={() => setMostrarSugestoes(true)}
                onChange={(e) => {
                  setBuscaCliente(e.target.value);
                  setClienteNome(e.target.value);
                  setMostrarSugestoes(true);
                }}
                className="w-full border border-slate-300 rounded-lg pl-8 pr-3 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            {mostrarSugestoes && sugestoesClientes.length > 0 && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                {sugestoesClientes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selecionarCliente(c)}
                    className="w-full text-left px-3 py-2 hover:bg-teal-50 text-xs flex justify-between gap-2"
                  >
                    <span className="font-semibold text-slate-800">{c.nome}</span>
                    <span className="text-slate-500">{c.celular}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Técnica
            </label>
            {atendentes.length > 0 ? (
              <select
                value={tecnica}
                onChange={(e) => setTecnica(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
              >
                {atendentes.map((a) => (
                  <option key={a.id} value={a.nome}>
                    {a.nome}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={tecnica}
                onChange={(e) => setTecnica(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
              />
            )}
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
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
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
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Data *
            </label>
            <input
              type="date"
              required
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Início *
              </label>
              <input
                type="time"
                required
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Fim
              </label>
              <input
                type="time"
                value={horaFim}
                onChange={(e) => setHoraFim(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2 py-2 text-xs outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Áreas / Regiões (separe por vírgula)
            </label>
            <input
              type="text"
              placeholder="Ex.: Axilas, Virilha, Perianal"
              value={regiao}
              onChange={(e) => setRegiao(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Observações
            </label>
            <input
              type="text"
              placeholder="Ex.: Procedimento depilação - Coxas 2 áreas"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          {editandoAgId && (
            <button
              type="button"
              onClick={limparFormulario}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={salvando || !clienteNome.trim()}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50"
          >
            {editandoAgId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {salvando
              ? "Salvando..."
              : editandoAgId
              ? "Salvar Alterações"
              : `Salvar em ${sala}`}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        {Object.entries(STATUS_AGENDAMENTO_CORES).map(([st, cls]) => (
          <span key={st} className={`px-2.5 py-1 rounded-full border ${cls}`}>
            {st}
          </span>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setModoVisao("dia")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
              modoVisao === "dia"
                ? "bg-white text-teal-800 shadow-sm"
                : "text-slate-600"
            }`}
          >
            Agenda Diária (4 Colunas)
          </button>
          <button
            type="button"
            onClick={() => setModoVisao("mes")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
              modoVisao === "mes"
                ? "bg-white text-teal-800 shadow-sm"
                : "text-slate-600"
            }`}
          >
            Ver por Mês
          </button>
        </div>

        {modoVisao === "mes" ? (
          <input
            type="month"
            value={mesFiltro}
            onChange={(e) => setMesFiltro(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs outline-none"
          />
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => mudarDia(-1)}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => mudarDia(1)}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDataFiltro(hoje)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Hoje
            </button>
          </div>
        )}
      </div>

      {modoVisao === "dia" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 capitalize">
              {dataFormatadaExtenso}
            </h3>
            <span className="text-xs text-slate-500 font-semibold">
              {listaDoDia.length} agendamento(s)
            </span>
          </div>

          <div className="min-w-[1040px]">
            <div className="grid grid-cols-[68px_1fr_1fr_1fr_1fr] border-b border-slate-200 bg-slate-100/70">
              <div className="p-2 text-center text-[11px] font-bold text-slate-500 border-r border-slate-200">
                Hora
              </div>
              {SALAS_AGENDA.map((nomeSala, idx) => (
                <div
                  key={nomeSala}
                  className={`p-2.5 text-center text-xs font-bold tracking-wide ${
                    idx < SALAS_AGENDA.length - 1 ? "border-r border-slate-200" : ""
                  } ${nomeSala.includes("ENCAIXES") ? "text-amber-900 bg-amber-50/50" : "text-teal-900"}`}
                >
                  {nomeSala}
                </div>
              ))}
            </div>

            <div className="divide-y divide-slate-200">
              {HORARIOS_GRADE.map((slot) => {
                const slotPrefix = slot.slice(0, 2);
                const ehCheia = slot.endsWith(":00");
                const daSala = (nomeSala) =>
                  listaDoDia.filter((a) => {
                    const s = a.sala || "SALA 01";
                    if (s !== nomeSala) return false;
                    const h = a.hora || "00:00";
                    if (ehCheia) {
                      return h.startsWith(`${slotPrefix}:`) && Number(h.slice(3, 5)) < 30;
                    }
                    return h.startsWith(`${slotPrefix}:`) && Number(h.slice(3, 5)) >= 30;
                  });

                return (
                  <div
                    key={slot}
                    className="grid grid-cols-[68px_1fr_1fr_1fr_1fr] min-h-[54px]"
                  >
                    <div className="p-2 text-right pr-2.5 text-[11px] font-semibold text-slate-500 border-r border-slate-200 bg-slate-50/50">
                      {slot}
                    </div>

                    {SALAS_AGENDA.map((nomeSala, idx) => {
                      const itensSala = daSala(nomeSala);
                      return (
                        <div
                          key={nomeSala}
                          className={`p-1.5 space-y-1.5 ${
                            idx < SALAS_AGENDA.length - 1 ? "border-r border-slate-200" : ""
                          } ${nomeSala.includes("ENCAIXES") ? "bg-amber-50/15" : "bg-white"}`}
                        >
                          {itensSala.map((a) => {
                            const statusAtual = a.status || "Agendado";
                            const corCard =
                              STATUS_AGENDAMENTO_CORES[statusAtual] ||
                              STATUS_AGENDAMENTO_CORES.Agendado;
                            const zap = formatarWhatsAppLink(
                              a.celular,
                              `Olá ${a.clienteNome}! Lembrete do seu horário na Befree Mamanguape (${a.sala || "SALA 01"}) em ${a.data
                                .split("-")
                                .reverse()
                                .join("/")} às ${a.hora} (${a.regiao}). Podemos confirmar?`
                            );
                            return (
                              <div
                                key={a.id}
                                className={`rounded-lg border p-2 text-[11px] space-y-0.5 shadow-sm ${corCard}`}
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <p className="font-bold leading-tight">
                                    {a.hora}
                                    {a.horaFim ? ` - ${a.horaFim}` : ""} • {a.tecnica}
                                  </p>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => iniciarEdicao(a)}
                                      className="p-0.5 rounded bg-white/80 text-slate-700 hover:bg-white"
                                      title="Editar agendamento"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    {zap && (
                                      <a
                                        href={zap}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-0.5 rounded bg-white/80 text-emerald-700 hover:bg-white"
                                        title="Confirmar no WhatsApp"
                                      >
                                        <MessageCircle className="w-3.5 h-3.5" />
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        window.confirm("Remover agendamento?") &&
                                        deleteDoc(doc(db, "agendamentos", a.id))
                                      }
                                      className="p-0.5 rounded bg-white/80 text-rose-700 hover:bg-white"
                                      title="Excluir"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                <p className="font-bold text-xs truncate">{a.clienteNome}</p>
                                {a.celular && <p className="opacity-80">{a.celular}</p>}
                                <p className="truncate">
                                  <strong>Áreas:</strong> {a.regiao}
                                </p>
                                {a.fechamento?.fototipo && (
                                  <p className="text-[10px] font-semibold">
                                    {a.fechamento.fototipo} • {a.fechamento.totalPulsos || 0} pulsos
                                  </p>
                                )}
                                {a.observacao && (
                                  <p className="italic opacity-90 truncate">
                                    <strong>Obs.:</strong> {a.observacao}
                                  </p>
                                )}
                                <div className="pt-1 flex gap-1">
                                  <select
                                    value={statusAtual}
                                    onChange={(e) => alterarStatusAgendamento(a, e.target.value)}
                                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-slate-300 bg-white/95 flex-1"
                                  >
                                    <option value="Agendado">Agendado</option>
                                    <option value="Confirmado">Confirmado</option>
                                    <option value="Concluído">Concluído</option>
                                    <option value="Faltou">Faltou</option>
                                    <option value="Cancelado">Cancelado</option>
                                  </select>
                                  {statusAtual === "Concluído" && (
                                    <button
                                      type="button"
                                      onClick={() => abrirModalFechamento(a)}
                                      className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/90 border border-teal-400 text-teal-900"
                                      title="Abrir Fechamento"
                                    >
                                      Fech.
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {modoVisao === "mes" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-sm space-y-2">
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold">
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((dia, i) => (
              <div
                key={dia}
                className={`py-1.5 rounded-lg ${
                  i === 0 ? "text-rose-600 bg-rose-50" : "text-slate-600"
                }`}
              >
                {dia}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {diasDoMes.map((celula, idx) => {
              if (!celula) return <div key={`vazio-${idx}`} className="min-h-[70px]" />;
              const ehHoje = celula.dataCompleta === hoje;
              return (
                <button
                  key={celula.dataCompleta}
                  type="button"
                  onClick={() => {
                    setDataFiltro(celula.dataCompleta);
                    setData(celula.dataCompleta);
                    setModoVisao("dia");
                  }}
                  className={`min-h-[72px] p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                    celula.ehDomingo
                      ? "bg-rose-50/70 border-rose-200 hover:bg-rose-100"
                      : ehHoje
                      ? "bg-teal-50 border-teal-400"
                      : "bg-slate-50/50 border-slate-200 hover:bg-teal-50/50"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-bold ${
                        celula.ehDomingo
                          ? "text-rose-600"
                          : ehHoje
                          ? "text-teal-800"
                          : "text-slate-700"
                      }`}
                    >
                      {celula.dia}
                    </span>
                    {celula.itens.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-bold">
                        {celula.itens.length}
                      </span>
                    )}
                  </div>
                  {celula.ehDomingo ? (
                    <span className="text-[9px] font-semibold text-rose-500">
                      Domingo
                    </span>
                  ) : (
                    <div className="space-y-0.5 truncate w-full">
                      {celula.itens.slice(0, 2).map((item) => (
                        <p
                          key={item.id}
                          className="text-[10px] text-slate-600 truncate"
                        >
                          {item.hora} {item.clienteNome.split(" ")[0]}
                        </p>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL DE FECHAMENTO (AO CLICAR EM CONCLUÍDO) */}
      {agFechamento && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-3 overflow-y-auto">
          <form
            onSubmit={salvarFechamento}
            className="bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-5 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-teal-800">
                  Fechamento do Atendimento
                </h3>
                <p className="text-xs text-slate-500">
                  {agFechamento.clienteNome} • {formatarDataBR(agFechamento.data)} às {agFechamento.hora}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAgFechamento(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Fototipo */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Fototipo
              </label>
              <select
                value={fototipo}
                onChange={(e) => setFototipo(e.target.value)}
                className="w-full sm:w-64 border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold outline-none bg-slate-50"
              >
                <option value="Fototipo I">Fototipo I</option>
                <option value="Fototipo II">Fototipo II</option>
                <option value="Fototipo III">Fototipo III</option>
                <option value="Fototipo IV">Fototipo IV</option>
                <option value="Fototipo V">Fototipo V</option>
                <option value="Fototipo VI">Fototipo VI</option>
              </select>
            </div>

            {/* Informações do Procedimento por Área */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase border-b border-slate-100 pb-1">
                Informações do Procedimento
              </h4>

              {procedimentosFech.map((proc, idx) => (
                <div
                  key={`${proc.area}-${idx}`}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 uppercase">
                      {proc.area}
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      {["IPL", "Laser"].map((tec) => (
                        <label key={tec} className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                          <input
                            type="radio"
                            name={`tec-${idx}`}
                            checked={proc.tecnologia === tec}
                            onChange={() => atualizarProcFech(idx, "tecnologia", tec)}
                            className="accent-teal-600"
                          />
                          {tec}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Energia (J/cm²)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={proc.energia}
                        onChange={(e) => atualizarProcFech(idx, "energia", e.target.value)}
                        className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Número de Pulsos
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={proc.pulsos}
                        onChange={(e) => atualizarProcFech(idx, "pulsos", e.target.value)}
                        className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Vouchers do Cliente & Baixa por Área */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1">
                <h4 className="text-xs font-bold text-slate-700 uppercase">
                  Vouchers do Cliente
                </h4>
                <span className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                  Baixa neste atendimento:{" "}
                  {procedimentosFech.filter((p) => p.usarVoucher).length} voucher(s)
                </span>
              </div>

              {clienteDoFechamento && Number(clienteDoFechamento.contrato?.numSessoes) > 0 ? (
                (() => {
                  const total = Number(clienteDoFechamento.contrato?.numSessoes) || 0;
                  const feitas = Array.isArray(clienteDoFechamento.sessoesRealizadas)
                    ? clienteDoFechamento.sessoesRealizadas.length
                    : 0;
                  const disponiveis = Math.max(0, total - feitas);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                          Disponível
                        </span>
                        <span className="font-semibold text-slate-800">
                          {clienteDoFechamento.contrato?.plano || "Pacote"} — ({feitas}/{total})
                        </span>
                      </div>
                      <span className="font-bold text-emerald-800">
                        Restam {disponiveis} voucher(s)
                      </span>
                    </div>
                  );
                })()
              ) : (
                <p className="text-xs text-slate-400">
                  Nenhum voucher/pacote vinculado automaticamente a este agendamento.
                </p>
              )}

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3">Área Feita</th>
                      <th className="py-2 px-3 text-center">Dar Baixa (1 Voucher)</th>
                      <th className="py-2 px-3">Desconto (R$)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {procedimentosFech.map((proc, idx) => (
                      <tr key={`pag-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-slate-800">{proc.area}</td>
                        <td className="py-2 px-3 text-center">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(proc.usarVoucher)}
                              onChange={(e) =>
                                atualizarProcFech(idx, "usarVoucher", e.target.checked)
                              }
                              className="accent-teal-600 w-4 h-4"
                            />
                            <span className="text-[11px] text-slate-600">
                              {proc.usarVoucher ? "Sim (1)" : "Não"}
                            </span>
                          </label>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={proc.desconto}
                            onChange={(e) =>
                              atualizarProcFech(idx, "desconto", e.target.value)
                            }
                            className="w-24 border border-slate-300 rounded px-2 py-1 text-xs outline-none"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Observações do Fechamento
              </label>
              <textarea
                rows={2}
                placeholder="Reação da pele, recomendações, etc."
                value={obsFechamento}
                onChange={(e) => setObsFechamento(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setAgFechamento(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvandoFech}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {salvandoFech ? "Salvando..." : "Salvar Fechamento e Concluir"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
// ==========================================
// VIEW: PACOTES E VALORES
// ==========================================
function ViewPacotes({ pacotes }) {
  const [nome, setNome] = useState("");
  const [servicos, setServicos] = useState("");
  const [numSessoes, setNumSessoes] = useState(12);
  const [valorUnitario, setValorUnitario] = useState("");
  const [descontoPadrao, setDescontoPadrao] = useState(0);
  const [salvando, setSalvando] = useState(false);

  const valorTotal = Math.max(0, (Number(numSessoes) || 0) * (Number(valorUnitario) || 0) - (Number(descontoPadrao) || 0));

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
      setNome(""); setServicos(""); setNumSessoes(12); setValorUnitario(""); setDescontoPadrao(0);
    } catch (err) {
      alert("Erro ao salvar pacote: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={salvarPacote} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-teal-800">Cadastrar Novo Pacote</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Nome do Pacote *</label><input type="text" required placeholder="Ex.: Anual Pass 3" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Regiões / Serviços</label><input type="text" placeholder="Ex.: Axila, virilha e perianal" value={servicos} onChange={(e) => setServicos(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Nº Sessões *</label><input type="number" min="1" required value={numSessoes} onChange={(e) => setNumSessoes(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
            <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Valor Unitário (R$) *</label><input type="number" step="0.01" min="0" required value={valorUnitario} onChange={(e) => setValorUnitario(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
            <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Desconto Padrão (R$)</label><input type="number" step="0.01" min="0" value={descontoPadrao} onChange={(e) => setDescontoPadrao(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          </div>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-600">Valor final: <strong className="text-teal-800">{formatarBRL(valorTotal)}</strong></p>
          <button type="submit" disabled={salvando || !nome.trim()} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
            <Plus className="w-4 h-4" /> {salvando ? "Salvando..." : "Salvar Pacote"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pacotes.length === 0 ? (
          <div className="sm:col-span-2 bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-400">Nenhum pacote cadastrado ainda.</div>
        ) : (
          pacotes.map((p) => {
            const final = Math.max(0, (Number(p.numSessoes) || 0) * (Number(p.valorUnitario) || 0) - (Number(p.descontoPadrao) || 0));
            return (
              <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3 shadow-sm">
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-slate-800 text-sm">{p.nome}</p>
                  <p className="text-slate-600">{p.servicos || "Regiões não informadas"}</p>
                  <p className="text-slate-500">{p.numSessoes}x {formatarBRL(p.valorUnitario)} = <strong className="text-teal-800">{formatarBRL(final)}</strong></p>
                </div>
                <button type="button" onClick={() => window.confirm(`Excluir "${p.nome}"?`) && deleteDoc(doc(db, "pacotes", p.id))} className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="w-4 h-4" /></button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ==========================================
// VIEW: ATENDENTES (CADASTRAR E ELIMINAR)
// ==========================================
function ViewAtendentes({ atendentes }) {
  const [nome, setNome] = useState("");
  const [funcao, setFuncao] = useState("Técnica");
  const [telefone, setTelefone] = useState("");
  const [ativo, setAtivo] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const salvarAtendente = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      await addDoc(collection(db, "atendentes"), {
        nome: nome.trim(),
        funcao: funcao.trim(),
        telefone: telefone.trim(),
        ativo,
        criadoEm: serverTimestamp(),
      });
      setNome(""); setFuncao("Técnica"); setTelefone(""); setAtivo(true);
    } catch (err) {
      alert("Erro ao cadastrar atendente: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={salvarAtendente} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-teal-800">Cadastrar Atendente / Técnica</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Nome Completo *</label><input type="text" required placeholder="Ex.: Sara" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Função</label>
            <select value={funcao} onChange={(e) => setFuncao(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none">
              <option value="Técnica">Técnica</option>
              <option value="Gerente">Gerente</option>
              <option value="Recepção">Recepção</option>
              <option value="Comercial">Comercial</option>
            </select>
          </div>
          <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Telefone / WhatsApp</label><input type="tel" placeholder="(83) 99999-9999" value={telefone} onChange={(e) => setTelefone(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} className="accent-teal-600" />
            Atendente Ativa
          </label>
          <button type="submit" disabled={salvando || !nome.trim()} className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
            <Plus className="w-4 h-4" /> {salvando ? "Salvando..." : "Salvar Atendente"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {atendentes.length === 0 ? (
          <div className="sm:col-span-2 bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-400">Nenhuma atendente cadastrada ainda.</div>
        ) : (
          atendentes.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3 shadow-sm">
              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-slate-800 text-sm">{a.nome}</p>
                <p className="text-slate-600">{a.funcao || "Equipe"} {a.telefone ? `• ${a.telefone}` : ""}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${a.ativo !== false ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-500"}`}>
                  {a.ativo !== false ? "Ativa" : "Inativa"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => updateDoc(doc(db, "atendentes", a.id), { ativo: a.ativo === false })} className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200">
                  {a.ativo !== false ? "Desativar" : "Ativar"}
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm(`Deseja eliminar a atendente "${a.nome}"?`) && deleteDoc(doc(db, "atendentes", a.id))}
                  className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                  title="Eliminar atendente"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ==========================================
// VIEW: CAIXA
// ==========================================
function ViewCaixa({ movimentacoes = [] }) {
  const mesAtual = new Date().toISOString().slice(0, 7);
  const hoje = new Date().toISOString().split("T")[0];
  const [mesFiltro, setMesFiltro] = useState(mesAtual);
  const [tipo, setTipo] = useState("Entrada");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("PIX");
  const [data, setData] = useState(hoje);
  const [salvando, setSalvando] = useState(false);

  const registrar = async (e) => {
    e.preventDefault();
    if (!descricao.trim() || !valor) return;
    setSalvando(true);
    try {
      await addDoc(collection(db, "caixa"), {
        tipo,
        descricao: descricao.trim(),
        valor: Number(valor) || 0,
        formaPagamento,
        data,
        criadoEm: serverTimestamp(),
      });
      setDescricao(""); setValor("");
    } catch (err) {
      alert("Erro ao registrar no caixa: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const filtradas = useMemo(
    () => movimentacoes.filter((m) => !mesFiltro || (m.data || "").startsWith(mesFiltro)).sort((a, b) => (b.data || "").localeCompare(a.data || "")),
    [movimentacoes, mesFiltro]
  );

  const entradas = filtradas.filter((m) => m.tipo === "Entrada").reduce((acc, m) => acc + (Number(m.valor) || 0), 0);
  const saidas = filtradas.filter((m) => m.tipo === "Saída").reduce((acc, m) => acc + (Number(m.valor) || 0), 0);
  const saldo = entradas - saidas;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4"><p className="text-xs text-slate-500">Entradas</p><p className="text-xl font-bold text-emerald-700 mt-0.5">{formatarBRL(entradas)}</p></div>
        <div className="bg-white rounded-xl border border-slate-200 p-4"><p className="text-xs text-slate-500">Saídas</p><p className="text-xl font-bold text-rose-600 mt-0.5">{formatarBRL(saidas)}</p></div>
        <div className={`rounded-xl border p-4 ${saldo >= 0 ? "bg-teal-50 border-teal-200" : "bg-rose-50 border-rose-200"}`}>
          <p className="text-xs font-semibold text-slate-700">Saldo do Mês</p>
          <p className={`text-xl font-bold mt-0.5 ${saldo >= 0 ? "text-teal-900" : "text-rose-700"}`}>{formatarBRL(saldo)}</p>
        </div>
      </div>

      <form onSubmit={registrar} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-teal-800">Lançamento no Caixa</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tipo</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none">
              <option value="Entrada">Entrada (+)</option>
              <option value="Saída">Saída (-)</option>
            </select>
          </div>
          <div className="sm:col-span-2"><label className="block text-[11px] font-semibold text-slate-500 mb-1">Descrição *</label><input type="text" required placeholder="Ex.: Pagamento pacote Maria / Conta de luz" value={descricao} onChange={(e) => setDescricao(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Valor (R$) *</label><input type="number" step="0.01" min="0" required value={valor} onChange={(e) => setValor(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Forma de Pagamento</label>
            <select value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none">
              {FORMAS_PAGAMENTO.map((fp) => (<option key={fp} value={fp}>{fp}</option>))}
            </select>
          </div>
          <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Data</label><input type="date" value={data} onChange={(e) => setData(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs outline-none" /></div>
          <div className="sm:col-span-2 flex items-end justify-end">
            <button type="submit" disabled={salvando || !descricao.trim() || !valor} className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50">
              <Plus className="w-4 h-4" /> {salvando ? "Lançando..." : "Registrar no Caixa"}
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-700 uppercase">Movimentações</h3>
          <input type="month" value={mesFiltro} onChange={(e) => setMesFiltro(e.target.value)} className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs outline-none bg-white" />
        </div>
        {filtradas.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-400">Nenhuma movimentação neste mês.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtradas.map((m) => (
              <div key={m.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-slate-800">{m.descricao}</p>
                  <p className="text-slate-500">{m.data ? m.data.split("-").reverse().join("/") : "-"} • {m.formaPagamento}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-bold text-sm ${m.tipo === "Entrada" ? "text-emerald-700" : "text-rose-600"}`}>
                    {m.tipo === "Entrada" ? "+" : "-"} {formatarBRL(m.valor)}
                  </span>
                  <button type="button" onClick={() => window.confirm("Excluir lançamento?") && deleteDoc(doc(db, "caixa", m.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="w-3.5 h-3.5" /></button>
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
// VIEW: CENTRAL DE RELATÓRIOS
// ==========================================
function ViewRelatorios({ clientes, atendentes = [] }) {
  const [subAba, setSubAba] = useState("vendas"); // "vendas" | "ativos" | "contratos" | "pulsos" | "novos"
  const mesAtual = new Date().toISOString().slice(0, 7);
  const [mesSelecionado, setMesSelecionado] = useState(mesAtual);
  const [tipoFiltro, setTipoFiltro] = useState("mes");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [filtroTecnica, setFiltroTecnica] = useState("Todas");
  const [notasEdit, setNotasEdit] = useState({});
  const [salvandoNF, setSalvandoNF] = useState({});

  const soDigitos = (str) => (str || "").replace(/\D/g, "");

  // Vendas Mensais (com edição de Número de Nota Fiscal)
    // Vendas Mensais reais (ignora vouchers antigos importados com valor R$ 0,00)
  const vendasDoMes = useMemo(() => {
    return clientes
      .filter((c) => {
        const ct = c.contrato || {};
        const bruto = (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0);
        const desconto = Number(ct.desconto) || 0;
        const valorPago = Math.max(0, bruto - desconto);
        // Mostra apenas vendas reais do mês (com valor > 0 ou contrato assinado)
        const ehVendaReal = valorPago > 0 || Boolean(ct.assinaturaContrato);
        if (!ehVendaReal || !ct.dataContrato) return false;
        return !mesSelecionado || ct.dataContrato.startsWith(mesSelecionado);
      })
      .map((c) => {
        const ct = c.contrato || {};
        const bruto = (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0);
        const desconto = Number(ct.desconto) || 0;
        return {
          id: c.id,
          nome: c.nome || "Sem nome",
          cpf: c.cpf || "-",
          plano: ct.plano || "Pacote",
          dataContrato: ct.dataContrato || "",
          valorBruto: bruto,
          desconto,
          valorPago: Math.max(0, bruto - desconto),
          formaPagamento: ct.formaPagamento || "-",
          parcelas: Number(ct.parcelas) || 1,
          numeroNF: ct.numeroNF || "",
        };
      })
      .sort((a, b) => b.dataContrato.localeCompare(a.dataContrato));
  }, [clientes, mesSelecionado]);
  const totaisVendas = useMemo(() => {
    const faturamento = vendasDoMes.reduce((acc, v) => acc + v.valorPago, 0);
    const emitidas = vendasDoMes.filter((v) => (v.numeroNF || "").trim() !== "").length;
    return {
      quantidade: vendasDoMes.length,
      faturamento,
      emitidas,
      pendentes: vendasDoMes.length - emitidas,
    };
  }, [vendasDoMes]);

  const salvarNotaFiscal = async (clienteId, valorAtual) => {
    const nf = (notasEdit[clienteId] !== undefined ? notasEdit[clienteId] : valorAtual || "").trim();
    setSalvandoNF((prev) => ({ ...prev, [clienteId]: true }));
    try {
      await updateDoc(doc(db, "clientes", clienteId), {
        "contrato.numeroNF": nf,
        atualizadoEm: serverTimestamp(),
      });
      setNotasEdit((prev) => {
        const next = { ...prev };
        delete next[clienteId];
        return next;
      });
    } catch (err) {
      alert("Erro ao salvar Nota Fiscal: " + err.message);
    } finally {
      setSalvandoNF((prev) => ({ ...prev, [clienteId]: false }));
    }
  };

  // Clientes com Planos Ativos (não vencidos e com sessões > 0 restantes)
  const planosAtivos = useMemo(() => {
    return clientes
      .map((c) => {
        const ct = c.contrato || {};
        const compradas = Number(ct.numSessoes) || 0;
        const realizadas = Array.isArray(c.sessoesRealizadas) ? c.sessoesRealizadas.length : 0;
        const restantes = Math.max(0, compradas - realizadas);
        const validadeAte = ct.validadeAte || "";
        const expirado = isPlanoExpirado(validadeAte);
        return {
          id: c.id,
          nome: c.nome || "Sem nome",
          celular: c.celular || "-",
          plano: ct.plano || "Pacote sem nome",
          compradas,
          realizadas,
          restantes,
          validadeAte,
          expirado,
        };
      })
      .filter((i) => i.compradas > 0 && i.restantes > 0 && !i.expirado)
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [clientes]);

  const totaisAtivos = useMemo(() => {
    return planosAtivos.reduce(
      (acc, i) => ({
        compradas: acc.compradas + i.compradas,
        realizadas: acc.realizadas + i.realizadas,
        restantes: acc.restantes + i.restantes,
      }),
      { compradas: 0, realizadas: 0, restantes: 0 }
    );
  }, [planosAtivos]);

  const contratosFiltrados = useMemo(() => {
    return clientes
      .filter((c) => Boolean(c.contrato?.assinaturaContrato))
      .map((c) => {
        const ct = c.contrato || {};
        const bruto = (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0);
        const desconto = Number(ct.desconto) || 0;
        return {
          id: c.id,
          nome: c.nome,
          dataContrato: ct.dataContrato || "",
          valorBruto: bruto,
          desconto,
          valorPago: Math.max(0, bruto - desconto),
          formaPagamento: ct.formaPagamento || "-",
          parcelas: Number(ct.parcelas) || 1,
        };
      })
      .filter((i) => {
        if (!i.dataContrato) return false;
        if (tipoFiltro === "mes") return !mesSelecionado || i.dataContrato.startsWith(mesSelecionado);
        if (dataInicio && i.dataContrato < dataInicio) return false;
        if (dataFim && i.dataContrato > dataFim) return false;
        return true;
      })
      .sort((a, b) => b.dataContrato.localeCompare(a.dataContrato));
  }, [clientes, tipoFiltro, mesSelecionado, dataInicio, dataFim]);

  const todasSessoes = useMemo(() => {
    const lista = [];
    clientes.forEach((c) => {
      (Array.isArray(c.sessoesRealizadas) ? c.sessoesRealizadas : []).forEach((s) => {
        if (!s.data) return;
        lista.push({
          id: `${c.id}-${s.id}`,
          data: s.data,
          cliente: c.nome || "Cliente",
          regiao: s.regiao || "-",
          pulsos: Number(s.pulsos) || 0,
          profissional: (s.profissional || "Não informado").trim(),
        });
      });
    });
    return lista.sort((a, b) => b.data.localeCompare(a.data));
  }, [clientes]);

  const tecnicasUnicas = useMemo(() => {
    const nomesAtendentes = atendentes.map((a) => (a.nome || "").trim()).filter(Boolean);
    const nomesSessoes = todasSessoes.map((s) => s.profissional).filter(Boolean);
    return ["Todas", ...Array.from(new Set([...nomesAtendentes, ...nomesSessoes])).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [todasSessoes, atendentes]);

  const sessoesFiltradas = useMemo(() => {
    return todasSessoes.filter((s) => (!mesSelecionado || s.data.startsWith(mesSelecionado)) && (filtroTecnica === "Todas" || s.profissional === filtroTecnica));
  }, [todasSessoes, mesSelecionado, filtroTecnica]);

  const resumoPorTecnica = useMemo(() => {
    const mapa = {};
    sessoesFiltradas.forEach((s) => {
      if (!mapa[s.profissional]) mapa[s.profissional] = { tecnica: s.profissional, sessoes: 0, pulsos: 0 };
      mapa[s.profissional].sessoes += 1;
      mapa[s.profissional].pulsos += s.pulsos;
    });
    return Object.values(mapa).sort((a, b) => b.sessoes - a.sessoes);
  }, [sessoesFiltradas]);

  const primeiraCompra = useMemo(() => {
    const mapa = {};
    clientes.forEach((c) => {
      const data = c.contrato?.dataContrato;
      if (!c.contrato?.assinaturaContrato || !data) return;
      [soDigitos(c.cpf) && `cpf:${soDigitos(c.cpf)}`, soDigitos(c.celular) && `cel:${soDigitos(c.celular)}`].filter(Boolean).forEach((k) => {
        if (!mapa[k] || data < mapa[k]) mapa[k] = data;
      });
    });
    return mapa;
  }, [clientes]);

  const novosClientes = useMemo(() => {
    const inicioMes = `${mesSelecionado}-01`;
    return clientes
      .filter((c) => {
        const ct = c.contrato || {};
        if (!ct.assinaturaContrato || !ct.dataContrato || !ct.dataContrato.startsWith(mesSelecionado)) return false;
        if (ct.clienteNovo === false) return false;
        const kCpf = soDigitos(c.cpf);
        const kCel = soDigitos(c.celular);
        if (kCpf && primeiraCompra[`cpf:${kCpf}`] < inicioMes) return false;
        if (kCel && primeiraCompra[`cel:${kCel}`] < inicioMes) return false;
        if ((c.sessoesRealizadas || []).some((s) => s.data && s.data < inicioMes)) return false;
        return true;
      })
      .map((c) => {
        const ct = c.contrato || {};
        const bruto = (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0);
        const desconto = Number(ct.desconto) || 0;
        return {
          id: c.id,
          nome: c.nome,
          plano: ct.plano || "-",
          dataContrato: ct.dataContrato,
          valorBruto: bruto,
          desconto,
          valorPago: Math.max(0, bruto - desconto),
          formaPagamento: ct.formaPagamento || "-",
        };
      });
  }, [clientes, mesSelecionado, primeiraCompra]);

  const exportarCSV = (cabecalho, linhas, nomeArquivo) => {
    const csv = "\uFEFF" + [cabecalho.join(";"), ...linhas.map((l) => l.join(";"))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nomeArquivo;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setSubAba("vendas")} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${subAba === "vendas" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            Vendas Mensais (NF)
          </button>
          <button type="button" onClick={() => setSubAba("ativos")} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${subAba === "ativos" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            Planos Ativos ({planosAtivos.length})
          </button>
          <button type="button" onClick={() => setSubAba("contratos")} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${subAba === "contratos" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            Contratos Assinados
          </button>
          <button type="button" onClick={() => setSubAba("pulsos")} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${subAba === "pulsos" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            Pulsos & Técnicas
          </button>
          <button type="button" onClick={() => setSubAba("novos")} className={`px-4 py-2 rounded-xl text-xs font-bold transition ${subAba === "novos" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
            Clientes Novos (1ª Compra)
          </button>
        </div>
        <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50">
          <Printer className="w-4 h-4" /> Imprimir / PDF
        </button>
      </div>

      {subAba !== "ativos" && (
        <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            {subAba === "contratos" && (
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                <button type="button" onClick={() => setTipoFiltro("mes")} className={`px-3 py-1 rounded-md text-xs font-semibold ${tipoFiltro === "mes" ? "bg-white text-teal-800 shadow-sm" : "text-slate-600"}`}>Mês</button>
                <button type="button" onClick={() => setTipoFiltro("periodo")} className={`px-3 py-1 rounded-md text-xs font-semibold ${tipoFiltro === "periodo" ? "bg-white text-teal-800 shadow-sm" : "text-slate-600"}`}>Datas</button>
              </div>
            )}

            {subAba === "contratos" && tipoFiltro === "periodo" ? (
              <>
                <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Início</label><input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs" /></div>
                <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Fim</label><input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs" /></div>
              </>
            ) : (
              <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Mês</label><input type="month" value={mesSelecionado} onChange={(e) => setMesSelecionado(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs" /></div>
            )}

            {subAba === "pulsos" && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Técnica</label>
                <select value={filtroTecnica} onChange={(e) => setFiltroTecnica(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs">
                  {tecnicasUnicas.map((t) => (<option key={t} value={t}>{t}</option>))}
                </select>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (subAba === "vendas") {
                exportarCSV(
                  ["Data", "Cliente", "CPF", "Plano", "Valor Pago", "Pagamento", "Nota Fiscal"],
                  vendasDoMes.map((v) => [
                    formatarDataBR(v.dataContrato),
                    `"${v.nome}"`,
                    `"${v.cpf}"`,
                    `"${v.plano}"`,
                    v.valorPago.toFixed(2).replace(".", ","),
                    `"${v.formaPagamento}${v.parcelas > 1 ? ` (${v.parcelas}x)` : ""}"`,
                    `"${v.numeroNF}"`,
                  ]),
                  `vendas-nf-${mesSelecionado}.csv`
                );
              } else if (subAba === "contratos") {
                exportarCSV(["Data", "Nome", "Valor Bruto", "Desconto", "Valor Pago", "Pagamento"], contratosFiltrados.map((i) => [i.dataContrato, `"${i.nome}"`, i.valorBruto.toFixed(2).replace(".", ","), i.desconto.toFixed(2).replace(".", ","), i.valorPago.toFixed(2).replace(".", ","), `"${i.formaPagamento}"`]), `contratos-${mesSelecionado}.csv`);
              } else if (subAba === "pulsos") {
                exportarCSV(["Data", "Cliente", "Area", "Pulsos", "Tecnica"], sessoesFiltradas.map((s) => [s.data, `"${s.cliente}"`, `"${s.regiao}"`, s.pulsos, `"${s.profissional}"`]), `pulsos-${mesSelecionado}.csv`);
              } else {
                exportarCSV(["Data", "Nome", "Plano", "Valor Bruto", "Desconto", "Valor Pago", "Pagamento"], novosClientes.map((i) => [i.dataContrato, `"${i.nome}"`, `"${i.plano}"`, i.valorBruto.toFixed(2).replace(".", ","), i.desconto.toFixed(2).replace(".", ","), i.valorPago.toFixed(2).replace(".", ","), `"${i.formaPagamento}"`]), `novos-clientes-${mesSelecionado}.csv`);
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            Exportar Excel (CSV)
          </button>
        </div>
      )}

      {/* SUB-ABA: VENDAS MENSAIS COM NOTA FISCAL EDITÁVEL */}
      {subAba === "vendas" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Vendas no Mês</p>
              <p className="text-xl font-bold text-slate-800">{totaisVendas.quantidade}</p>
            </div>
            <div className="bg-teal-50 rounded-xl border border-teal-200 p-3.5 text-center">
              <p className="text-[11px] text-teal-800 font-semibold">Faturamento Total</p>
              <p className="text-xl font-bold text-teal-900">{formatarBRL(totaisVendas.faturamento)}</p>
            </div>
            <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3.5 text-center">
              <p className="text-[11px] text-emerald-800 font-semibold">NF Emitidas</p>
              <p className="text-xl font-bold text-emerald-900">{totaisVendas.emitidas}</p>
            </div>
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-3.5 text-center">
              <p className="text-[11px] text-amber-800 font-semibold">NF Pendentes</p>
              <p className="text-xl font-bold text-amber-900">{totaisVendas.pendentes}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Cliente / CPF</th>
                  <th className="py-2.5 px-3">Plano</th>
                  <th className="py-2.5 px-3 text-right">Valor Pago</th>
                  <th className="py-2.5 px-3">Pagamento</th>
                  <th className="py-2.5 px-3">Nº Nota Fiscal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendasDoMes.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400">
                      Nenhuma venda encontrada para {mesSelecionado}.
                    </td>
                  </tr>
                ) : (
                  vendasDoMes.map((v) => {
                    const valorInput =
                      notasEdit[v.id] !== undefined ? notasEdit[v.id] : v.numeroNF;
                    const alterado =
                      notasEdit[v.id] !== undefined && notasEdit[v.id] !== v.numeroNF;
                    return (
                      <tr key={v.id}>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {formatarDataBR(v.dataContrato)}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-800">{v.nome}</p>
                          <p className="text-[11px] text-slate-500">{v.cpf}</p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">{v.plano}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-teal-800 whitespace-nowrap">
                          {formatarBRL(v.valorPago)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {v.formaPagamento}
                          {v.parcelas > 1 ? ` (${v.parcelas}x)` : ""}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5 min-w-[180px]">
                            <input
                              type="text"
                              placeholder="Ex.: 000123"
                              value={valorInput}
                              onChange={(e) =>
                                setNotasEdit((prev) => ({
                                  ...prev,
                                  [v.id]: e.target.value,
                                }))
                              }
                              className={`w-28 border rounded-lg px-2 py-1 text-xs outline-none ${
                                v.numeroNF
                                  ? "border-emerald-300 bg-emerald-50/40"
                                  : "border-slate-300 bg-white"
                              }`}
                            />
                            <button
                              type="button"
                              disabled={salvandoNF[v.id] || (!alterado && Boolean(v.numeroNF))}
                              onClick={() => salvarNotaFiscal(v.id, v.numeroNF)}
                              className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-700 disabled:opacity-40"
                            >
                              {salvandoNF[v.id] ? "..." : "Salvar"}
                            </button>
                          </div>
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

      {/* SUB-ABA: PLANOS ATIVOS */}
      {subAba === "ativos" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Planos Ativos</p>
              <p className="text-xl font-bold text-slate-800">{planosAtivos.length}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Total Compradas</p>
              <p className="text-xl font-bold text-slate-800">{totaisAtivos.compradas}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Total Realizadas</p>
              <p className="text-xl font-bold text-teal-700">{totaisAtivos.realizadas}</p>
            </div>
            <div className="bg-teal-50 rounded-xl border border-teal-200 p-3.5 text-center">
              <p className="text-[11px] text-teal-800 font-semibold">Total Restantes</p>
              <p className="text-xl font-bold text-teal-900">{totaisAtivos.restantes}</p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                exportarCSV(
                  ["Cliente", "Celular", "Plano", "Compradas", "Realizadas", "Restantes", "Validade"],
                  planosAtivos.map((p) => [
                    `"${p.nome}"`,
                    `"${p.celular}"`,
                    `"${p.plano}"`,
                    p.compradas,
                    p.realizadas,
                    p.restantes,
                    formatarDataBR(p.validadeAte),
                  ]),
                  `planos-ativos-${new Date().toISOString().split("T")[0]}.csv`
                )
              }
              className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              Exportar Excel (CSV)
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Plano</th>
                  <th className="py-2.5 px-3 text-center">Compradas</th>
                  <th className="py-2.5 px-3 text-center">Realizadas</th>
                  <th className="py-2.5 px-3 text-center">Restantes</th>
                  <th className="py-2.5 px-3">Validade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {planosAtivos.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400">
                      Nenhum cliente com plano ativo encontrado.
                    </td>
                  </tr>
                ) : (
                  planosAtivos.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-slate-800">{p.nome}</p>
                        <p className="text-[11px] text-slate-500">{p.celular}</p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{p.plano}</td>
                      <td className="py-2.5 px-3 text-center font-semibold">{p.compradas}</td>
                      <td className="py-2.5 px-3 text-center text-teal-700 font-semibold">{p.realizadas}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-900 font-bold border border-teal-200">
                          {p.restantes}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{formatarDataBR(p.validadeAte)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subAba === "contratos" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <th className="py-2.5 px-3">Data</th><th className="py-2.5 px-3">Nome</th><th className="py-2.5 px-3 text-right">Bruto</th><th className="py-2.5 px-3 text-right">Desconto</th><th className="py-2.5 px-3 text-right">Valor Pago</th><th className="py-2.5 px-3">Pagamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contratosFiltrados.length === 0 ? (
                <tr><td colSpan="6" className="py-8 text-center text-slate-400">Nenhum contrato encontrado.</td></tr>
              ) : (
                contratosFiltrados.map((i) => (
                  <tr key={i.id}><td className="py-2.5 px-3">{i.dataContrato.split("-").reverse().join("/")}</td><td className="py-2.5 px-3 font-semibold">{i.nome}</td><td className="py-2.5 px-3 text-right">{formatarBRL(i.valorBruto)}</td><td className="py-2.5 px-3 text-right text-amber-600">{formatarBRL(i.desconto)}</td><td className="py-2.5 px-3 text-right font-bold text-teal-800">{formatarBRL(i.valorPago)}</td><td className="py-2.5 px-3">{i.formaPagamento}{i.parcelas > 1 ? ` (${i.parcelas}x)` : ""}</td></tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {subAba === "pulsos" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase">Resumo por Técnica</div>
            <table className="w-full text-left text-xs">
              <thead><tr className="border-b border-slate-200 text-slate-600"><th className="py-2 px-3">Técnica</th><th className="py-2 px-3 text-right">Sessões</th><th className="py-2 px-3 text-right">Pulsos</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {resumoPorTecnica.length === 0 ? (<tr><td colSpan="3" className="py-5 text-center text-slate-400">Sem registros.</td></tr>) : resumoPorTecnica.map((r) => (<tr key={r.tecnica}><td className="py-2 px-3 font-semibold">{r.tecnica}</td><td className="py-2 px-3 text-right">{r.sessoes}</td><td className="py-2 px-3 text-right font-bold text-teal-800">{r.pulsos.toLocaleString("pt-BR")}</td></tr>))}
              </tbody>
            </table>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead><tr className="bg-slate-100 border-b border-slate-200 text-slate-600"><th className="py-2 px-3">Data</th><th className="py-2 px-3">Cliente</th><th className="py-2 px-3">Área</th><th className="py-2 px-3 text-right">Pulsos</th><th className="py-2 px-3">Técnica</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {sessoesFiltradas.length === 0 ? (<tr><td colSpan="5" className="py-6 text-center text-slate-400">Nenhuma sessão encontrada.</td></tr>) : sessoesFiltradas.map((s) => (<tr key={s.id}><td className="py-2 px-3">{s.data.split("-").reverse().join("/")}</td><td className="py-2 px-3 font-semibold">{s.cliente}</td><td className="py-2 px-3">{s.regiao}</td><td className="py-2 px-3 text-right font-bold text-teal-800">{s.pulsos}</td><td className="py-2 px-3">{s.profissional}</td></tr>))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subAba === "novos" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <th className="py-2.5 px-3">Data</th><th className="py-2.5 px-3">Nome</th><th className="py-2.5 px-3">Plano</th><th className="py-2.5 px-3 text-right">Bruto</th><th className="py-2.5 px-3 text-right">Desconto</th><th className="py-2.5 px-3 text-right">Valor Pago</th><th className="py-2.5 px-3">Pagamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {novosClientes.length === 0 ? (
                <tr><td colSpan="7" className="py-8 text-center text-slate-400">Nenhum cliente novo neste mês.</td></tr>
              ) : (
                novosClientes.map((i) => (
                  <tr key={i.id}><td className="py-2.5 px-3">{i.dataContrato.split("-").reverse().join("/")}</td><td className="py-2.5 px-3 font-semibold">{i.nome}</td><td className="py-2.5 px-3">{i.plano}</td><td className="py-2.5 px-3 text-right">{formatarBRL(i.valorBruto)}</td><td className="py-2.5 px-3 text-right text-amber-600">{formatarBRL(i.desconto)}</td><td className="py-2.5 px-3 text-right font-bold text-teal-800">{formatarBRL(i.valorPago)}</td><td className="py-2.5 px-3">{i.formaPagamento}</td></tr>
                ))
              )}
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
  const [modoCliente, setModoCliente] = useState(params.get("modo") === "cliente" || params.get("anamnese") === "publica");
  const [enviadoPublico, setEnviadoPublico] = useState(false);

  const [abaAtiva, setAbaAtiva] = useState("agenda");

  const [clientes, setClientes] = useState([]);
  const [pacotes, setPacotes] = useState([]);
  const [atendentes, setAtendentes] = useState([]);
  const [movimentacoesCaixa, setMovimentacoesCaixa] = useState([]);
  const [registrosMaquinas, setRegistrosMaquinas] = useState([]);

  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroAlerta, setFiltroAlerta] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [modalLinkAberto, setModalLinkAberto] = useState(false);
  const [abaModal, setAbaModal] = useState("ficha");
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin("");
    try { await signInWithEmailAndPassword(auth, emailLogin, senhaLogin); }
    catch { setErroLogin("E-mail ou senha incorretos."); }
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
      sessoesRealizadas: Array.isArray(cliente.sessoesRealizadas) ? cliente.sessoesRealizadas : [],
    });
    setAbaModal(abaInicial);
    setModalAberto(true);
  };

  const salvarCliente = async () => {
    if (!formDados.nome || !formDados.celular) return;
    setSalvando(true);
    try {
      const payload = { ...formDados, anamneseStatus: formDados.assinatura ? "Preenchida" : formDados.anamneseStatus, atualizadoEm: serverTimestamp() };
      if (editandoId) await updateDoc(doc(db, "clientes", editandoId), payload);
      else await addDoc(collection(db, "clientes"), { ...payload, criadoEm: serverTimestamp() });
      setModalAberto(false);
    } catch (err) {
      alert("Erro ao salvar: " + err.message);
    } finally {
      setSalvando(false);
    }
  };

  const salvarPublico = async () => {
    if (!formDados.nome || !formDados.celular) return;
    setSalvando(true);
    try {
      await addDoc(collection(db, "clientes"), { ...formDados, crmStatus: "Novo Lead", anamneseStatus: "Preenchida pelo Cliente", criadoEm: serverTimestamp(), atualizadoEm: serverTimestamp() });
      setEnviadoPublico(true);
    } catch { alert("Erro ao enviar ficha."); }
    finally { setSalvando(false); }
  };

  const linkPublico = `${window.location.origin}${window.location.pathname}?modo=cliente`;

  const clientesFiltrados = useMemo(() => {
    return clientes
      .filter((c) => {
        const texto = `${c.nome} ${c.cpf} ${c.celular} ${c.email}`.toLowerCase();
        return texto.includes(busca.toLowerCase()) && (filtroStatus === "Todos" || c.crmStatus === filtroStatus) && (!filtroAlerta || verificarAlertas(c).length > 0);
      })
      .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));
  }, [clientes, busca, filtroStatus, filtroAlerta]);

  if (modoCliente) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-teal-800">Befree • Mamanguape</h1>
            <p className="text-sm text-slate-600">Ficha de Anamnese Digital</p>
          </div>
          {enviadoPublico ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-3">
              <CheckCircle2 className="w-14 h-14 text-teal-600 mx-auto" />
              <h2 className="text-xl font-bold text-slate-800">Ficha enviada com sucesso!</h2>
              <button type="button" onClick={() => { setFormDados(criarFormularioVazio()); setEnviadoPublico(false); }} className="mt-4 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Preencher nova ficha</button>
            </div>
          ) : (
            <FormularioAnamnese dados={formDados} setDados={setFormDados} onSave={salvarPublico} salvando={salvando} modoPublico={true} />
          )}
          {user && (
            <button onClick={() => { setModoCliente(false); window.history.pushState({}, "", window.location.pathname); }} className="fixed bottom-4 right-4 flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg">
              <ArrowLeft className="w-4 h-4" /> Voltar ao CRM
            </button>
          )}
        </div>
      </div>
    );
  }

  if (carregandoAuth) return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">Carregando sistema Befree...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-slate-100 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white w-full max-w-sm rounded-2xl shadow-lg border border-slate-200 p-7 space-y-5">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-teal-800">Befree CRM</h1>
            <p className="text-xs text-slate-500 mt-1">Unidade Mamanguape • Acesso Restrito</p>
          </div>
          {erroLogin && <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg p-3">{erroLogin}</div>}
          <div className="space-y-3">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">E-mail</label><input type="email" required value={emailLogin} onChange={(e) => setEmailLogin(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">Senha</label><input type="password" required value={senhaLogin} onChange={(e) => setSenhaLogin(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none" /></div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm">Entrar no CRM</button>
        </form>
      </div>
    );
  }

  const navItems = [
    { id: "agenda", label: "Agenda", icon: Calendar },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "registrar_sessoes", label: "Registrar Sessões", icon: CheckCircle2 },
    { id: "pacotes", label: "Pacotes", icon: Package },
    { id: "atendentes", label: "Atendentes", icon: UserCog },
    { id: "maquinas", label: "Máquinas", icon: Cpu },
    { id: "caixa", label: "Caixa", icon: Wallet },
    { id: "relatorios", label: "Relatórios", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-teal-800 leading-tight">Befree • Mamanguape</h1>
              <p className="text-[11px] text-slate-500">Conectado como {user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <BotaoLimparSessoesPadrao clientesExistentes={clientes} />
              <BotaoImportarCSV clientesExistentes={clientes} />
              <BotaoImportarPacotes clientesExistentes={clientes} />
              <button onClick={() => setModalLinkAberto(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-800 text-xs font-semibold hover:bg-teal-100">
                <Link2 className="w-4 h-4" /> Link Público
              </button>
              <button onClick={abrirNovoCliente} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 shadow-sm">
                <Plus className="w-4 h-4" /> Novo Cliente
              </button>
              <button onClick={() => signOut(auth)} title="Sair" className="p-2 rounded-xl text-slate-500 hover:bg-slate-100">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="flex gap-1.5 overflow-x-auto pb-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setAbaAtiva(id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${abaAtiva === id ? "bg-teal-600 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5">
        {abaAtiva === "agenda" && <ViewAgenda clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "registrar_sessoes" && <ViewRegistrarSessoes clientes={clientes} atendentes={atendentes} />}
        {abaAtiva === "pacotes" && <ViewPacotes pacotes={pacotes} />}
        {abaAtiva === "atendentes" && <ViewAtendentes atendentes={atendentes} />}
        {abaAtiva === "maquinas" && <ViewMaquinas registrosMaquinas={registrosMaquinas} />}
        {abaAtiva === "caixa" && <ViewCaixa movimentacoes={movimentacoesCaixa} />}
        {abaAtiva === "relatorios" && <ViewRelatorios clientes={clientes} atendentes={atendentes} />}

        {abaAtiva === "clientes" && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-xl border border-slate-200 p-4"><p className="text-xs text-slate-500">Total de Clientes</p><p className="text-2xl font-bold text-slate-800">{clientes.length}</p></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><p className="text-xs text-slate-500">Anamneses Prontas</p><p className="text-2xl font-bold text-teal-700">{clientes.filter((c) => (c.anamneseStatus || "").includes("Preenchida")).length}</p></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><p className="text-xs text-slate-500">Alertas Clínicos</p><p className="text-2xl font-bold text-amber-600">{clientes.filter((c) => verificarAlertas(c).length > 0).length}</p></div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input type="text" placeholder="Buscar por nome, CPF, celular ou e-mail..." value={busca} onChange={(e) => setBusca(e.target.value)} className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-sm outline-none" />
              </div>
              <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none">
                <option value="Todos">Todos os status</option>
                {STATUS_CRM.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
              <button onClick={() => setFiltroAlerta(!filtroAlerta)} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border ${filtroAlerta ? "bg-amber-100 border-amber-400 text-amber-900" : "bg-white border-slate-300 text-slate-600"}`}>
                <ShieldAlert className="w-4 h-4" /> Alertas
              </button>
            </div>

            {clientesFiltrados.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">Nenhum cliente encontrado.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {clientesFiltrados.map((c) => {
                  const alertas = verificarAlertas(c);
                  const zap = formatarWhatsAppLink(c.celular, `Olá ${c.nome}, tudo bem? Aqui é da Befree Mamanguape!`);
                  const contratoAssinado = Boolean(c.contrato?.assinaturaContrato);
                  const numSessoes = Number(c.contrato?.numSessoes) || 0;
                  const feitas = Array.isArray(c.sessoesRealizadas) ? c.sessoesRealizadas.length : 0;
                  const validadeAte = c.contrato?.validadeAte || "";
                  const expirado = isPlanoExpirado(validadeAte);
                  return (
                    <div
                      key={c.id}
                      className={`bg-white rounded-2xl border p-4 shadow-sm space-y-3 transition ${
                        expirado ? "border-rose-300" : "border-slate-200 hover:border-teal-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-800 text-sm">{c.nome}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{c.celular} {c.cidade ? `• ${c.cidade}` : ""}</p>
                        </div>
                        <div className="flex flex-wrap gap-1 justify-end">
                          {expirado && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white flex items-center gap-1">
                              <Lock className="w-3 h-3" /> Vencido
                            </span>
                          )}
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200">{c.crmStatus || "Novo Lead"}</span>
                        </div>
                      </div>
                      {alertas.length > 0 && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-[11px] text-amber-900 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">{alertas.join(", ")}</span>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {c.anamneseStatus || "Pendente"}</span>
                          {contratoAssinado && <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">Contrato ✓</span>}
                          {numSessoes > 0 && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">{feitas}/{numSessoes} sessões</span>}
                          {validadeAte && (
                            <span className={`px-2 py-0.5 rounded-full font-semibold ${expirado ? "bg-rose-50 text-rose-700 border border-rose-200" : "bg-slate-100 text-slate-600"}`}>
                              Val.: {formatarDataBR(validadeAte)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {expirado && (
                            <button
                              type="button"
                              onClick={() => prolongarValidadeNoFirebase(c.id, c.nome, validadeAte)}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 hover:bg-amber-200 font-semibold text-[11px]"
                              title="Prolongar validade do pacote"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" /> Prolongar
                            </button>
                          )}
                          {zap && <a href={zap} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"><MessageCircle className="w-4 h-4" /></a>}
                          <button onClick={() => abrirEdicao(c, "sessoes")} className="px-2 py-1 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 font-semibold text-[11px]">Sessões</button>
                          <button onClick={() => abrirEdicao(c, "contrato")} className="px-2 py-1 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 font-semibold text-[11px]">Contrato</button>
                          <button onClick={() => abrirEdicao(c, "ficha")} className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"><Edit3 className="w-4 h-4" /></button>
                          <button onClick={() => window.confirm(`Excluir "${c.nome}"?`) && deleteDoc(doc(db, "clientes", c.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL CLIENTE */}
      {modalAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-slate-50 w-full max-w-3xl rounded-2xl shadow-xl border border-slate-200 max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">{editandoId ? "Cliente, Anamnese, Contrato & Sessões" : "Novo Cliente"}</h2>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600"><Printer className="w-4 h-4" /></button>
                <button onClick={() => setModalAberto(false)} className="p-2 rounded-lg hover:bg-slate-200 text-slate-600"><X className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Etapa</label><select value={formDados.crmStatus} onChange={(e) => setFormDados({ ...formDados, crmStatus: e.target.value })} className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs">{STATUS_CRM.map((s) => (<option key={s} value={s}>{s}</option>))}</select></div>
              <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Responsável</label><input type="text" value={formDados.responsavel} onChange={(e) => setFormDados({ ...formDados, responsavel: e.target.value })} className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs" /></div>
              <div><label className="block text-[11px] font-semibold text-slate-500 mb-1">Próximo Contato</label><input type="date" value={formDados.proximoContato} onChange={(e) => setFormDados({ ...formDados, proximoContato: e.target.value })} className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs" /></div>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
              {[["ficha", "Resumo"], ["anamnese", "Anamnese"], ["contrato", "Contrato & Pacote"], ["sessoes", `Sessões (${(formDados.sessoesRealizadas || []).length}/${formDados.contrato?.numSessoes || 0})`]].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setAbaModal(id)} className={`px-4 py-2 rounded-lg text-xs font-bold transition ${abaModal === id ? "bg-teal-600 text-white shadow-sm" : "bg-slate-200/70 text-slate-700 hover:bg-slate-200"}`}>{label}</button>
              ))}
            </div>

            {abaModal === "ficha" ? (
              <AbaFichaCompleta dados={formDados} todosClientes={clientes} onAbrirAba={(aba) => setAbaModal(aba)} />
            ) : abaModal === "anamnese" ? (
              <FormularioAnamnese dados={formDados} setDados={setFormDados} onSave={salvarCliente} salvando={salvando} onCancel={() => setModalAberto(false)} />
            ) : abaModal === "contrato" ? (
              <AbaContrato dados={formDados} setDados={setFormDados} onSave={salvarCliente} salvando={salvando} pacotes={pacotes} />
            ) : (
              <AbaSessoes dados={formDados} todosClientes={clientes} />
            )}
          </div>
        </div>
      )}

      {/* MODAL LINK PÚBLICO */}
      {modalLinkAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between"><h3 className="font-bold text-slate-800">Link Público de Anamnese</h3><button onClick={() => setModalLinkAberto(false)}><X className="w-5 h-5 text-slate-500" /></button></div>
            <div className="flex gap-2">
              <input type="text" readOnly value={linkPublico} className="flex-1 bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700" />
              <button onClick={() => { navigator.clipboard.writeText(linkPublico); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }} className="px-3 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> {copiado ? "Copiado!" : "Copiar"}</button>
            </div>
            <div className="flex gap-2 pt-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(`Olá! Para agilizar seu atendimento na Befree Mamanguape, preencha sua ficha de anamnese digital neste link: ${linkPublico}`)}`} target="_blank" rel="noreferrer" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold text-center flex items-center justify-center gap-1.5"><MessageCircle className="w-4 h-4" /> Enviar no WhatsApp</a>
              <button onClick={() => { setModalLinkAberto(false); setModoCliente(true); }} className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1.5"><Eye className="w-4 h-4" /> Testar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

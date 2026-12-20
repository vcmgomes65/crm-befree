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
  Lock,
  CalendarPlus,
  Send,
  BellRing,
  ShieldCheck,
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
const STATUS_AGENDAMENTO_CORES = {
  Agendado: "bg-sky-100 border-sky-300 text-sky-950",
  Confirmado: "bg-emerald-100 border-emerald-300 text-emerald-950",
  Concluído: "bg-teal-100 border-teal-400 text-teal-950",
  Faltou: "bg-amber-100 border-amber-400 text-amber-950",
  Cancelado: "bg-rose-100 border-rose-300 text-rose-950",
};

const soDigitos = (str) => (str || "").replace(/\D/g, "");
const criarContratoVazio = () => ({
  plano: "", validadeAte: "", servicos: "", numSessoes: 0, valorUnitario: 0,
  desconto: 0, formaPagamento: "PIX", parcelas: 1,
  dataContrato: new Date().toISOString().split("T")[0], numeroNF: "",
  assinaturaEmpresa: ASSINATURA_EMPRESA_SVG, assinaturaContrato: "",
  leuContratoIntegra: false, aceiteTermos: false, dataHoraAssinatura: "", clienteNovo: true,
});
const criarFormularioVazio = () => ({
  crmStatus: "Novo Lead", anamneseStatus: "Pendente", responsavel: "Sara (Gerente)",
  proximoContato: "", observacoes: "", nome: "", sexo: "F", dataNasc: "", cpf: "",
  email: "", celular: "", profissao: "", endereco: "", bairro: "", cidade: "Mamanguape",
  cep: "", comoConheceu: [], problemasDepilacao: [], problemasDepilacaoOutro: "",
  expostoSol15Dias: "", bronzeadoAtualmente: "", reacaoSol: "", historico: [],
  respostas: PERGUNTAS_CLINICAS.reduce((acc, p) => ({ ...acc, [p.id]: { valor: "", especificar: "" } }), {}),
  confirmacao: false, dataAssinatura: new Date().toISOString().split("T")[0],
  assinatura: "", contrato: criarContratoVazio(), sessoesRealizadas: [],
});

const formatarWhatsAppLink = (celular, mensagem = "") => {
  const digitos = soDigitos(celular);
  if (!digitos) return null;
  const numero = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
};
const formatarEmailLink = (email, assunto = "", corpo = "") =>
  email ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}` : null;
const formatarBRL = (val) => Number(val || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const isPlanoExpirado = (validadeAte) => Boolean(validadeAte) && validadeAte < new Date().toISOString().split("T")[0];
const formatarDataBR = (iso) => {
  if (!iso) return "-";
  const p = iso.split("-");
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
};
const somarDiasIso = (diasOffset) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + diasOffset);
  return dt.toISOString().split("T")[0];
};
const somarDiasBase = (dataBaseIso, dias) => {
  const hojeIso = new Date().toISOString().split("T")[0];
  const baseStr = dataBaseIso && dataBaseIso >= hojeIso ? dataBaseIso : hojeIso;
  const [ano, mes, dia] = baseStr.split("-").map(Number);
  const dt = new Date(ano, mes - 1, dia);
  dt.setDate(dt.getDate() + dias);
  return dt.toISOString().split("T")[0];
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
        <span>{disabled ? "Leia o contrato e marque o aceite para assinar" : "Assine acima"}</span>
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
  tituloBotao = "Salvar Contrato",
  somenteLeituraEAssinatura = false,
}) {
  const scrollRef = useRef(null);
  const [leuAteFim, setLeuAteFim] = useState(
    Boolean(contrato.leuContratoIntegra || contrato.assinaturaContrato)
  );
  const [copiadoLink, setCopiadoLink] = useState(false);

  const numSessoes = Number(contrato.numSessoes) || 0;
  const valorUnitario = Number(contrato.valorUnitario) || 0;
  const desconto = Number(contrato.desconto) || 0;
  const parcelas = Math.max(1, Number(contrato.parcelas) || 1);
  const subtotal = numSessoes * valorUnitario;
  const totalFinal = Math.max(0, subtotal - desconto);
  const valorParcela = totalFinal / parcelas;
  const podeAssinar = leuAteFim && Boolean(contrato.aceiteTermos);
  const linkContrato = cliente?.id
    ? `${window.location.origin}${window.location.pathname}?modo=contrato&clienteId=${cliente.id}`
    : "";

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

  const clausulasCompletas = [
    ["CLÁUSULA 1 - DO OBJETO", "O presente contrato tem por objeto a prestação de serviços estéticos de depilação por luz intensa pulsada (IPL), nas regiões corporais expressamente indicadas no quadro-resumo, mediante agendamento prévio e observância dos protocolos técnicos e de segurança da CONTRATADA."],
    ["CLÁUSULA 2 – DO PREÇO E PAGAMENTO", "O CONTRATANTE pagará o valor total indicado no quadro-resumo, na forma e parcelamento acordados. Em caso de atraso no pagamento, incidirão multa moratória de 2% (dois por cento) e juros de mora de 1% (um por cento) ao mês, sem prejuízo das medidas de cobrança cabíveis."],
    ["CLÁUSULA 3 – DA EXECUÇÃO", "As sessões serão realizadas por profissionais habilitados, respeitando intervalos biológicos e individuais conforme a resposta da pele ao tratamento."],
    ["CLÁUSULA 4 – DA ANAMNESE", "O CONTRATANTE declara ter respondido à ficha de anamnese com veracidade e obriga-se a informar previamente quaisquer alterações de saúde, uso de medicamentos, gravidez, bronzeamento ou exposição solar."],
    ["CLÁUSULA 5 - DOS RESULTADOS", "A resposta à luz intensa pulsada varia conforme fatores hormonais, genéticos, fototipo e aderência ao protocolo, não havendo promessa de eliminação total ou definitiva de 100% dos pelos."],
    ["CLÁUSULA 6 – DOS CUIDADOS", "O CONTRATANTE compromete-se a seguir todas as orientações pré e pós-sessão, incluindo evitar exposição solar direta, utilizar filtro solar, não arrancar pelos pela raiz (cera/pinça) durante o tratamento e comunicar intercorrências."],
    ["CLÁUSULA 7 - DOS RISCOS", "Poderão ocorrer reações transitórias esperadas, como vermelhidão, ardência leve, edema perifolicular, sensibilidade ou alterações temporárias de pigmentação."],
    ["CLÁUSULA 8 - DOS AGENDAMENTOS", "Eventuais remarcações ou cancelamentos de horário deverão ser comunicados com antecedência mínima de 24 (vinte e quatro) horas."],
    ["CLÁUSULA 9 – DA VIGÊNCIA", "Este contrato vigora desde a sua assinatura até a conclusão das sessões contratadas ou o término do prazo de validade indicado no quadro-resumo."],
    ["CLÁUSULA 10 - DO CANCELAMENTO", "Em caso de cancelamento antecipado, apurar-se-á o valor efetivamente pago deduzindo-se as sessões já realizadas e eventuais encargos. Havendo saldo remanescente em aberto, aplica-se multa rescisória de 30% sobre o saldo."],
    ["CLÁUSULA 11 - DO ARREPENDIMENTO", "Quando a contratação ocorrer fora do estabelecimento comercial ou por meio eletrônico, aplica-se o prazo legal de 7 (sete) dias corridos para arrependimento, nos termos do art. 49 do Código de Defesa do Consumidor."],
    ["CLÁUSULA 12 – DA LGPD", "Os dados pessoais e sensíveis serão tratados exclusivamente para execução deste contrato, segurança clínica, atendimento e cumprimento de obrigações legais, nos termos da Lei nº 13.709/2018."],
    ["CLÁUSULA 13 - DO USO DE IMAGEM", "A utilização de fotografias ou vídeos para fins publicitários depende de autorização expressa, específica e apartada do CONTRATANTE."],
    ["CLÁUSULA 14 - DAS COMUNICAÇÕES", "As comunicações referentes a agendamentos, confirmações e avisos contratuais serão válidas quando enviadas ao WhatsApp, telefone ou e-mail informados pelo CONTRATANTE."],
    ["CLÁUSULA 15 - DAS DISPOSIÇÕES GERAIS", "Qualquer alteração comercial, prorrogação de validade ou transferência de sessões deverá ser formalizada por escrito ou registro eletrônico equivalente."],
    ["CLÁUSULA 16 – DO FORO", "Fica assegurado o foro legalmente competente para dirimir quaisquer dúvidas oriundas deste contrato, inclusive o foro de domicílio do consumidor."],
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-300 p-5 sm:p-7 text-xs text-slate-800 space-y-5 shadow-sm print:border-0 print:shadow-none">
      <div className="text-center border-b pb-4">
        <h2 className="font-bold text-base uppercase">Contrato de Prestação de Serviços Estéticos</h2>
        <p className="font-semibold text-teal-800 text-sm">
          Depilação por Luz Intensa Pulsada (IPL) — Texto Integral
        </p>
      </div>

      <p>
        <strong>CONTRATADA:</strong> BEFREE DEPILAÇÃO A LASER LTDA, CNPJ nº 69.239.904/0001-70, Av. Getúlio Vargas, nº 198, Centro, Mamanguape/PB.
        <br />
        <strong>CONTRATANTE:</strong> {cliente?.nome || "________________"} — <strong>CPF:</strong> {cliente?.cpf || "________________"} — <strong>Tel.:</strong> {cliente?.celular || "________________"} — <strong>E-mail:</strong> {cliente?.email || "________________"}
      </p>

      <div className="bg-slate-50 border rounded-xl p-4 space-y-1">
        <p>
          <strong>Plano:</strong> {contrato.plano || "-"} | <strong>Data:</strong> {formatarDataBR(contrato.dataContrato)} | <strong>Validade:</strong> {formatarDataBR(contrato.validadeAte)} | <strong>Sessões:</strong> {numSessoes}
        </p>
        <p><strong>Serviços:</strong> {contrato.servicos || "-"}</p>
        <p>
          <strong>Subtotal:</strong> {formatarBRL(subtotal)} | <strong>Desconto:</strong> {formatarBRL(desconto)} | <strong>Total:</strong> {formatarBRL(totalFinal)} | <strong>Pagamento:</strong> {contrato.formaPagamento} ({parcelas}x de {formatarBRL(valorParcela)})
        </p>
      </div>

      <div
        ref={scrollRef}
        onScroll={() => {
          const el = scrollRef.current;
          if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 18) {
            setLeuAteFim(true);
            onChangeContrato?.("leuContratoIntegra", true);
          }
        }}
        className="space-y-2.5 border rounded-xl p-4 bg-slate-50/60 text-[11.5px] leading-relaxed print:border-0 print:p-0"
      >
        {clausulasCompletas.map(([titulo, texto]) => (
          <p key={titulo}>
            <strong>{titulo} -</strong> {texto}
          </p>
        ))}
      </div>

      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer print:hidden">
        <input
          type="checkbox"
          checked={Boolean(contrato.aceiteTermos)}
          onChange={(e) => {
            const marcado = e.target.checked;
            if (marcado) setLeuAteFim(true);
            onChangeContrato?.("leuContratoIntegra", true);
            onChangeContrato?.("aceiteTermos", marcado);
            onChangeContrato?.(
              "dataHoraAssinatura",
              marcado ? contrato.dataHoraAssinatura || new Date().toLocaleString("pt-BR") : ""
            );
          }}
          className="mt-0.5 accent-teal-600"
        />
        <span className="text-[11px] text-teal-950 font-medium">
          Li integralmente as 16 cláusulas deste contrato e concordo com os termos.
        </span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border rounded-xl p-3 bg-slate-50 space-y-2">
          <p className="font-semibold text-xs">Assinatura da Empresa (Fixa)</p>
          <img
            src={contrato.assinaturaEmpresa || ASSINATURA_EMPRESA_SVG}
            alt="Assinatura Befree"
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
            <a
              href={formatarWhatsAppLink(
                cliente.celular,
                `Olá ${cliente.nome}! Segue o contrato completo da Befree Mamanguape para leitura na íntegra e assinatura:\n${linkContrato}`
              )}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" /> 1. Enviar p/ Assinar (WhatsApp)
            </a>
          )}

          {contrato.assinaturaContrato && cliente?.celular && (
            <a
              href={formatarWhatsAppLink(
                cliente.celular,
                `Olá ${cliente.nome}! Contrato assinado:\n\n${textoAssinado}`
              )}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" /> 2. WhatsApp Assinado
            </a>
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
        setContrato({
          ...criarContratoVazio(),
          ...(data.contrato || {}),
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
              await updateDoc(doc(db, "clientes", clienteId), {
                contrato: atualizado,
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
  const clienteSelecionado = clientes.find((c) => c.id === clienteId) || null;

  useEffect(() => {
    if (!clienteSelecionado && clientes.length > 0) setClienteId(clientes[0].id);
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

  const atualizarContrato = (k, v) => setContrato((p) => ({ ...p, [k]: v }));

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border p-4 sm:p-5 space-y-3 shadow-sm print:hidden">
        <h2 className="text-base font-bold text-teal-800">Contrato e Venda</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            placeholder="Buscar cliente..."
            value={buscaCli}
            onChange={(e) => setBuscaCli(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className="border rounded-lg px-3 py-2"
          >
            {clientesFiltrados.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} {c.cpf ? `• ${c.cpf}` : ""}
              </option>
            ))}
          </select>
        </div>
        {pacotes.length > 0 && (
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
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            placeholder="Plano"
            value={contrato.plano}
            onChange={(e) => atualizarContrato("plano", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="date"
            value={contrato.dataContrato}
            onChange={(e) => atualizarContrato("dataContrato", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="date"
            value={contrato.validadeAte}
            onChange={(e) => atualizarContrato("validadeAte", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            placeholder="Serviços / Regiões"
            value={contrato.servicos}
            onChange={(e) => atualizarContrato("servicos", e.target.value)}
            className="sm:col-span-3 border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            min="0"
            placeholder="Nº Sessões"
            value={contrato.numSessoes}
            onChange={(e) => atualizarContrato("numSessoes", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Valor Unitário"
            value={contrato.valorUnitario}
            onChange={(e) => atualizarContrato("valorUnitario", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Desconto"
            value={contrato.desconto}
            onChange={(e) => atualizarContrato("desconto", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <select
            value={contrato.formaPagamento}
            onChange={(e) => atualizarContrato("formaPagamento", e.target.value)}
            className="border rounded-lg px-3 py-2"
          >
            {FORMAS_PAGAMENTO.map((fp) => (
              <option key={fp}>{fp}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={contrato.parcelas}
            onChange={(e) => atualizarContrato("parcelas", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            placeholder="Nº Nota Fiscal"
            value={contrato.numeroNF || ""}
            onChange={(e) => atualizarContrato("numeroNF", e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
        </div>
      </div>

      <ContratoIntegralDocumento
        cliente={clienteSelecionado}
        contrato={contrato}
        onChangeContrato={atualizarContrato}
        salvando={salvando}
        tituloBotao="Salvar Contrato e Venda"
        onSave={async () => {
          if (!clienteSelecionado) return;
          if (contrato.assinaturaContrato && !contrato.aceiteTermos) {
            return alert("Confirme a leitura na íntegra.");
          }
          setSalvando(true);
          try {
            await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
              contrato: { ...contrato, assinaturaEmpresa: ASSINATURA_EMPRESA_SVG },
              crmStatus: contrato.assinaturaContrato
                ? "Fechado"
                : clienteSelecionado.crmStatus || "Orçamento Enviado",
              atualizadoEm: serverTimestamp(),
            });
            alert("Contrato e venda salvos!");
          } finally {
            setSalvando(false);
          }
        }}
      />
    </div>
  );
}

function ViewAdmin({ clientes = [], pacotes = [], atendentes = [], registrosMaquinas = [] }) {
  const [sub, setSub] = useState("atendentes");
  const [nomeAt, setNomeAt] = useState("");
  const [nomePac, setNomePac] = useState("");
  const [sessPac, setSessPac] = useState(12);
  const [valPac, setValPac] = useState(0);
  const [mesMaq, setMesMaq] = useState(new Date().toISOString().slice(0, 7));
  const [s1, setS1] = useState("");
  const [s2, setS2] = useState("");
  const [limpando, setLimpando] = useState(false);
  const [feedback, setFeedback] = useState("");
  const inputCsvRef = useRef(null);
  const inputPacRef = useRef(null);

  const listaClientes = Array.isArray(clientes) ? clientes : [];
  const listaPacotes = Array.isArray(pacotes) ? pacotes : [];
  const listaAtendentes = Array.isArray(atendentes) ? atendentes : [];
  const listaMaquinas = Array.isArray(registrosMaquinas) ? registrosMaquinas : [];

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
    if (!alvos.length) {
      setFeedback("Nenhum pacote 0/12 encontrado.");
      return;
    }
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
    } catch (err) {
      setFeedback(`Erro ao limpar: ${err.message}`);
    } finally {
      setLimpando(false);
    }
  };

  const importarCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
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
    } catch (err) {
      setFeedback(`Erro no CSV: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  };

  const importarPacotes = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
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
        await updateDoc(doc(db, "clientes", alvo.id), {
          contrato: {
            ...criarContratoVazio(),
            plano: produto || "Pacote",
            servicos: produto || "",
            numSessoes: Math.max(0, Number(totalStr) || 0),
            validadeAte: validadeIso || "",
            clienteNovo: false,
          },
          sessoesRealizadas: sessoes,
          atualizadoEm: serverTimestamp(),
        });
        upd++;
      }
      setFeedback(`Pacotes atualizados: ${upd}.`);
    } catch (err) {
      setFeedback(`Erro nos pacotes: ${err.message}`);
    } finally {
      e.target.value = "";
    }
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
            ["maquinas", "Máquinas"],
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
        <button
          type="button"
          onClick={limparZeroDoze}
          disabled={limpando}
          className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold flex items-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" /> {limpando ? "Limpando..." : "Limpar 0/12"}
        </button>
      </div>

      {feedback && (
        <div className="bg-teal-50 border border-teal-200 text-teal-900 rounded-xl px-4 py-2.5 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {sub === "atendentes" && (
        <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!nomeAt.trim()) return;
              await addDoc(collection(db, "atendentes"), {
                nome: nomeAt.trim(),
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
        <div className="bg-white rounded-2xl border p-5 space-y-3 text-xs">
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
        <div className="bg-white rounded-2xl border p-5 space-y-3 text-xs">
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

      {sub === "maquinas" && (
        <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs">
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
              setFeedback("Leitura das máquinas registrada.");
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Nome *"
              value={dados.nome}
              onChange={(e) => setDados({ ...dados, nome: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="CPF *"
              value={dados.cpf}
              onChange={(e) => setDados({ ...dados, cpf: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Celular *"
              value={dados.celular}
              onChange={(e) => setDados({ ...dados, celular: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="E-mail"
              value={dados.email}
              onChange={(e) => setDados({ ...dados, email: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Cidade"
              value={dados.cidade}
              onChange={(e) => setDados({ ...dados, cidade: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <div className="sm:col-span-2 flex flex-wrap gap-1.5">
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
                checked={dados.confirmacao}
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
            <button type="button" onClick={onCancel} className="ml-2 text-xs text-slate-500">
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
  const hoje = new Date().toISOString().split("T")[0];
  const emDoisDias = somarDiasIso(2);
  const [dataFiltro, setDataFiltro] = useState(hoje);
  const [agendamentos, setAgendamentos] = useState([]);
  const [editandoAgId, setEditandoAgId] = useState(null);
  const [sala, setSala] = useState("SALA 01");
  const [clienteId, setClienteId] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [celular, setCelular] = useState("");
  const [data, setData] = useState(hoje);
  const [hora, setHora] = useState("08:00");
  const [regiao, setRegiao] = useState("");
  const [tecnica, setTecnica] = useState(atendentes[0]?.nome || "Sara (Gerente)");

  useEffect(
    () =>
      onSnapshot(query(collection(db, "agendamentos"), orderBy("data", "asc")), (s) =>
        setAgendamentos(s.docs.map((d) => ({ id: d.id, ...d.data() })))
      ),
    []
  );

  const salvarAgendamento = async (e) => {
    e.preventDefault();
    if (!clienteNome.trim()) return;
    const payload = {
      sala,
      clienteId: clienteId || null,
      clienteNome: clienteNome.trim(),
      celular: celular.trim(),
      data,
      hora,
      regiao: regiao.trim() || "Área",
      tecnica,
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
    setEditandoAgId(null);
    setClienteNome("");
    setCelular("");
    setRegiao("");
  };

  const doisDiasAntes = agendamentos.filter(
    (a) => a.data === emDoisDias && a.status !== "Cancelado"
  );
  const confirmadosManha = agendamentos.filter(
    (a) => a.data === hoje && a.status === "Confirmado" && (a.hora || "00:00") < "12:00"
  );
  const listaDoDia = agendamentos
    .filter((a) => a.data === dataFiltro)
    .sort((a, b) => (a.hora || "").localeCompare(b.hora || ""));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2 text-xs">
          <h3 className="font-bold text-sky-950 flex items-center gap-1.5">
            <BellRing className="w-4 h-4" /> 2 Dias Antes — Pedir Confirmação ({formatarDataBR(emDoisDias)})
          </h3>
          {doisDiasAntes.map((a) => {
            const zap = formatarWhatsAppLink(
              a.celular,
              `Olá ${a.clienteNome}! Lembrete da sessão em ${formatarDataBR(a.data)} às ${a.hora} (${a.regiao}). Podemos confirmar?`
            );
            return (
              <div key={a.id} className="bg-white rounded-xl border p-2.5 flex justify-between items-center">
                <span>
                  <strong>{a.clienteNome}</strong> • {a.hora} {a.enviado2Dias ? "✓" : ""}
                </span>
                {zap && (
                  <a
                    href={zap}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => updateDoc(doc(db, "agendamentos", a.id), { enviado2Dias: true })}
                    className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold"
                  >
                    Confirmar
                  </a>
                )}
              </div>
            );
          })}
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2 text-xs">
          <h3 className="font-bold text-emerald-950 flex items-center gap-1.5">
            <BellRing className="w-4 h-4" /> Manhã — Só Confirmados ({formatarDataBR(hoje)})
          </h3>
          {confirmadosManha.map((a) => {
            const zap = formatarWhatsAppLink(
              a.celular,
              `Bom dia ${a.clienteNome}! Aviso da sessão CONFIRMADA hoje às ${a.hora} na Befree Mamanguape.`
            );
            return (
              <div key={a.id} className="bg-white rounded-xl border p-2.5 flex justify-between items-center">
                <span>
                  <strong>{a.clienteNome}</strong> • {a.hora} {a.avisoManhaEnviado ? "✓" : ""}
                </span>
                {zap && (
                  <a
                    href={zap}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => updateDoc(doc(db, "agendamentos", a.id), { avisoManhaEnviado: true })}
                    className="px-2.5 py-1 rounded bg-teal-600 text-white font-semibold"
                  >
                    Avisar
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={salvarAgendamento}
        className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
      >
        <select value={sala} onChange={(e) => setSala(e.target.value)} className="border rounded-lg px-3 py-2">
          {SALAS_AGENDA.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={clienteId}
          onChange={(e) => {
            setClienteId(e.target.value);
            const c = clientes.find((x) => x.id === e.target.value);
            if (c) {
              setClienteNome(c.nome);
              setCelular(c.celular || "");
              setRegiao(c.contrato?.servicos || "");
            }
          }}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">Cliente...</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Nome *"
          value={clienteNome}
          onChange={(e) => setClienteNome(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          placeholder="Celular"
          value={celular}
          onChange={(e) => setCelular(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="date"
          required
          value={data}
          onChange={(e) => setData(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="time"
          required
          value={hora}
          onChange={(e) => setHora(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          placeholder="Áreas"
          value={regiao}
          onChange={(e) => setRegiao(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <button className="rounded-xl bg-teal-600 text-white font-bold">
          {editandoAgId ? "Salvar Alterações" : "Agendar"}
        </button>
      </form>

      <div className="bg-white rounded-2xl border p-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold">Agenda ({formatarDataBR(dataFiltro)})</h3>
          <input
            type="date"
            value={dataFiltro}
            onChange={(e) => setDataFiltro(e.target.value)}
            className="border rounded-lg px-2.5 py-1 text-xs"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {listaDoDia.map((a) => (
            <div
              key={a.id}
              className={`rounded-xl border p-3 space-y-1.5 ${
                STATUS_AGENDAMENTO_CORES[a.status] || STATUS_AGENDAMENTO_CORES.Agendado
              }`}
            >
              <div className="flex justify-between">
                <span className="font-bold">
                  {a.hora} • {a.sala} • {a.clienteNome}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditandoAgId(a.id);
                      setSala(a.sala || "SALA 01");
                      setClienteId(a.clienteId || "");
                      setClienteNome(a.clienteNome);
                      setCelular(a.celular || "");
                      setData(a.data);
                      setHora(a.hora);
                      setRegiao(a.regiao || "");
                      setTecnica(a.tecnica || "");
                    }}
                    className="p-1 bg-white/80 rounded"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteDoc(doc(db, "agendamentos", a.id))}
                    className="p-1 bg-white/80 rounded text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <select
                value={a.status || "Agendado"}
                onChange={(e) =>
                  updateDoc(doc(db, "agendamentos", a.id), { status: e.target.value })
                }
                className="border rounded px-2 py-1 text-[11px] bg-white"
              >
                {Object.keys(STATUS_AGENDAMENTO_CORES).map((st) => (
                  <option key={st}>{st}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ViewRegistrarSessoes({ clientes, atendentes }) {
  const [clienteId, setClienteId] = useState("");
  const [data, setData] = useState(new Date().toISOString().split("T")[0]);
  const [tecnica, setTecnica] = useState(atendentes[0]?.nome || "Sara (Gerente)");
  const [area, setArea] = useState("");
  const [pulsos, setPulsos] = useState("");
  const clienteSelecionado = clientes.find((c) => c.id === clienteId);
  const bloqueado =
    Boolean(clienteSelecionado) && isPlanoExpirado(clienteSelecionado.contrato?.validadeAte);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!clienteSelecionado || bloqueado) return;
        await updateDoc(doc(db, "clientes", clienteSelecionado.id), {
          sessoesRealizadas: [
            {
              id: Date.now().toString(),
              data,
              profissional: tecnica,
              regiao: area || "Área",
              pulsos: Number(pulsos) || 0,
            },
            ...(clienteSelecionado.sessoesRealizadas || []),
          ],
          atualizadoEm: serverTimestamp(),
        });
        setPulsos("");
        alert("Sessão registrada!");
      }}
      className="bg-white rounded-2xl border p-5 space-y-3 text-xs"
    >
      <h2 className="text-base font-bold text-teal-800">Registrar Sessão Feita</h2>
      <select
        required
        value={clienteId}
        onChange={(e) => setClienteId(e.target.value)}
        className="w-full border rounded-lg px-3 py-2"
      >
        <option value="">Selecione...</option>
        {clientes.map((c) => (
          <option key={c.id} value={c.id}>
            {isPlanoExpirado(c.contrato?.validadeAte) ? "[VENCIDO] " : ""}
            {c.nome} ({(c.sessoesRealizadas || []).length}/{c.contrato?.numSessoes || 0})
          </option>
        ))}
      </select>
      {bloqueado && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-3 flex justify-between items-center text-rose-900">
          <span className="font-bold flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> Pacote vencido
          </span>
          <button
            type="button"
            onClick={() =>
              prolongarValidadeNoFirebase(
                clienteSelecionado.id,
                clienteSelecionado.nome,
                clienteSelecionado.contrato?.validadeAte
              )
            }
            className="px-3 py-1.5 rounded-lg bg-amber-500 text-white font-bold flex items-center gap-1"
          >
            <CalendarPlus className="w-3.5 h-3.5" /> Prolongar (30d)
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          value={tecnica}
          onChange={(e) => setTecnica(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          placeholder="Área"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="number"
          placeholder="Pulsos"
          value={pulsos}
          onChange={(e) => setPulsos(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
      </div>
      <button
        disabled={!clienteId || bloqueado}
        className="px-5 py-2 rounded-xl bg-teal-600 text-white font-bold disabled:opacity-50"
      >
        {bloqueado ? "Bloqueado" : "Dar Baixa"}
      </button>
    </form>
  );
}

function ViewCaixa({ movimentacoes }) {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState("Entrada");
  return (
    <div className="space-y-4">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await addDoc(collection(db, "caixa"), {
            tipo,
            descricao,
            valor: Number(valor) || 0,
            data: new Date().toISOString().split("T")[0],
            criadoEm: serverTimestamp(),
          });
          setDescricao("");
          setValor("");
        }}
        className="bg-white rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
      >
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="border rounded-lg px-3 py-2">
          <option>Entrada</option>
          <option>Saída</option>
        </select>
        <input
          required
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <input
          type="number"
          step="0.01"
          required
          placeholder="Valor"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <button className="rounded-xl bg-teal-600 text-white font-bold">Lançar</button>
      </form>
      <div className="bg-white rounded-xl border divide-y text-xs">
        {movimentacoes.map((m) => (
          <div key={m.id} className="p-3 flex justify-between">
            <span>
              {m.descricao} ({m.tipo})
            </span>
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
  const vendasDoMes = useMemo(
    () =>
      clientes
        .filter((c) => {
          const ct = c.contrato || {};
          const v = Math.max(
            0,
            (Number(ct.numSessoes) || 0) * (Number(ct.valorUnitario) || 0) -
              (Number(ct.desconto) || 0)
          );
          return (v > 0 || Boolean(ct.assinaturaContrato)) && (ct.dataContrato || "").startsWith(mes);
        })
        .map((c) => ({
          id: c.id,
          nome: c.nome,
          plano: c.contrato?.plano || "Pacote",
          data: c.contrato?.dataContrato,
          valorPago: Math.max(
            0,
            (Number(c.contrato?.numSessoes) || 0) * (Number(c.contrato?.valorUnitario) || 0) -
              (Number(c.contrato?.desconto) || 0)
          ),
          numeroNF: c.contrato?.numeroNF || "",
        })),
    [clientes, mes]
  );
  const planosAtivos = useMemo(
    () =>
      clientes
        .map((c) => {
          const compradas = Number(c.contrato?.numSessoes) || 0;
          const realizadas = (c.sessoesRealizadas || []).length;
          return {
            id: c.id,
            nome: c.nome,
            plano: c.contrato?.plano || "Pacote",
            compradas,
            realizadas,
            restantes: Math.max(0, compradas - realizadas),
            validadeAte: c.contrato?.validadeAte || "",
          };
        })
        .filter((p) => p.compradas > 0 && p.restantes > 0 && !isPlanoExpirado(p.validadeAte)),
    [clientes]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSubAba("vendas")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "vendas" ? "bg-teal-600 text-white" : "bg-white border"
          }`}
        >
          Vendas Mensais (NF)
        </button>
        <button
          onClick={() => setSubAba("ativos")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${
            subAba === "ativos" ? "bg-teal-600 text-white" : "bg-white border"
          }`}
        >
          Planos Ativos ({planosAtivos.length})
        </button>
        <input
          type="month"
          value={mes}
          onChange={(e) => setMes(e.target.value)}
          className="border rounded-xl px-3 py-1.5 text-xs bg-white"
        />
      </div>
      {subAba === "vendas" ? (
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
              {vendasDoMes.map((v) => (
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
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-100 border-b">
                <th className="p-2.5">Cliente</th>
                <th className="p-2.5">Plano</th>
                <th className="p-2.5">Sessões</th>
                <th className="p-2.5">Validade</th>
              </tr>
            </thead>
            <tbody>
              {planosAtivos.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="p-2.5 font-semibold">{p.nome}</td>
                  <td className="p-2.5">{p.plano}</td>
                  <td className="p-2.5">
                    {p.realizadas}/{p.compradas} ({p.restantes} rest.)
                  </td>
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

export default function App() {
  const [user, setUser] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [emailLogin, setEmailLogin] = useState("");
  const [senhaLogin, setSenhaLogin] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const params = new URLSearchParams(window.location.search);
  const [modoCliente, setModoCliente] = useState(params.get("modo") === "cliente");
  const [modoContratoId, setModoContratoId] = useState(
    params.get("modo") === "contrato" ? params.get("clienteId") || "" : ""
  );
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
    if (!user || modoCliente || modoContratoId) return;
    const unsubC = onSnapshot(query(collection(db, "clientes"), orderBy("criadoEm", "desc")), (s) =>
      setClientes(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubP = onSnapshot(query(collection(db, "pacotes"), orderBy("criadoEm", "desc")), (s) =>
      setPacotes(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubA = onSnapshot(query(collection(db, "atendentes"), orderBy("criadoEm", "desc")), (s) =>
      setAtendentes(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubX = onSnapshot(query(collection(db, "caixa"), orderBy("criadoEm", "desc")), (s) =>
      setMovimentacoesCaixa(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubM = onSnapshot(query(collection(db, "maquinas"), orderBy("mes", "desc")), (s) =>
      setRegistrosMaquinas(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => {
      unsubC();
      unsubP();
      unsubA();
      unsubX();
      unsubM();
    };
  }, [user, modoCliente, modoContratoId]);

  if (modoContratoId) {
    return (
      <PaginaPublicaContrato
        clienteId={modoContratoId}
        user={user}
        onVoltarCRM={() => {
          setModoContratoId("");
          window.history.pushState({}, "", window.location.pathname);
        }}
      />
    );
  }

  const cpfJaExiste = (cpf, ignorarId = null) => {
    const dig = soDigitos(cpf);
    return Boolean(dig) && clientes.some((c) => c.id !== ignorarId && soDigitos(c.cpf) === dig);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin("");
    try {
      await signInWithEmailAndPassword(auth, emailLogin, senhaLogin);
    } catch {
      setErroLogin("E-mail ou senha incorretos.");
    }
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
              <p className="font-bold">Ficha enviada!</p>
            </div>
          ) : (
            <FormularioAnamnese
              dados={formDados}
              setDados={setFormDados}
              salvando={salvando}
              modoPublico={true}
              onSave={async () => {
                if (!formDados.nome || !formDados.celular) return;
                if (cpfJaExiste(formDados.cpf)) return alert("CPF já cadastrado.");
                setSalvando(true);
                try {
                  await addDoc(collection(db, "clientes"), {
                    ...formDados,
                    anamneseStatus: "Preenchida pelo Cliente",
                    criadoEm: serverTimestamp(),
                    atualizadoEm: serverTimestamp(),
                  });
                  setEnviadoPublico(true);
                } finally {
                  setSalvando(false);
                }
              }}
            />
          )}
          {user && (
            <button
              onClick={() => setModoCliente(false)}
              className="fixed bottom-4 right-4 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>
          )}
        </div>
      </div>
    );
  }

  if (carregandoAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Carregando...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white w-full max-w-sm rounded-2xl border p-7 space-y-4">
          <h1 className="text-xl font-bold text-teal-800 text-center">Befree CRM</h1>
          {erroLogin && <p className="text-xs text-rose-600">{erroLogin}</p>}
          <input
            type="email"
            required
            placeholder="E-mail"
            value={emailLogin}
            onChange={(e) => setEmailLogin(e.target.value)}
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Senha"
            value={senhaLogin}
            onChange={(e) => setSenhaLogin(e.target.value)}
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">
            Entrar
          </button>
        </form>
      </div>
    );
  }

  const navItems = [
    { id: "agenda", label: "Agenda", icon: Calendar },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "contrato_venda", label: "Contrato e Venda", icon: FileText },
    { id: "registrar_sessoes", label: "Registrar Sessões", icon: CheckCircle2 },
    { id: "caixa", label: "Caixa", icon: Wallet },
    { id: "relatorios", label: "Relatórios", icon: BarChart3 },
    { id: "admin", label: "Admin", icon: ShieldCheck },
  ];

  const clientesFiltrados = clientes
    .filter((c) => `${c.nome} ${c.cpf} ${c.celular}`.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt-BR"));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-20 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-teal-800">Befree • Mamanguape</h1>
              <p className="text-[11px] text-slate-500">{user.email}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setModalLinkAberto(true)}
                className="px-3 py-2 rounded-xl border bg-teal-50 text-teal-800 text-xs font-semibold flex items-center gap-1"
              >
                <Link2 className="w-4 h-4" /> Link Anamnese
              </button>
              <button
                onClick={() => {
                  setEditandoId(null);
                  setFormDados(criarFormularioVazio());
                  setModalAberto(true);
                }}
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
        {abaAtiva === "registrar_sessoes" && (
          <ViewRegistrarSessoes clientes={clientes} atendentes={atendentes} />
        )}
        {abaAtiva === "caixa" && <ViewCaixa movimentacoes={movimentacoesCaixa} />}
        {abaAtiva === "relatorios" && <ViewRelatorios clientes={clientes} />}
        {abaAtiva === "admin" && (
          <ViewAdmin
            clientes={clientes}
            pacotes={pacotes}
            atendentes={atendentes}
            registrosMaquinas={registrosMaquinas}
          />
        )}
        {abaAtiva === "clientes" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome, CPF ou celular..."
                className="w-full bg-white border rounded-xl pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clientesFiltrados.map((c) => {
                const expirado = isPlanoExpirado(c.contrato?.validadeAte);
                return (
                  <div
                    key={c.id}
                    className={`bg-white rounded-2xl border p-4 space-y-2 ${
                      expirado ? "border-rose-300" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-sm text-slate-800">{c.nome}</p>
                        <p className="text-xs text-slate-500">
                          {c.cpf || "Sem CPF"} • {c.celular}
                        </p>
                      </div>
                      {expirado && (
                        <button
                          onClick={() =>
                            prolongarValidadeNoFirebase(c.id, c.nome, c.contrato?.validadeAte)
                          }
                          className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-bold flex items-center gap-1"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" /> Prolongar
                        </button>
                      )}
                    </div>
                    <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditandoId(c.id);
                          setFormDados({ ...criarFormularioVazio(), ...c });
                          setModalAberto(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-700"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteDoc(doc(db, "clientes", c.id))}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                      >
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
              <h2 className="font-bold text-slate-800">
                {editandoId ? "Editar Cliente" : "Novo Cliente"}
              </h2>
              <button onClick={() => setModalAberto(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <FormularioAnamnese
              dados={formDados}
              setDados={setFormDados}
              salvando={salvando}
              onCancel={() => setModalAberto(false)}
              onSave={async () => {
                if (!formDados.nome || !formDados.celular) return;
                if (cpfJaExiste(formDados.cpf, editandoId)) return alert("CPF já cadastrado.");
                setSalvando(true);
                try {
                  const payload = {
                    ...formDados,
                    anamneseStatus: formDados.assinatura
                      ? "Preenchida"
                      : formDados.anamneseStatus,
                    atualizadoEm: serverTimestamp(),
                  };
                  if (editandoId) await updateDoc(doc(db, "clientes", editandoId), payload);
                  else await addDoc(collection(db, "clientes"), { ...payload, criadoEm: serverTimestamp() });
                  setModalAberto(false);
                } finally {
                  setSalvando(false);
                }
              }}
            />
          </div>
        </div>
      )}

      {modalLinkAberto && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm">Link Público de Anamnese</h3>
              <button onClick={() => setModalLinkAberto(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2">
              <input
                readOnly
                value={linkPublico}
                className="flex-1 border rounded-lg px-3 py-2 text-xs bg-slate-50"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(linkPublico);
                  setCopiado(true);
                  setTimeout(() => setCopiado(false), 2000);
                }}
                className="px-3 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> {copiado ? "Copiado!" : "Copiar"}
              </button>
            </div>
            <button
              onClick={() => {
                setModalLinkAberto(false);
                setModoCliente(true);
              }}
              className="w-full py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Testar Anamnese
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

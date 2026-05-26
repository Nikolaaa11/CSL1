"use client";

import { useState } from "react";
import { fmtCLP, fmtPct } from "@/lib/format";
import {
  AlertTriangle,
  AlertOctagon,
  AlertCircle,
  Mail,
  Copy,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Phone,
  Building2,
  User,
  FileText,
} from "lucide-react";

// ============================================================================
// DEUDORES — datos oficiales del Excel CSL_Reconciliacion_Pagos
// Período cubierto: ene-2024 al 12-may-2026
// Fuente: libro contable CSL + cartolas Santander 9427891-0
// ============================================================================
export interface Deudor {
  id: string;
  proyecto: string;
  cliente: string;
  rut: string;
  repLegal: string;
  emailRepLegal: string;       // (placeholder — editable en cada caso)
  emailContacto?: string;
  esperadoClp: number;
  pagadoClp: number;
  deudaClp: number;
  cumplimiento: number;        // 0..1
  cuotasPagadas: string;       // ej. "15 de 16"
  inicioFacturacion: string;
  severidad: "leve" | "moderado" | "grave" | "nunca_pago";
  diagnostico: string;
  detalleAtraso: string[];     // bullet points para el cuerpo del mail
  rentaTexto: string;          // resumen renta
  notasInternas?: string[];    // observaciones para la plataforma (no van al mail)
}

const HOY = "12-Mayo-2026";

export const DEUDORES: Deudor[] = [
  {
    id: "PP",
    proyecto: "Puerta Patagonia — Calderas Vilanova",
    cliente: "Comunidad Edificio Puerta Patagonia Habitacional",
    rut: "53.319.273-4",
    repLegal: "Juan Moisés González Muñoz",
    emailRepLegal: "administracion@puertapatagonia.cl",
    esperadoClp: 31_204_341,
    pagadoClp: 10_316_383,
    deudaClp: 20_887_958,
    cumplimiento: 0.3306,
    cuotasPagadas: "4 de 6",
    inicioFacturacion: "01-Dic-2025",
    severidad: "grave",
    diagnostico: "Atraso grave — empezaron a pagar el anticipo pero hubo cortes en ene-2026 y abr-2026",
    rentaTexto:
      "Renta mensual: 67,127 UF + IVA · Anticipo $10.000.000 + IVA en 6 cuotas ($1.983.334 c/u IVA inc.) · 36 cuotas en total",
    detalleAtraso: [
      "Anticipo prorrateado ($1.666.667 + IVA = $1.983.334/mes) faltan cuotas de enero y abril 2026.",
      "Rentas mensuales (67,127 UF + IVA, aprox. $3,18 millones IVA inc.) — falta consolidar pagos completos.",
      "Pagos detectados a la fecha: dic-2025, feb-2026, mar-2026 y may-2026.",
      "Cumplimiento actual: 33,1% del facturado esperado al 12-may-2026.",
    ],
    notasInternas: [
      "El contrato Vikingos copió por error este mismo RUT (53.319.273-4) — sin impacto contractual con Puerta Patagonia, pero corregir en adenda Vikingos.",
      "Los tres PDF — Contrato_Comunidad, Vilanova y Geist_1_VILANOVA — son el mismo contrato.",
    ],
  },
  {
    id: "VK",
    proyecto: "Vikingos — Sistema ACS",
    cliente: "Comunidad Edificio Los Vikingos",
    rut: "53.321.997-7",
    repLegal: "María Pilar Alliende Wielandt",
    emailRepLegal: "administracion@edificiovikingos.cl",
    esperadoClp: 29_857_247,
    pagadoClp: 27_314_934,
    deudaClp: 2_542_313,
    cumplimiento: 0.9149,
    cuotasPagadas: "2 de 4",
    inicioFacturacion: "05-Feb-2026",
    severidad: "leve",
    diagnostico: "Atraso leve — anticipo $20MM pagado completo, faltan rentas regulares de feb-mar-abr-may 2026",
    rentaTexto:
      "Renta mensual: 51,29 UF + IVA · Anticipo $20.000.000 IVA incluido (1 cuota — pagado) · 24 cuotas en total",
    detalleAtraso: [
      "Anticipo de $20.000.000 IVA incluido: PAGADO completo el 03-feb-2026. ✓",
      "Rentas mensuales (51,29 UF + IVA, aprox. $2,4–2,5 millones IVA inc.): pagos detectados en mayo-2026.",
      "Pendiente regularizar el calendario mensual para los próximos meses.",
      "Cumplimiento actual: 91,5% del facturado esperado al 12-may-2026.",
    ],
    notasInternas: [
      "⚠️ RUT en contrato (53.319.273-4) NO COINCIDE con RUT pagador real en cartola (53.321.997-7). Emitir adenda para corregir.",
      "El pago de $20MM llegó como 'Edificio los Vikingos' sin nº transferencia identificable — verificar en libro contable.",
    ],
  },
  {
    id: "F1",
    proyecto: "Flota — Volvo EX30 PLUS",
    cliente: "SCG SpA",
    rut: "78.096.656-4",
    repLegal: "Cristian Eduardo Allende Tapia",
    emailRepLegal: "cristian.allende@scg.cl",
    esperadoClp: 21_940_172,
    pagadoClp: 20_387_713,
    deudaClp: 1_552_459,
    cumplimiento: 0.9292,
    cuotasPagadas: "15 de 16",
    inicioFacturacion: "21-Feb-2025",
    severidad: "leve",
    diagnostico: "Pagador puntual — pequeño saldo arrastrado de la última cuota",
    rentaTexto:
      "Renta mensual: 25,58 UF + IVA · 1ª renta: 82,86 UF · 48 cuotas en total",
    detalleAtraso: [
      "Cliente con historial impecable de pagos mensuales durante todo 2025 y 2026.",
      "Pequeña diferencia de $1.552.459 al cierre del 12-may-2026 (probable cuota en tránsito o ajuste UF).",
      "Cumplimiento actual: 92,9% del facturado esperado.",
    ],
    notasInternas: [
      "Pagos vía RUT pagador 0141831984 (Cristian Eduardo Allende Tapia, persona natural).",
      "Cuotas iniciales de ene-2025 anticipadas — primera renta de 82,86 UF cubrió varios meses.",
    ],
  },
  {
    id: "F2",
    proyecto: "Flota — Volvo EX30 CORE",
    cliente: "SCG SpA",
    rut: "78.096.656-4",
    repLegal: "Cristian Eduardo Allende Tapia",
    emailRepLegal: "cristian.allende@scg.cl",
    esperadoClp: 15_307_125,
    pagadoClp: 12_788_511,
    deudaClp: 2_518_614,
    cumplimiento: 0.8355,
    cuotasPagadas: "11 de 12",
    inicioFacturacion: "21-Jun-2025",
    severidad: "moderado",
    diagnostico: "Atraso moderado — falta aprox. 1 cuota completa",
    rentaTexto:
      "Renta mensual: 22,93 UF + IVA · 1ª renta: 70,91 UF · 48 cuotas en total",
    detalleAtraso: [
      "Mismo titular que Flota Volvo EX30 PLUS — historial general de pagos puntuales.",
      "Saldo pendiente de $2.518.614 al 12-may-2026, equivalente a aproximadamente 1 cuota mensual completa.",
      "Cumplimiento actual: 83,5% del facturado esperado.",
    ],
    notasInternas: [
      "$3.300.000 pagado en may-2025 cubrió la primera factura adelantada.",
      "Pagos vía RUT pagador 0141831984.",
    ],
  },
  {
    id: "TK",
    proyecto: "Trongkai — Electroporación ODIN Opticept",
    cliente: "Agrotecnologías e Ingeniería SpA",
    rut: "77.221.203-8",
    repLegal: "José Cuevas Valenzuela",
    emailRepLegal: "jcuevas@trongkai.cl",
    esperadoClp: 476_000,
    pagadoClp: 0,
    deudaClp: 476_000,
    cumplimiento: 0,
    cuotasPagadas: "0 de 1",
    inicioFacturacion: "01-May-2026",
    severidad: "nunca_pago",
    diagnostico: "Nunca ha pagado — primera cuota vencida hace 12 días",
    rentaTexto:
      "Renta: $400.000 netos/mes durante 2026 (pruebas) · Vigencia 5 años + 3 prórrogas · Desde 01-Ene-2027 tarifa por hora",
    detalleAtraso: [
      "Inicio de facturación: 01-may-2026.",
      "Primera cuota de $476.000 (IVA incluido) emitida y pendiente de pago.",
      "Equipo ODIN Opticept ya entregado el 01-mar-2026 — sin pagos a la fecha.",
      "Cumplimiento actual: 0%.",
    ],
    notasInternas: [
      "Contrato vigente por 5 años + 3 prórrogas. Tarifa por hora inicia 01-ene-2027 (mínimo $400.000/mes).",
    ],
  },
];

const SEVERIDAD_META = {
  leve: {
    label: "Atraso leve",
    color: "text-amber-700",
    bgChip: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    icon: AlertCircle,
    priority: 3,
  },
  moderado: {
    label: "Atraso moderado",
    color: "text-orange-700",
    bgChip: "bg-orange-50",
    border: "border-orange-200",
    dot: "bg-orange-500",
    icon: AlertTriangle,
    priority: 2,
  },
  grave: {
    label: "Atraso grave",
    color: "text-red-700",
    bgChip: "bg-red-50",
    border: "border-red-200",
    dot: "bg-red-500",
    icon: AlertOctagon,
    priority: 1,
  },
  nunca_pago: {
    label: "Nunca ha pagado",
    color: "text-red-800",
    bgChip: "bg-red-100",
    border: "border-red-300",
    dot: "bg-red-700",
    icon: AlertOctagon,
    priority: 0,
  },
};

// ============================================================================
// PLANTILLAS DE EMAIL — texto formal y cortés en español chileno
// ============================================================================
function generarMail(d: Deudor): { asunto: string; cuerpo: string } {
  const sev = SEVERIDAD_META[d.severidad];

  const asunto =
    d.severidad === "nunca_pago"
      ? `Recordatorio de cobranza — ${d.proyecto} · Primera cuota pendiente`
      : d.severidad === "grave"
      ? `Cobranza urgente — ${d.proyecto} · Saldo pendiente ${fmtCLP(d.deudaClp)}`
      : `Estado de cuenta — ${d.proyecto} · Conciliación al ${HOY}`;

  const intro =
    d.severidad === "nunca_pago"
      ? `Junto con saludar, le escribimos desde Climate Smart Leasing SpA para coordinar el pago de la primera cuota del contrato de arrendamiento ${d.proyecto}, correspondiente al inicio de facturación del ${d.inicioFacturacion}.`
      : d.severidad === "grave"
      ? `Junto con saludar, le escribimos desde Climate Smart Leasing SpA para revisar en conjunto el estado de cuenta del contrato ${d.proyecto}. Tras la conciliación realizada al ${HOY} entre nuestro libro contable y los movimientos de la cuenta Santander N° 9427891-0, identificamos un saldo pendiente que requiere su atención.`
      : `Junto con saludar, le escribimos desde Climate Smart Leasing SpA para compartirle el estado de cuenta actualizado del contrato ${d.proyecto}, conciliado al ${HOY} con base en nuestro libro contable y los movimientos de la cuenta Santander N° 9427891-0.`;

  const detalleHeader =
    d.severidad === "nunca_pago"
      ? "Detalle de la cuota pendiente:"
      : "Detalle del estado de cuenta:";

  const bullets = d.detalleAtraso.map((b) => `  •  ${b}`).join("\n");

  const cuadro = `
─────────────────────────────────────────────────
   Cliente:               ${d.cliente}
   RUT:                   ${d.rut}
   Contrato:              ${d.proyecto}
   Inicio facturación:    ${d.inicioFacturacion}
   ${d.rentaTexto}

   Facturado esperado:    ${fmtCLP(d.esperadoClp)}
   Recibido a la fecha:   ${fmtCLP(d.pagadoClp)}
   Saldo pendiente:       ${fmtCLP(d.deudaClp)}
   Cuotas:                ${d.cuotasPagadas}
   Cumplimiento:          ${fmtPct(d.cumplimiento)}
─────────────────────────────────────────────────`;

  const cierre =
    d.severidad === "nunca_pago"
      ? `\nLe solicitamos coordinar el pago a la brevedad o, en su defecto, informarnos del calendario de regularización que mejor se adapte a su organización. Adjuntamos también los datos de transferencia y quedamos disponibles para resolver cualquier duda que pueda haber respecto al contrato vigente o al estado del equipo.`
      : d.severidad === "grave"
      ? `\nLe agradeceríamos coordinar la regularización de este saldo a la brevedad posible. Si requiere acordar un calendario de pago alternativo, estamos plenamente disponibles para conversarlo y encontrar una solución que funcione para ambas partes.`
      : `\nEl contrato presenta un buen historial de cumplimiento. Le solicitamos amablemente regularizar la pequeña diferencia pendiente cuando le sea posible, o avisarnos si corresponde a un pago en tránsito que aún no figura en nuestros registros.`;

  const datosBancarios = `
Datos para transferencia:
  Banco:              Santander
  Titular:            Climate Smart Leasing SpA
  RUT:                77.620.301-4
  Cuenta corriente:   9427891-0
  Email confirmación: nikolasromero@climatesmartleasing.com`;

  const firma = `

Quedamos atentos a su confirmación.

Saludos cordiales,

Nikolás Romero
Climate Smart Leasing SpA
nikolasromero@climatesmartleasing.com`;

  const cuerpo = `Estimado/a ${d.repLegal.split(" ")[0]},

${intro}

${detalleHeader}
${bullets}
${cuadro}
${cierre}
${datosBancarios}
${firma}`;

  return { asunto, cuerpo };
}

// ============================================================================
// COMPONENTE
// ============================================================================
export default function Cobranza() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mailOpen, setMailOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<"asunto" | "cuerpo" | "todo" | null>(null);

  // Ordenar por severidad (más grave primero) y deuda descendente
  const deudores = [...DEUDORES].sort((a, b) => {
    const ap = SEVERIDAD_META[a.severidad].priority;
    const bp = SEVERIDAD_META[b.severidad].priority;
    if (ap !== bp) return ap - bp;
    return b.deudaClp - a.deudaClp;
  });

  const totalEsperado = deudores.reduce((s, d) => s + d.esperadoClp, 0);
  const totalPagado = deudores.reduce((s, d) => s + d.pagadoClp, 0);
  const totalDeuda = deudores.reduce((s, d) => s + d.deudaClp, 0);
  const cumpGlobal = totalPagado / totalEsperado;

  const copyText = async (text: string, kind: "asunto" | "cuerpo" | "todo") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch (e) {
      console.error(e);
    }
  };

  const openMailto = (d: Deudor) => {
    const m = generarMail(d);
    const url = `mailto:${d.emailRepLegal}?subject=${encodeURIComponent(
      m.asunto
    )}&body=${encodeURIComponent(m.cuerpo)}`;
    window.location.href = url;
  };

  return (
    <section id="cobranza" className="py-20 md:py-28 border-t border-black/[0.04]">
      {/* Header */}
      <div className="mb-12">
        <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-csl-600 mb-3">
          Sección 06 · Cobranza
        </div>
        <h2 className="text-4xl md:text-5xl font-display font-semibold text-ink-900 tracking-tighter leading-[1.05]">
          Deudores y
          <br />
          <span className="text-csl-600">comunicación de cobro.</span>
        </h2>
        <p className="text-lg text-ink-500 mt-6 max-w-3xl leading-relaxed">
          Estado de cuenta consolidado al {HOY} para los 5 contratos vigentes.
          Cada deudor tiene un mail personalizado listo para enviar — adaptado
          a la severidad de su atraso.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
        <div className="rounded-2xl bg-white border border-black/[0.06] shadow-soft p-5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ink-400 mb-2">
            Facturado esperado
          </div>
          <div className="text-2xl font-display font-semibold tabular text-ink-900">
            {fmtCLP(totalEsperado)}
          </div>
          <div className="text-xs text-ink-400 mt-1">5 contratos vigentes</div>
        </div>
        <div className="rounded-2xl bg-white border border-black/[0.06] shadow-soft p-5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ink-400 mb-2">
            Recibido a la fecha
          </div>
          <div className="text-2xl font-display font-semibold tabular text-csl-600">
            {fmtCLP(totalPagado)}
          </div>
          <div className="text-xs text-ink-400 mt-1">
            {fmtPct(cumpGlobal)} del esperado
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-red-200 shadow-soft p-5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-red-600 mb-2">
            Saldo a cobrar
          </div>
          <div className="text-2xl font-display font-semibold tabular text-red-700">
            {fmtCLP(totalDeuda)}
          </div>
          <div className="text-xs text-red-500 mt-1">
            {deudores.filter((d) => d.deudaClp > 0).length} deudores activos
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-csl-50 to-csl-100/50 border border-csl-200 shadow-soft p-5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-csl-700 mb-2">
            Mails listos
          </div>
          <div className="text-2xl font-display font-semibold tabular text-csl-700">
            {deudores.length}
          </div>
          <div className="text-xs text-csl-600 mt-1">
            Personalizados por severidad
          </div>
        </div>
      </div>

      {/* Lista de deudores */}
      <div className="space-y-4">
        {deudores.map((d) => {
          const meta = SEVERIDAD_META[d.severidad];
          const Icon = meta.icon;
          const isExpanded = expanded === d.id;
          const mail = generarMail(d);

          return (
            <div
              key={d.id}
              className={`rounded-2xl bg-white border ${meta.border} shadow-soft overflow-hidden transition-shadow hover:shadow-glow`}
            >
              {/* Fila principal */}
              <div className="p-6">
                <div className="flex flex-wrap items-start gap-4">
                  {/* Icono + título */}
                  <div className="flex items-start gap-4 flex-1 min-w-[280px]">
                    <div
                      className={`w-11 h-11 rounded-xl ${meta.bgChip} flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-5 h-5 ${meta.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded ${meta.bgChip} ${meta.color} border ${meta.border}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-ink-400">
                          {d.id}
                        </span>
                      </div>
                      <div className="text-base font-display font-semibold text-ink-900 leading-tight">
                        {d.proyecto}
                      </div>
                      <div className="text-sm text-ink-500 mt-0.5">
                        {d.cliente} · RUT {d.rut}
                      </div>
                    </div>
                  </div>

                  {/* Números */}
                  <div className="flex gap-6 items-start">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-1">
                        Esperado
                      </div>
                      <div className="text-sm font-semibold tabular text-ink-700">
                        {fmtCLP(d.esperadoClp)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-1">
                        Pagado
                      </div>
                      <div className="text-sm font-semibold tabular text-csl-600">
                        {fmtCLP(d.pagadoClp)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-1">
                        Deuda
                      </div>
                      <div className="text-base font-semibold tabular text-red-700">
                        {fmtCLP(d.deudaClp)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-1">
                        Cumplim.
                      </div>
                      <div className="text-sm font-semibold tabular text-ink-700">
                        {fmtPct(d.cumplimiento)}
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2 items-start">
                    <button
                      onClick={() => setMailOpen(d.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-csl-600 text-white hover:bg-csl-700 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Ver mail
                    </button>
                    <button
                      onClick={() =>
                        setExpanded(isExpanded ? null : d.id)
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-lg bg-ink-50 text-ink-700 hover:bg-ink-100 transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          Ocultar <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          Detalle <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="mt-5">
                  <div className="h-1.5 w-full bg-ink-50 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-700 ${
                        d.cumplimiento >= 0.9
                          ? "bg-csl-500"
                          : d.cumplimiento >= 0.7
                          ? "bg-amber-500"
                          : d.cumplimiento >= 0.3
                          ? "bg-orange-500"
                          : "bg-red-500"
                      }`}
                      style={{
                        width: `${Math.max(d.cumplimiento * 100, 2)}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-[10px] font-mono uppercase tracking-wider text-ink-400">
                    <span>Cuotas {d.cuotasPagadas}</span>
                    <span>Desde {d.inicioFacturacion}</span>
                  </div>
                </div>
              </div>

              {/* Detalle expandible */}
              {isExpanded && (
                <div className="border-t border-black/[0.04] bg-bg-subtle/30 p-6 space-y-5 animate-fade-up">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-2 flex items-center gap-1.5">
                        <Building2 className="w-3 h-3" /> Contrato
                      </div>
                      <div className="text-sm text-ink-700 leading-relaxed">
                        {d.rentaTexto}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-2 flex items-center gap-1.5">
                        <User className="w-3 h-3" /> Representante legal
                      </div>
                      <div className="text-sm text-ink-700">
                        {d.repLegal}
                      </div>
                      <div className="text-xs text-ink-500 mt-1 flex items-center gap-1.5">
                        <Mail className="w-3 h-3" />
                        {d.emailRepLegal}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-2 flex items-center gap-1.5">
                      <FileText className="w-3 h-3" /> Detalle del atraso
                    </div>
                    <ul className="space-y-1.5">
                      {d.detalleAtraso.map((b, i) => (
                        <li
                          key={i}
                          className="text-sm text-ink-700 leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-ink-300"
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {d.notasInternas && d.notasInternas.length > 0 && (
                    <div className="rounded-xl bg-amber-50/50 border border-amber-200/50 p-4">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-amber-700 mb-2">
                        ⚠ Notas internas (no enviar)
                      </div>
                      <ul className="space-y-1.5">
                        {d.notasInternas.map((n, i) => (
                          <li
                            key={i}
                            className="text-xs text-amber-900 leading-relaxed pl-4 relative before:content-['·'] before:absolute before:left-0"
                          >
                            {n}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="rounded-xl bg-ink-50/50 border border-ink-100 p-4">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-500 mb-1">
                      Diagnóstico
                    </div>
                    <div className="text-sm text-ink-700">
                      {d.diagnostico}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal del mail */}
              {mailOpen === d.id && (
                <div
                  className="fixed inset-0 z-50 bg-ink-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
                  onClick={() => setMailOpen(null)}
                >
                  <div
                    className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Modal header */}
                    <div className="border-b border-black/[0.06] p-6 flex items-start justify-between">
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-csl-600 mb-1">
                          Mail listo para enviar · {meta.label}
                        </div>
                        <div className="text-base font-display font-semibold text-ink-900">
                          {d.proyecto}
                        </div>
                        <div className="text-xs text-ink-500 mt-1">
                          Para: {d.repLegal} · {d.emailRepLegal}
                        </div>
                      </div>
                      <button
                        onClick={() => setMailOpen(null)}
                        className="text-ink-400 hover:text-ink-700 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Mail content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-400">
                            Asunto
                          </span>
                          <button
                            onClick={() => copyText(mail.asunto, "asunto")}
                            className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-ink-500 hover:text-csl-600 transition-colors"
                          >
                            {copied === "asunto" ? (
                              <>
                                <Check className="w-3 h-3" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copiar
                              </>
                            )}
                          </button>
                        </div>
                        <div className="text-sm text-ink-800 font-medium bg-ink-50 rounded-lg px-4 py-3">
                          {mail.asunto}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-400">
                            Cuerpo del mensaje
                          </span>
                          <button
                            onClick={() => copyText(mail.cuerpo, "cuerpo")}
                            className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-ink-500 hover:text-csl-600 transition-colors"
                          >
                            {copied === "cuerpo" ? (
                              <>
                                <Check className="w-3 h-3" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copiar
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="text-xs text-ink-700 bg-ink-50 rounded-lg px-4 py-4 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto">
                          {mail.cuerpo}
                        </pre>
                      </div>
                    </div>

                    {/* Modal footer */}
                    <div className="border-t border-black/[0.06] p-4 flex flex-wrap gap-2 items-center justify-between bg-bg-subtle/40">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400">
                        Puedes editar el destinatario antes de enviar
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            copyText(
                              `Para: ${d.emailRepLegal}\nAsunto: ${mail.asunto}\n\n${mail.cuerpo}`,
                              "todo"
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-ink-50 text-ink-700 hover:bg-ink-100 transition-colors"
                        >
                          {copied === "todo" ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Copiado todo
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copiar todo
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => openMailto(d)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-lg bg-csl-600 text-white hover:bg-csl-700 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Abrir en cliente de correo
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer nota */}
      <div className="mt-10 rounded-2xl bg-csl-50/50 border border-csl-200/50 p-5">
        <div className="text-[10px] font-mono uppercase tracking-wider text-csl-700 mb-2">
          Cómo se construyen los mails
        </div>
        <p className="text-sm text-ink-700 leading-relaxed">
          Cada mail se adapta automáticamente a la severidad del atraso del
          cliente — el tono va de cordial-recordatorio (atraso leve) a
          cobranza-urgente (atraso grave), pasando por primera-cuota-pendiente
          en el caso de Trongkai. Todos incluyen el cuadro con esperado / pagado
          / deuda / cumplimiento conciliado contra la cuenta Santander
          9427891-0, los datos de transferencia y la firma estándar.
          Los emails de los destinatarios son provisorios — revísalos antes
          de enviar.
        </p>
      </div>
    </section>
  );
}

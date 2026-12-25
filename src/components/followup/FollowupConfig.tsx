import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import type { FollowupConfig as Config, FollowupConfigInput } from "@/hooks/useFollowup";

type Unidade = "min" | "h";

interface CampoEtapa {
  valor: string;
  unidade: Unidade;
}

const MAX_MINUTOS = 23 * 60;

function paraCampo(minutos: number): CampoEtapa {
  return minutos % 60 === 0
    ? { valor: String(minutos / 60), unidade: "h" }
    : { valor: String(minutos), unidade: "min" };
}

function paraMinutos(campo: CampoEtapa): number {
  const n = Number(campo.valor.replace(",", "."));
  if (!Number.isFinite(n)) return NaN;
  return Math.round(campo.unidade === "h" ? n * 60 : n);
}

/** Confere as três etapas. Devolve a mensagem do problema, ou null se está tudo certo. */
function validar(etapas: number[], inicio: number, fim: number): string | null {
  if (etapas.some((m) => !Number.isFinite(m) || m <= 0))
    return "Preencha as três etapas com um número maior que zero.";
  if (etapas[0] < 5) return "A etapa 1 precisa ser de pelo menos 5 minutos.";
  if (!(etapas[0] < etapas[1] && etapas[1] < etapas[2]))
    return "As etapas precisam estar em ordem crescente.";
  if (etapas[2] > MAX_MINUTOS)
    return "A etapa 3 precisa ser de no máximo 23h, para caber nas 24h do WhatsApp.";
  if (inicio >= fim) return "O horário de início precisa ser antes do horário de fim.";
  return null;
}

const HORAS_INICIO = Array.from({ length: 24 }, (_, h) => h);
const HORAS_FIM = Array.from({ length: 24 }, (_, h) => h + 1);

const inputClass =
  "h-9 w-20 px-3 rounded-lg bg-[#0a0a0a] border border-[#1e1e1e] text-[#ccc] text-xs outline-none focus:border-[#80d7f8] transition-colors";
const selectClass =
  "h-9 px-2 rounded-lg bg-[#0a0a0a] border border-[#1e1e1e] text-[#ccc] text-xs outline-none focus:border-[#80d7f8] [color-scheme:dark] transition-colors";

interface Props {
  config: Config | null;
  loading: boolean;
  onSalvar: (input: FollowupConfigInput) => Promise<string | null>;
}

export function FollowupConfig({ config, loading, onSalvar }: Props) {
  const [campos, setCampos] = useState<CampoEtapa[]>([
    paraCampo(30),
    paraCampo(180),
    paraCampo(1200),
  ]);
  const [inicio, setInicio] = useState(8);
  const [fim, setFim] = useState(20);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  // Sempre que o banco devolve a configuração, os campos voltam a mostrar o que está valendo.
  useEffect(() => {
    if (!config) return;
    setCampos(config.etapas_minutos.map(paraCampo));
    setInicio(config.janela_inicio);
    setFim(config.janela_fim);
  }, [config]);

  async function alternar(ativo: boolean) {
    setSalvando(true);
    const erro = await onSalvar({ ativo });
    setSalvando(false);
    setAviso(
      erro
        ? { tipo: "erro", texto: erro }
        : { tipo: "ok", texto: ativo ? "Follow-up ligado." : "Follow-up pausado." },
    );
  }

  async function salvar() {
    const etapas = campos.map(paraMinutos);
    const problema = validar(etapas, inicio, fim);
    if (problema) {
      setAviso({ tipo: "erro", texto: problema });
      return;
    }
    setSalvando(true);
    const erro = await onSalvar({ etapas_minutos: etapas, janela_inicio: inicio, janela_fim: fim });
    setSalvando(false);
    setAviso(erro ? { tipo: "erro", texto: erro } : { tipo: "ok", texto: "Configuração salva." });
  }

  function mudarCampo(i: number, parte: Partial<CampoEtapa>) {
    setCampos((atual) => atual.map((c, k) => (k === i ? { ...c, ...parte } : c)));
    setAviso(null);
  }

  const ativo = config?.ativo ?? false;

  return (
    <div className="surface-panel p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-sm font-semibold text-white">Configuração</h2>
          <p className="text-xs text-[#555] mt-1">
            Vale para as próximas verificações da automação, que roda a cada 5 minutos.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium ${ativo ? "text-[#22c55e]" : "text-[#f59e0b]"}`}>
            {loading && !config ? "Carregando" : ativo ? "Follow-up ligado" : "Follow-up pausado"}
          </span>
          <Switch
            checked={ativo}
            disabled={!config || salvando}
            onCheckedChange={alternar}
            aria-label="Ligar ou pausar o follow-up"
            className="data-[state=checked]:bg-[#22c55e] data-[state=unchecked]:bg-[#333]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#777] mb-3">
            Tempo sem resposta até cada etapa
          </p>
          <div className="space-y-2.5">
            {campos.map((campo, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-16 text-xs text-[#888]">Etapa {i + 1}</span>
                <input
                  type="number"
                  min={1}
                  inputMode="decimal"
                  value={campo.valor}
                  disabled={!config || salvando}
                  onChange={(e) => mudarCampo(i, { valor: e.target.value })}
                  className={inputClass}
                  aria-label={`Tempo da etapa ${i + 1}`}
                />
                <select
                  value={campo.unidade}
                  disabled={!config || salvando}
                  onChange={(e) => mudarCampo(i, { unidade: e.target.value as Unidade })}
                  className={selectClass}
                  aria-label={`Unidade da etapa ${i + 1}`}
                >
                  <option value="min">minutos</option>
                  <option value="h">horas</option>
                </select>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#555] mt-3">
            O tempo conta a partir da última mensagem da lead. A etapa 3 vai até 23h, para caber nas
            24h do WhatsApp.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#777] mb-3">
            Horário de envio (Brasília)
          </p>
          <div className="flex items-center gap-2 text-xs text-[#888]">
            <span>Das</span>
            <select
              value={inicio}
              disabled={!config || salvando}
              onChange={(e) => {
                setInicio(Number(e.target.value));
                setAviso(null);
              }}
              className={selectClass}
              aria-label="Hora de início"
            >
              {HORAS_INICIO.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00
                </option>
              ))}
            </select>
            <span>às</span>
            <select
              value={fim}
              disabled={!config || salvando}
              onChange={(e) => {
                setFim(Number(e.target.value));
                setAviso(null);
              }}
              className={selectClass}
              aria-label="Hora de fim"
            >
              {HORAS_FIM.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] text-[#555] mt-3">
            Fora desse horário nada é enviado. A etapa que venceu de madrugada sai quando o horário
            abre, se ainda estiver dentro das 24h.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          onClick={salvar}
          disabled={!config || salvando}
          className="h-9 px-4 rounded-lg bg-[#80d7f8] text-black text-xs font-bold hover:bg-[#a8e8ff] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {salvando ? "Salvando..." : "Salvar etapas e horário"}
        </button>
        {aviso && (
          <span
            className={`text-xs ${aviso.tipo === "ok" ? "text-[#22c55e]" : "text-[#ef4444]"}`}
            role="status"
          >
            {aviso.texto}
          </span>
        )}
      </div>
    </div>
  );
}

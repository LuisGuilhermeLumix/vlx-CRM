import { useMemo, useState } from "react";
import { Check, Inbox } from "lucide-react";
import type { FollowupAcao, FollowupRow } from "@/hooks/useFollowup";

const ACAO: Record<FollowupAcao, { label: string; cor: string }> = {
  enviar: { label: "Enviado", cor: "#80d7f8" },
  aguardar: { label: "Pulou a etapa", cor: "#f59e0b" },
  encerrar: { label: "Encerrado", cor: "#888888" },
  erro: { label: "Erro no envio", cor: "#ef4444" },
};

const FILTROS: { key: "todos" | FollowupAcao; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "enviar", label: "Enviados" },
  { key: "aguardar", label: "Pulados" },
  { key: "encerrar", label: "Encerrados" },
  { key: "erro", label: "Erros" },
];

function Badge({ acao }: { acao: FollowupAcao }) {
  const cfg = ACAO[acao] ?? ACAO.erro;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
      style={{ color: cfg.cor, borderColor: `${cfg.cor}40`, backgroundColor: `${cfg.cor}14` }}
    >
      {cfg.label}
    </span>
  );
}

/** Texto principal da linha: a mensagem enviada, ou o motivo de não ter enviado. */
function textoDaLinha(r: FollowupRow): string {
  if (r.acao === "enviar") return r.mensagem || "";
  if (r.acao === "erro") return [r.erro, r.mensagem].filter(Boolean).join(" · ");
  return r.motivo || "";
}

export function FollowupTable({ rows, loading }: { rows: FollowupRow[]; loading: boolean }) {
  const [filtro, setFiltro] = useState<"todos" | FollowupAcao>("todos");
  const [aberta, setAberta] = useState<number | null>(null);

  const visiveis = useMemo(
    () => (filtro === "todos" ? rows : rows.filter((r) => r.acao === filtro)),
    [rows, filtro],
  );

  const cabecalho = [
    "Quando",
    "Lead",
    "Número",
    "Etapa",
    "Resultado",
    "Mensagem ou motivo",
    "Respondeu",
    "Comprou",
  ];

  return (
    <div className="surface-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-semibold text-white">Follow-ups do período</h2>
          <p className="text-xs text-[#555] mt-1">
            Últimos 300 registros. Clique em uma linha para ler o texto inteiro.
          </p>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTROS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFiltro(f.key)}
              className={[
                "h-8 px-3 text-xs font-medium rounded-md border transition-colors duration-150",
                filtro === f.key
                  ? "bg-[rgba(128,215,248,0.12)] border-[#80d7f8] text-[#80d7f8]"
                  : "bg-[#111] border-[#222] text-[#777] hover:text-[#ccc] hover:border-[#2a2a2a]",
              ].join(" ")}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="bg-[#0a0a0a]">
              {cabecalho.map((c) => (
                <th
                  key={c}
                  className="text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555] px-4 py-3"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-[#0f0f0f]">
                  {cabecalho.map((c) => (
                    <td key={c} className="px-4 py-3.5">
                      <div className="h-4 rounded animate-pulse bg-white/[0.04]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : visiveis.length === 0 ? (
              <tr>
                <td colSpan={cabecalho.length} className="py-16 text-center">
                  <Inbox size={48} className="mx-auto text-[#333] mb-3" />
                  <div className="text-sm text-[#444]">Nenhum follow-up neste período</div>
                </td>
              </tr>
            ) : (
              visiveis.map((r) => {
                const expandida = aberta === r.id;
                return (
                  <tr
                    key={r.id}
                    onClick={() => setAberta(expandida ? null : r.id)}
                    className="border-b border-[#0f0f0f] align-top cursor-pointer hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3.5 text-xs text-[#888] whitespace-nowrap">
                      {r.quando}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[13px] font-medium text-white">
                        {r.nome || "Sem nome"}
                      </div>
                      <div className="text-xs text-[#666] font-mono">{r.telefone}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#888] whitespace-nowrap">
                      {r.numero || "-"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#ccc] whitespace-nowrap">
                      {r.etapa} de 3
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge acao={r.acao} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#aaa] max-w-[360px]">
                      <div
                        className={
                          expandida ? "whitespace-pre-wrap break-words" : "line-clamp-2 break-words"
                        }
                      >
                        {textoDaLinha(r) || "-"}
                      </div>
                      {expandida && r.acao === "enviar" && r.motivo && (
                        <div className="mt-2 text-[11px] text-[#666]">Motivo da IA: {r.motivo}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                      {r.respondeu_em ? (
                        <span className="text-[#22c55e]">{r.respondeu_em}</span>
                      ) : (
                        <span className="text-[#444]">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {r.comprou ? (
                        <Check size={16} className="text-[#22c55e]" />
                      ) : (
                        <span className="text-[#444] text-xs">-</span>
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
  );
}

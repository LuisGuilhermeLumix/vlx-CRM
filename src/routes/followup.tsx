import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BadgeDollarSign, Percent, TrendingUp, Users } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { MetricCard } from "@/components/MetricCard";
import { FollowupChart } from "@/components/followup/FollowupChart";
import { FollowupConfig } from "@/components/followup/FollowupConfig";
import { FollowupTable } from "@/components/followup/FollowupTable";
import { useAuth } from "@/hooks/useAuth";
import { useFollowup, type FollowupEtapa } from "@/hooks/useFollowup";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { isLumix } from "@/lib/lumix";

export const Route = createFileRoute("/followup")({
  head: () => ({
    meta: [
      { title: "Follow-up — Lumix - Mont Publishing" },
      { name: "description", content: "Leads que pararam de responder e foram retomadas." },
    ],
  }),
  component: FollowupPage,
});

const CORES_ETAPA = ["#80d7f8", "#e65ff5", "#f59e0b"];

/** Rodapé dos cards: um valor por etapa. */
function PorEtapa({
  etapas,
  valor,
}: {
  etapas: FollowupEtapa[];
  valor: (e: FollowupEtapa) => string;
}) {
  return (
    <div className="mt-3 space-y-1 border-t border-white/10 pt-2">
      {etapas.map((e) => (
        <div key={e.etapa} className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: CORES_ETAPA[e.etapa - 1] ?? "#6b7280" }}
            />
            <span className="text-gray-400">Etapa {e.etapa}</span>
          </div>
          <span className="text-gray-300 font-medium">{valor(e)}</span>
        </div>
      ))}
    </div>
  );
}

function pct(parte: number, total: number): number {
  return total > 0 ? (parte / total) * 100 : 0;
}

function FollowupPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const liberado = isLumix(user?.email);

  // Área só da Lumix: outro login volta para o dashboard (o banco também recusa a consulta).
  useEffect(() => {
    if (!authLoading && user && !liberado) navigate({ to: "/dashboard" });
  }, [authLoading, user, liberado, navigate]);

  const { data, loading, error, salvarConfig } = useFollowup(liberado);
  const c = data?.cards;
  const etapas = data?.etapas ?? [];
  const carregando = loading || !liberado;

  return (
    <AppLayout title="Follow-up" showProductFilter={false}>
      {liberado && (
        <div className="space-y-6">
          {error && (
            <div className="rounded-xl border border-[#ef4444]/30 bg-[#ef4444]/10 px-4 py-3 text-sm text-[#ef4444]">
              Não foi possível carregar o follow-up: {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              label="Leads em Follow-up"
              icon={Users}
              loading={carregando}
              value={formatNumber(c?.leads ?? 0)}
              subInfo="Pararam de responder e receberam mensagem"
              breakdown={
                <PorEtapa etapas={etapas} valor={(e) => `${formatNumber(e.enviados)} enviados`} />
              }
            />
            <MetricCard
              label="Leads Recuperadas"
              icon={TrendingUp}
              variant="success"
              loading={carregando}
              value={formatNumber(c?.recuperados ?? 0)}
              subInfo="Voltaram a responder depois do follow-up"
              breakdown={
                <PorEtapa
                  etapas={etapas}
                  valor={(e) => `${formatNumber(e.responderam)} responderam`}
                />
              }
            />
            <MetricCard
              label="Taxa de Recuperação"
              icon={Percent}
              variant="brand"
              loading={carregando}
              value={formatPercent(pct(c?.recuperados ?? 0, c?.leads ?? 0), 1)}
              subInfo="Recuperadas sobre leads em follow-up"
              breakdown={
                <PorEtapa
                  etapas={etapas}
                  valor={(e) => formatPercent(pct(e.responderam, e.enviados), 1)}
                />
              }
            />
            <MetricCard
              label="Vendas Depois do Follow-up"
              icon={BadgeDollarSign}
              variant="brand2"
              loading={carregando}
              value={formatNumber(c?.vendas ?? 0)}
              subInfo={`${formatCurrency(Number(c?.valor_vendas ?? 0))} pelo nosso link, depois da mensagem`}
            />
          </div>

          <div className="surface-panel px-6 py-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-[#888]">
            <span>
              Na fila agora:{" "}
              <strong className="text-white">{formatNumber(c?.na_fila_agora ?? 0)}</strong>
            </span>
            <span>
              Conversas em acompanhamento:{" "}
              <strong className="text-white">{formatNumber(c?.em_andamento ?? 0)}</strong>
            </span>
            <span>
              Etapas puladas pela IA:{" "}
              <strong className="text-white">{formatNumber(c?.pulados ?? 0)}</strong>
            </span>
            <span>
              Encerradas pela IA:{" "}
              <strong className="text-white">{formatNumber(c?.encerrados ?? 0)}</strong>
            </span>
            <span>
              Erros de envio:{" "}
              <strong className={(c?.erros ?? 0) > 0 ? "text-[#ef4444]" : "text-white"}>
                {formatNumber(c?.erros ?? 0)}
              </strong>
            </span>
          </div>

          <FollowupConfig
            config={data?.config ?? null}
            loading={carregando}
            onSalvar={salvarConfig}
          />
          <FollowupChart data={data?.chart ?? []} loading={carregando} />
          <FollowupTable rows={data?.rows ?? []} loading={carregando} />
        </div>
      )}
    </AppLayout>
  );
}

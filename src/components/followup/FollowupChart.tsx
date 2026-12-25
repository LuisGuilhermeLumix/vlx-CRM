import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDateLong, formatDateShort } from "@/lib/format";

interface Ponto {
  date: string;
  enviados: number;
  responderam: number;
}

const COR_ENVIADOS = "#80d7f8";
const COR_RESPONDERAM = "#22c55e";

interface TooltipProps {
  active?: boolean;
  payload?: { payload?: Ponto }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0]?.payload;
  if (!p || !label) return null;
  return (
    <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-4 py-3 text-xs shadow-lg min-w-[190px]">
      <p className="mb-2.5 text-[#666] font-medium">{formatDateLong(label)}</p>
      <div className="flex items-center justify-between gap-4 mb-1.5">
        <span style={{ color: COR_ENVIADOS }}>● Enviados</span>
        <span className="text-white font-semibold">{p.enviados}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span style={{ color: COR_RESPONDERAM }}>● Responderam</span>
        <span className="text-white font-semibold">{p.responderam}</span>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-[#888]">
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </div>
  );
}

export function FollowupChart({ data, loading }: { data: Ponto[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="surface-panel p-6 min-w-0 overflow-hidden">
        <div className="h-4 w-48 rounded animate-pulse bg-white/[0.04] mb-2" />
        <div className="h-3 w-64 rounded animate-pulse bg-white/[0.03] mb-5" />
        <div className="h-[220px] w-full rounded animate-pulse bg-white/[0.03]" />
      </div>
    );
  }

  return (
    <div className="surface-panel p-6 min-w-0 overflow-hidden">
      <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Follow-ups por dia</h2>
          <p className="text-xs text-[#555] mt-1">
            Mensagens enviadas e quantas tiveram resposta da lead
          </p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <LegendDot color={COR_ENVIADOS} label="Enviados" />
          <LegendDot color={COR_RESPONDERAM} label="Responderam" />
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: typeof window !== "undefined" && window.innerWidth < 768 ? 180 : 240,
        }}
      >
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 5, right: 8, left: -20, bottom: 0 }} barGap={2}>
            <CartesianGrid vertical={false} stroke="#1a1a1a" strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              stroke="#444"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatDateShort(v)}
            />
            <YAxis
              stroke="#444"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar
              dataKey="enviados"
              fill={COR_ENVIADOS}
              radius={[3, 3, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
            <Bar
              dataKey="responderam"
              fill={COR_RESPONDERAM}
              radius={[3, 3, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

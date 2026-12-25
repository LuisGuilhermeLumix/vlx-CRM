import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useFilters } from "@/hooks/useFilters";

export type FollowupAcao = "enviar" | "aguardar" | "encerrar" | "erro";

export interface FollowupConfig {
  ativo: boolean;
  /** Minutos sem resposta para cada uma das 3 etapas. */
  etapas_minutos: number[];
  /** Hora de Brasília em que o envio começa (incluída). */
  janela_inicio: number;
  /** Hora de Brasília em que o envio para (excluída). */
  janela_fim: number;
  atualizado_em: string;
}

export interface FollowupEtapa {
  etapa: number;
  enviados: number;
  responderam: number;
}

export interface FollowupRow {
  id: number;
  quando: string;
  nome: string | null;
  telefone: string;
  numero: string | null;
  etapa: number;
  acao: FollowupAcao;
  motivo: string | null;
  mensagem: string | null;
  erro: string | null;
  respondeu_em: string | null;
  comprou: boolean;
}

export interface FollowupPainel {
  config: FollowupConfig;
  cards: {
    leads: number;
    recuperados: number;
    vendas: number;
    valor_vendas: number;
    pulados: number;
    encerrados: number;
    erros: number;
    na_fila_agora: number;
    em_andamento: number;
  };
  etapas: FollowupEtapa[];
  chart: { date: string; enviados: number; responderam: number }[];
  rows: FollowupRow[];
}

export interface FollowupConfigInput {
  ativo?: boolean;
  etapas_minutos?: number[];
  janela_inicio?: number;
  janela_fim?: number;
}

/** Dados da área de Follow-up no período do filtro. `ativo = false` não consulta nada. */
export function useFollowup(ativo: boolean) {
  const { dateFrom, dateTo } = useFilters();
  const [data, setData] = useState<FollowupPainel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    if (!ativo) return;
    let cancelado = false;
    setLoading(true);
    supabase
      .rpc("vlx_fn_followup_painel", { p_inicio: dateFrom, p_fim: dateTo })
      .then(({ data: resposta, error: erro }) => {
        if (cancelado) return;
        if (erro) {
          setError(erro.message);
          setData(null);
        } else {
          setError(null);
          setData(resposta as FollowupPainel);
        }
        setLoading(false);
      });
    return () => {
      cancelado = true;
    };
  }, [ativo, dateFrom, dateTo, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  /** Salva a configuração. Devolve a mensagem de erro, ou null se deu certo. */
  const salvarConfig = useCallback(
    async (input: FollowupConfigInput): Promise<string | null> => {
      const { error: erro } = await supabase.rpc("vlx_fn_followup_config_salvar", {
        p_ativo: input.ativo ?? null,
        p_etapas: input.etapas_minutos ?? null,
        p_janela_inicio: input.janela_inicio ?? null,
        p_janela_fim: input.janela_fim ?? null,
      });
      if (erro) return erro.message;
      recarregar();
      return null;
    },
    [recarregar],
  );

  return { data, loading, error, recarregar, salvarConfig };
}

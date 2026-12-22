import { Badge } from "@/components/ui/badge";
import type { Analise, Risco } from "../detector";

const RISCO: Record<Risco, { texto: string; variante: "destructive" | "warning" | "secondary" }> = {
  alto: { texto: "Risco alto", variante: "destructive" },
  medio: { texto: "Risco médio", variante: "warning" },
  baixo: { texto: "Risco baixo", variante: "secondary" },
};

export default function Resposta({ analise }: { analise: Analise }) {
  const { risco, regra, sinais } = analise;

  return (
    <div className="max-w-[88%] rounded-lg rounded-tl-sm border bg-card p-3 text-sm leading-relaxed motion-safe:animate-entrar motion-reduce:animate-aparecer">
      <Badge variant={RISCO[risco].variante}>{RISCO[risco].texto}</Badge>

      {sinais.length > 0 ? (
        <>
          <h3 className="mt-3 font-medium">Sinais encontrados</h3>
          <ul className="mt-1 space-y-1.5">
            {sinais.map(({ sinal, trecho }) => (
              <li key={sinal.id}>
                {sinal.nome}
                <span className="block text-muted-foreground wrap-anywhere">“{trecho}”</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-3 font-medium">O que fazer agora</h3>
          <ul className="mt-1 list-disc space-y-1 pl-4 marker:text-muted-foreground">
            {sinais.map(({ sinal }) => (
              <li key={sinal.id}>{sinal.fazer}</li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2">
          Não encontrei nenhum dos sinais que conheço. Isso não garante que a mensagem é segura: na
          dúvida, confirme com quem enviou.
        </p>
      )}

      <p className="mt-3 border-t pt-2 text-xs text-muted-foreground">
        Regra {regra.id}: {regra.se}. Análise indicativa, pode errar. Confirme nos canais oficiais.
      </p>
    </div>
  );
}

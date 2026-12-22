import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { ArrowUpIcon, ForwardIcon, ShieldCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Textarea } from "@/components/ui/textarea";
import type { Analise } from "../detector";
import Resposta from "./Resposta";

export type Mensagem =
  | { id: number; de: "pessoa"; texto: string; remetente?: string }
  | { id: number; de: "bot"; analise: Analise };

interface Props {
  ref?: Ref<HTMLElement>;
  mensagens: Mensagem[];
  analisando: boolean;
  aoEnviar: (texto: string) => void;
  aoLimpar: () => void;
}

export function Chat({ ref, mensagens, analisando, aoEnviar, aoLimpar }: Props) {
  const [rascunho, setRascunho] = useState("");
  const conversaRef = useRef<HTMLDivElement>(null);

  // Rola só a conversa, nunca a página. Para no topo do último item, para o nível de risco
  // aparecer mesmo quando a resposta é mais alta que a conversa.
  useEffect(() => {
    const conversa = conversaRef.current;
    const ultimo = conversa?.lastElementChild as HTMLElement | null | undefined;
    if (conversa && ultimo) conversa.scrollTop = ultimo.offsetTop - 16;
  }, [mensagens]);

  const texto = rascunho.trim();
  const podeEnviar = texto !== "" && !analisando;

  function enviar() {
    if (!podeEnviar) return;
    aoEnviar(texto);
    setRascunho("");
  }

  function aoTeclar(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Escape") e.currentTarget.blur();
    // isComposing: o Enter que confirma um acento ou sugestão do teclado não envia.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      enviar();
    }
  }

  return (
    <section
      ref={ref}
      aria-label="Conversa com o bot"
      className="flex h-[40rem] max-h-[calc(100dvh-2rem)] scroll-my-4 flex-col overflow-hidden rounded-xl border"
    >
      <header className="flex min-h-14 items-center gap-3 border-b px-4 py-2">
        <ShieldCheckIcon aria-hidden className="size-5 text-primary" />
        <span className="flex-1 text-sm font-medium">Bot Rede Segura</span>
        {mensagens.length > 0 && (
          <Button variant="ghost" size="sm" className="-mr-2" onClick={aoLimpar}>
            Limpar
            <Kbd className="max-sm:hidden">R</Kbd>
          </Button>
        )}
      </header>

      <div
        ref={conversaRef}
        role="log"
        aria-label="Mensagens"
        tabIndex={0}
        className="relative flex-1 space-y-4 overflow-y-auto overscroll-contain bg-muted/50 p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50"
      >
        <div className="max-w-[88%] rounded-lg rounded-tl-sm border bg-card p-3 text-sm leading-relaxed">
          Olá! Encaminhe uma mensagem suspeita e eu mostro os sinais de risco.
          <p className="mt-1 text-muted-foreground">
            Não envie senhas, códigos nem dados bancários.
          </p>
        </div>

        {mensagens.map((m) =>
          m.de === "pessoa" ? (
            <div
              key={m.id}
              className="ml-auto w-fit max-w-[88%] rounded-lg rounded-tr-sm bg-primary p-3 text-sm leading-relaxed text-primary-foreground"
            >
              {m.remetente && (
                <p className="mb-1 flex items-center gap-1.5 text-xs text-primary-foreground/85">
                  <ForwardIcon aria-hidden className="size-3.5 shrink-0" />
                  Encaminhada de {m.remetente}
                </p>
              )}
              <p className="whitespace-pre-wrap wrap-anywhere">{m.texto}</p>
            </div>
          ) : (
            <Resposta key={m.id} analise={m.analise} />
          ),
        )}

        {analisando && <p className="text-sm text-muted-foreground">Analisando a mensagem</p>}
      </div>

      <form
        className="border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
      >
        <div className="flex items-end gap-2">
          <Textarea
            aria-label="Mensagem suspeita"
            placeholder="Cole a mensagem aqui"
            rows={1}
            maxLength={2000}
            className="max-h-32 min-h-10 resize-none"
            value={rascunho}
            onChange={(e) => setRascunho(e.target.value)}
            onKeyDown={aoTeclar}
          />
          <Button
            type="submit"
            size="icon"
            className="size-10"
            aria-label="Analisar mensagem"
            disabled={!podeEnviar}
          >
            <ArrowUpIcon aria-hidden />
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          A análise roda no seu navegador. Nada é enviado nem guardado.
        </p>
      </form>
    </section>
  );
}

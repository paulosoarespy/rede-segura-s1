import { useCallback, useEffect, useRef, useState } from "react";
import { InfoIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { CENARIOS } from "../cenarios";
import { analisar } from "../detector";
import { Chat, type Mensagem } from "./Chat";
import { Moldura } from "./Moldura";
import { estaDigitando, temModificador } from "./teclado";

/** Pausa antes da resposta, para a conversa ter ritmo. A análise em si é imediata. */
const ESPERA_MS = 600;

export default function Prototipo() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const proximoId = useRef(1);
  const chatRef = useRef<HTMLElement>(null);

  // A última mensagem da pessoa ainda está sem resposta.
  const pendente = mensagens.at(-1)?.de === "pessoa" ? mensagens.at(-1)! : null;

  const enviar = useCallback(
    (texto: string, remetente?: string) => {
      if (pendente) return;
      setMensagens((m) => [...m, { id: proximoId.current++, de: "pessoa", texto, remetente }]);
      // No celular a conversa fica abaixo dos exemplos.
      chatRef.current?.scrollIntoView({ block: "nearest" });
    },
    [pendente],
  );

  const limpar = useCallback(() => setMensagens([]), []);

  useEffect(() => {
    if (pendente?.de !== "pessoa") return;
    const analise = analisar(pendente.texto);
    const t = setTimeout(
      () => setMensagens((m) => [...m, { id: proximoId.current++, de: "bot", analise }]),
      ESPERA_MS,
    );
    return () => clearTimeout(t);
  }, [pendente]);

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (temModificador(e) || estaDigitando(e)) return;
      const cenario = CENARIOS[Number(e.key) - 1];
      if (cenario) enviar(cenario.mensagem, cenario.remetente);
      else if (e.key.toLowerCase() === "r") limpar();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [enviar, limpar]);

  return (
    <Moldura>
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-14">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Isso é golpe?
          </h1>
          <p className="mt-4 text-lg text-pretty text-muted-foreground">
            Cole uma mensagem suspeita. O bot aponta os sinais de golpe, o nível de risco e o que
            fazer agora.
          </p>

          <Alert role="note" className="mt-8">
            <InfoIcon aria-hidden />
            <AlertTitle>Protótipo de uma ideia de projeto</AlertTitle>
            <AlertDescription>
              A análise procura palavras e expressões por regras, sem IA. O bot proposto no
              projeto usaria processamento de linguagem natural.
            </AlertDescription>
          </Alert>

          <section className="mt-10" aria-labelledby="exemplos">
            <h2 id="exemplos" className="text-lg font-semibold tracking-tight">
              Mensagens de exemplo
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Textos fictícios. Escolha um para encaminhar ao bot.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {CENARIOS.map((c, i) => (
                <Button
                  key={c.id}
                  variant="outline"
                  className="h-11 justify-between max-sm:px-3"
                  disabled={pendente !== null}
                  onClick={() => enviar(c.mensagem, c.remetente)}
                >
                  {c.rotulo}
                  <Kbd className="max-sm:hidden">{i + 1}</Kbd>
                </Button>
              ))}
            </div>
          </section>
        </div>

        <Chat
          ref={chatRef}
          mensagens={mensagens}
          analisando={pendente !== null}
          aoEnviar={enviar}
          aoLimpar={limpar}
        />
      </div>
    </Moldura>
  );
}

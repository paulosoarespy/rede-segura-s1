import type { ReactNode } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const URL_SLIDES = `${import.meta.env.BASE_URL}slides.pdf`;

/** Topo e rodapé, com o conteúdo direto na página. */
export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b px-5 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 py-3">
          <span className="font-semibold tracking-tight">Rede Segura</span>
          <a
            href={URL_SLIDES}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "-mr-2.5 text-muted-foreground",
            )}
          >
            Slides da apresentação
            <ExternalLinkIcon aria-hidden />
          </a>
        </div>
      </header>
      <main className="flex-1 px-5 py-8 sm:px-8 sm:py-12">{children}</main>
      <footer className="mx-auto w-full max-w-5xl px-5 pb-5 text-center text-sm text-muted-foreground sm:px-8">
        Projeto de Introdução à Extensão, UFTM, 2026
      </footer>
    </div>
  );
}

/** Dentro de um campo de texto, letras e números são digitação, não atalho. */
export function estaDigitando(e: KeyboardEvent): boolean {
  const alvo = e.target as HTMLElement | null;
  return Boolean(alvo?.closest?.("textarea, input"));
}

/** Atalhos de uma letra só valem sem ctrl, cmd ou alt (ctrl+R recarrega a página). */
export function temModificador(e: KeyboardEvent): boolean {
  return e.ctrlKey || e.metaKey || e.altKey;
}

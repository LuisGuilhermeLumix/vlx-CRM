/**
 * Logins da Lumix. A área de Follow-up só aparece para eles.
 * A regra que vale de verdade está no banco (função `vlx_fn_is_lumix`):
 * esta lista só decide o que o menu mostra.
 */
const LUMIX_EMAILS = ["luisguilherme.lumix@gmail.com", "hercules.lumixcomercial@gmail.com"];

export function isLumix(email: string | null | undefined): boolean {
  return !!email && LUMIX_EMAILS.includes(email.trim().toLowerCase());
}

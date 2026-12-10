// Classes do Tailwind reaproveitadas em várias telas. Mudar aqui muda o
// visual do site inteiro (antes cada página tinha a sua cópia).

// ---------- CAMPOS ----------
const campoBase =
  "w-full py-3 border-[1.5px] rounded-sm text-[0.95rem] transition bg-surface placeholder:text-ink-muted " +
  "focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_var(--color-primary-light)]";

export const input = `${campoBase} px-3.5 border-line`;
// Campo com ícone à esquerda (o ícone fica em <Icon className={iconeDoCampo} />)
export const inputComIcone = `${campoBase} pl-11 pr-3.5 border-line`;
export const iconeDoCampo = "size-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none";
export const inputErro = "!border-danger";
export const rotulo = "block font-semibold text-[0.9rem] mb-2 text-ink";
export const msgErro = "mt-1.5 text-[0.82rem] text-danger-dark";

// ---------- CARTÕES ----------
export const card = "bg-surface border border-line rounded-md shadow-sm";
export const cardSecao = `${card} px-5 py-5 md:px-7 md:py-6 mb-5`;

// ---------- BOTÕES ----------
const botaoBase =
  "inline-flex items-center justify-center gap-2 font-heading font-semibold rounded-full whitespace-nowrap transition " +
  "active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100";

const TAMANHOS = {
  md: "px-[22px] py-3 text-[0.95rem]",
  sm: "px-4 py-2 text-[0.85rem]",
};

const VARIANTES = {
  primario: "bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow-md",
  destaque: "bg-accent text-white shadow-sm hover:bg-accent-dark hover:shadow-md",
  sucesso: "bg-success text-white shadow-sm hover:bg-success-dark hover:shadow-md",
  contorno: "bg-transparent text-primary border-[1.5px] border-primary hover:bg-primary-light",
  perigo: "bg-transparent text-danger border-[1.5px] border-danger hover:bg-danger-light",
  fantasma: "bg-transparent text-ink-secondary hover:bg-line hover:text-ink",
  branco: "bg-white text-primary-dark shadow-sm hover:bg-primary-soft hover:shadow-md",
};

// botao("primario"), botao("contorno", { tamanho: "sm", largo: true })
export const botao = (variante = "primario", { tamanho = "md", largo = false } = {}) =>
  `${botaoBase} ${TAMANHOS[tamanho]} ${VARIANTES[variante]}${largo ? " w-full" : ""}`;

// Botão redondo só com ícone (setas do carrossel, fechar painel…)
export const botaoIcone =
  "inline-flex items-center justify-center size-11 rounded-full bg-surface border border-line text-ink-secondary transition hover:bg-line hover:text-ink";

// ---------- SELOS ----------
export const selo = "inline-flex items-center gap-1.5 text-[0.78rem] font-semibold px-3 py-[5px] rounded-full";
export const seloCategoria = "self-start rounded-full bg-primary-light text-primary text-[0.75rem] font-semibold px-2.5 py-0.5";

// Cores de cada status de pedido/chamado.
export const STATUS_PEDIDO = {
  aguardando: ["Aguardando", "bg-warning-light text-warning-dark"],
  confirmado: ["Confirmado", "bg-info-light text-primary-dark"],
  concluido: ["Concluído", "bg-success-light text-success-dark"],
  cancelado: ["Cancelado", "bg-danger-light text-danger-dark"],
  recusado: ["Recusado", "bg-danger-light text-danger-dark"],
};

// Ícone do Boxicons (https://boxicons.com). Ex.: <Icon name="star" className="size-5 text-warning" />
//
// O tamanho vem das classes de tamanho do Tailwind (size-4, size-5…): o glifo
// ocupa a altura da caixa (ver .icone em public/css/base.css). A cor vem de text-*.

// Nome usado no projeto -> classe do Boxicons
const ICONES = {
  "arrow-right": "bx-right-arrow-alt",
  "briefcase-outline": "bx-briefcase",
  broom: "bx-spray-can",
  calendar: "bx-calendar",
  "cash-multiple": "bx-money",
  "chat-outline": "bx-chat",
  check: "bx-check",
  "check-circle": "bxs-check-circle",
  "check-decagram": "bxs-badge-check",
  "checkbox-marked-circle-outline": "bx-check-circle",
  "chevron-left": "bx-chevron-left",
  "chevron-right": "bx-chevron-right",
  "clipboard-clock-outline": "bx-clipboard",
  "clock-outline": "bx-time-five",
  close: "bx-x",
  "credit-card-outline": "bx-credit-card",
  "file-document-outline": "bx-file",
  flower: "bx-leaf",
  "format-paint": "bx-paint-roll",
  "hammer-wrench": "bxs-wrench",
  "lightning-bolt": "bxs-bolt",
  "lock-outline": "bx-lock-alt",
  magnify: "bx-search",
  "map-marker": "bxs-map",
  "map-outline": "bx-map-alt",
  menu: "bx-menu",
  "pipe-wrench": "bx-wrench",
  plus: "bx-plus",
  qrcode: "bx-qr",
  star: "bxs-star",
  "table-chair": "bx-chair",
  tune: "bx-slider-alt",
};

export default function Icon({ name, className = "" }) {
  const classe = ICONES[name] ?? `bx-${name}`; // aceita também o nome do Boxicons direto ("bx-home" -> name="home")
  return (
    <span className={`icone inline-flex items-center justify-center shrink-0 align-middle ${className}`} aria-hidden="true">
      <i className={`bx ${classe}`} />
    </span>
  );
}

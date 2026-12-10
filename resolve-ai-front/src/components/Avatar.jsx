import { corAvatar, iniciais } from "../lib/formatar.js";

const TAMANHOS = {
  sm: "size-9 text-[0.8rem]",
  md: "size-14 text-[1.1rem]",
  lg: "size-24 text-[1.8rem]",
  xl: "size-32 text-[2.2rem]",
};

// Círculo colorido com as iniciais (não temos fotos reais).
export default function Avatar({ nome, id, tamanho = "md", className = "" }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-heading font-semibold text-white shrink-0 ${TAMANHOS[tamanho]} ${corAvatar(id)} ${className}`}
      aria-hidden="true"
    >
      {iniciais(nome)}
    </div>
  );
}

// Formata número como moeda brasileira: 98 -> "R$ 98,00"
export const brl = (valor) =>
  Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// Formata km com vírgula: 1.8 -> "1,8 km". Sem valor (sem coordenadas) -> null.
export const km = (valor) =>
  valor === null || valor === undefined
    ? null
    : `${Number(valor).toFixed(1).replace(".", ",")} km`;

// Iniciais para o avatar: "Rafael Mendes" -> "RM"
export const iniciais = (nome = "") =>
  nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

// Cor de avatar estável para cada id (classes avatar-c1..c5 do base.css).
export const corAvatar = (id = 0) =>
  `avatar-c${(Math.abs(Number(id) || String(id).length) % 5) + 1}`;

// "2026-09-22" -> Date local (sem o deslocamento de fuso do new Date("2026-09-22")).
const paraDate = (iso) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d);
};

// Date -> "AAAA-MM-DD" no fuso local.
export const paraISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const hojeISO = () => paraISO(new Date());

export const somarDias = (iso, dias) => {
  const d = paraDate(iso);
  d.setDate(d.getDate() + dias);
  return paraISO(d);
};

// "2026-09-22", "10:30" -> "Terça-feira, 22 de setembro de 2026 · 10:30"
export function dataLonga(iso, horario) {
  const texto = paraDate(iso).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const capitalizado = texto.charAt(0).toUpperCase() + texto.slice(1);
  return horario ? `${capitalizado} · ${horario}` : capitalizado;
}

// "2026-09-22", "10:30" -> "22 de setembro, 10:30"
export const dataMedia = (iso, horario) =>
  `${paraDate(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}${horario ? `, ${horario}` : ""}`;

// "2026-09-03" -> "03/09/2026"
export const dataCurta = (iso) => paraDate(iso).toLocaleDateString("pt-BR");

// Hoje / Amanhã / "Sex, 25/09"
export function diaRelativo(iso) {
  const hoje = hojeISO();
  const dias = Math.round((paraDate(iso) - paraDate(hoje)) / 86_400_000);

  if (dias === 0) return "Hoje";
  if (dias === 1) return "Amanhã";
  if (dias === -1) return "Ontem";
  return paraDate(iso)
    .toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
    })
    .replace(".", "");
}

// Dia da semana curto e dia do mês: "2026-09-22" -> { semana: "Ter", dia: "22" }
export function diaDaAgenda(iso) {
  const d = paraDate(iso);
  const semana = d
    .toLocaleDateString("pt-BR", { weekday: "short" })
    .replace(".", "");
  return {
    semana: semana.charAt(0).toUpperCase() + semana.slice(1),
    dia: String(d.getDate()),
  };
}

// "2025-03-10" -> "2025"
export const ano = (iso) => (iso ? iso.slice(0, 4) : "");

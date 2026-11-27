// Datas são guardadas como "AAAA-MM-DD" (dia local) e horários como "HH:MM".

const doisDigitos = (n) => String(n).padStart(2, "0");

export const paraISODate = (d) =>
  `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;

export const hojeISO = () => paraISODate(new Date());

export function somarDias(isoDate, dias) {
  const [a, m, d] = isoDate.split("-").map(Number);
  return paraISODate(new Date(a, m - 1, d + dias));
}

// Aceita "AAAA-MM-DD" válido; devolve null se for inválido.
export function validarISODate(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const [a, m, d] = texto.split("-").map(Number);
  const data = new Date(a, m - 1, d);
  return data.getFullYear() === a && data.getMonth() === m - 1 && data.getDate() === d ? texto : null;
}

// Junta data + horário num Date local.
export function dataHora(isoDate, horario = "00:00") {
  const [a, m, d] = isoDate.split("-").map(Number);
  const [h, min] = horario.split(":").map(Number);
  return new Date(a, m - 1, d, h, min);
}

// "+3" / "-10" -> data relativa a hoje; qualquer outra coisa é devolvida como está.
export function resolverDataRelativa(valor) {
  if (typeof valor === "string" && /^[+-]\d+$/.test(valor)) return somarDias(hojeISO(), Number(valor));
  return valor;
}

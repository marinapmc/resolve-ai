// Remove acentos e põe em minúsculas, para "eletrica" achar "Elétrica".
export const normalizar = (texto) =>
  String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

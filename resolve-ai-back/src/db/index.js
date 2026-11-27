// "Banco de dados" em arquivo JSON (src/data/db.json).
//
// O arquivo é lido a cada operação, então dá para editá-lo à mão com o
// servidor rodando. Se ele não existir, é gerado a partir do seed.json.

import fs from "node:fs";
import { DB_PATH, salvar } from "./arquivo.js";
import { gerarBanco } from "../scripts/seed.js";

export { DB_PATH, salvar };

function garantirArquivo() {
  if (!fs.existsSync(DB_PATH)) {
    salvar(gerarBanco());
    console.log(`Banco criado a partir do seed em ${DB_PATH}`);
  }
}

// Lê o banco inteiro (cópia nova a cada chamada).
export function ler() {
  garantirArquivo();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

// Lê, deixa a função alterar os dados e salva. Tudo síncrono, então duas
// requisições não intercalam no meio de uma alteração. Se a função lançar
// um erro, nada é salvo. O valor devolvido pela função é repassado.
export function transacao(fn) {
  const dados = ler();
  const resultado = fn(dados);
  salvar(dados);
  return resultado;
}

// Próximo id numérico de uma coleção.
export const proximoId = (lista) => lista.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;

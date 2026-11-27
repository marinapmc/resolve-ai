// Leitura/escrita do arquivo JSON, sem dependências do resto do app
// (usado pelo db/index.js e pelo script de seed).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");
export const DB_PATH = process.env.DB_PATH || path.join(DIR, "db.json");

// Escrita atômica: grava num temporário e renomeia, para nunca deixar o JSON pela metade.
export function salvar(dados) {
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2) + "\n");
  fs.renameSync(tmp, DB_PATH);
}

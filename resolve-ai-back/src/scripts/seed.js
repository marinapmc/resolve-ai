// Gera o banco (src/data/db.json) a partir de src/data/seed.json.
// Uso: npm run seed   (sobrescreve o db.json atual)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gerarHashSenha } from "../lib/auth.js";
import { resolverDataRelativa } from "../lib/datas.js";
import { distanciaKm } from "../lib/geo.js";

const DIR_DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");
const SEED_PATH = path.join(DIR_DATA, "seed.json");

export function gerarBanco() {
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, "utf8"));
  const { config } = seed;
  const agora = Date.now();
  const proPorId = new Map(seed.profissionais.map((p) => [p.id, p]));

  const profissionais = seed.profissionais.map((p) => ({
    verificado: false,
    disponivel: true,
    chamadosConcluidos: 0,
    tempoRespostaMin: 30,
    sobre: p.descricao,
    cidade: config.cidade,
    ...p,
  }));

  const usuarios = seed.usuarios.map(({ senha, ...u }) => ({
    notaCliente: null,
    clienteDesde: new Date().toISOString().slice(0, 10),
    ...u,
    senhaHash: gerarHashSenha(senha),
  }));

  const avaliacoes = seed.avaliacoes.map((a) => ({ ...a, data: resolverDataRelativa(a.data) }));

  const pedidos = seed.pedidos.map(({ criadoHaMin = 0, avaliacao, ...p }) => {
    const pro = proPorId.get(p.profissionalId);
    const valorServico = p.valorServico ?? pro.precoBase;
    const criadoEm = new Date(agora - criadoHaMin * 60_000);
    const data = resolverDataRelativa(p.data);
    return {
      ...p,
      data,
      distanciaKm: distanciaKm(pro, p),
      valorServico,
      taxa: config.taxaPlataforma,
      total: valorServico + config.taxaPlataforma,
      pagamento: { parcelas: 1, ...p.pagamento },
      avaliacao: avaliacao ? { ...avaliacao, data } : null,
      criadoEm: criadoEm.toISOString(),
      expiraEm: new Date(criadoEm.getTime() + config.minutosParaResponder * 60_000).toISOString(),
    };
  });

  return {
    config,
    categorias: seed.categorias,
    pluralCategoria: seed.pluralCategoria,
    atendimentos: seed.atendimentos,
    profissionais,
    usuarios,
    avaliacoes,
    pedidos,
  };
}

// Executado direto pelo terminal (npm run seed)?
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { salvar, DB_PATH } = await import("../db/arquivo.js");
  salvar(gerarBanco());
  console.log(`Banco recriado em ${DB_PATH}`);
}

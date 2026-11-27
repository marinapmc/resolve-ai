import { ler, proximoId, transacao } from "../db/index.js";
import { conferirSenha, gerarHashSenha, gerarToken } from "../lib/auth.js";
import { usuarioPublico } from "../lib/apresentar.js";
import { hojeISO } from "../lib/datas.js";
import { conflito, naoAutenticado, requisicaoInvalida } from "../lib/erros.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const respostaComToken = (usuario) => ({
  token: gerarToken({ sub: usuario.id, tipo: usuario.tipo }),
  usuario: usuarioPublico(usuario),
});

// POST /api/auth/cadastro
// { nome, email, senha, tipo: "cliente" | "prestador", categoria?, bairro?, precoBase?, descricao? }
export function cadastrar(req, res) {
  const { nome, email, senha, tipo = "cliente", categoria, bairro, precoBase, descricao } = req.body ?? {};
  const emailNorm = String(email ?? "").trim().toLowerCase();

  const campos = {};
  if (!String(nome ?? "").trim()) campos.nome = "Informe seu nome.";
  if (!EMAIL_RE.test(emailNorm)) campos.email = "Informe um e-mail válido.";
  if (String(senha ?? "").length < 6) campos.senha = "A senha precisa ter pelo menos 6 caracteres.";
  if (!["cliente", "prestador"].includes(tipo)) campos.tipo = "Tipo deve ser cliente ou prestador.";

  const db = ler();
  if (tipo === "prestador") {
    if (!db.categorias.includes(categoria)) campos.categoria = "Escolha uma categoria válida.";
    if (!String(bairro ?? "").trim()) campos.bairro = "Informe o bairro onde você atende.";
    if (!(Number(precoBase) > 0)) campos.precoBase = "Informe um preço base maior que zero.";
  }
  if (Object.keys(campos).length) throw requisicaoInvalida("Confira os dados do cadastro.", campos);

  const usuario = transacao((dados) => {
    if (dados.usuarios.some((u) => u.email === emailNorm)) throw conflito("Já existe uma conta com esse e-mail.");

    const novo = {
      id: proximoId(dados.usuarios),
      nome: nome.trim(),
      email: emailNorm,
      tipo,
      clienteDesde: hojeISO(),
      notaCliente: null,
      senhaHash: gerarHashSenha(senha),
    };

    if (tipo === "prestador") {
      const pro = {
        id: proximoId(dados.profissionais),
        nome: novo.nome,
        categoria,
        nota: 0,
        avaliacoes: 0,
        distanciaKm: 0,
        bairro: bairro.trim(),
        precoBase: Number(precoBase),
        atendimento: ["domicilio"],
        descricao: String(descricao ?? "").trim() || `${categoria} em ${dados.config.cidade}.`,
        sobre: String(descricao ?? "").trim() || `${categoria} em ${dados.config.cidade}.`,
        verificado: false,
        disponivel: true,
        chamadosConcluidos: 0,
        tempoRespostaMin: 30,
      };
      dados.profissionais.push(pro);
      novo.profissionalId = pro.id;
    }

    dados.usuarios.push(novo);
    return novo;
  });

  res.status(201).json(respostaComToken(usuario));
}

// POST /api/auth/login  { email, senha }
export function login(req, res) {
  const { email, senha } = req.body ?? {};
  const usuario = ler().usuarios.find((u) => u.email === String(email ?? "").trim().toLowerCase());
  if (!usuario || !conferirSenha(String(senha ?? ""), usuario.senhaHash)) {
    throw naoAutenticado("E-mail ou senha incorretos.");
  }
  res.json(respostaComToken(usuario));
}

// GET /api/auth/me
export function eu(req, res) {
  res.json({ usuario: usuarioPublico(req.usuario) });
}

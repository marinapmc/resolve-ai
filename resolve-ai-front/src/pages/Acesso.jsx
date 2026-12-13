import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";

import CampoCidade from "../components/CampoCidade.jsx";
import Icon from "../components/Icon.jsx";
import { Aviso } from "../components/Estado.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { localPadrao } from "../lib/geo.js";
import { botao, input } from "../lib/ui.js";

// Telas de login (/entrar) e cadastro (/cadastro).

// input sem a cor da borda (propsInput põe a normal ou a de erro)
const inputCls = input.replace("border-line", "");
const btnPrimary = botao("primario", { largo: true });

// Para onde ir depois de entrar: o "voltar" da URL (só caminhos internos) ou a área do usuário.
function destino(params, usuario) {
  const voltar = params.get("voltar");
  if (voltar && voltar.startsWith("/") && !voltar.startsWith("//")) return voltar;
  return usuario.tipo === "prestador" ? "/prestador" : "/pedidos";
}

function Campo({ id, label, erro, children }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block font-semibold text-[0.9rem] mb-2 text-ink">{label}</label>
      {children}
      {erro && <p id={`${id}-erro`} role="alert" className="mt-1.5 text-[0.82rem] text-danger-dark">{erro}</p>}
    </div>
  );
}

function Moldura({ titulo, subtitulo, children, rodape }) {
  return (
    <main id="main">
      <div className="container pt-10 pb-16">
        <section className="bg-surface border border-line rounded-md shadow-sm px-5 py-7 sm:px-7 sm:py-8 max-w-[460px] mx-auto">
          <div className="flex justify-center mb-4">
            <Icon name="hammer-wrench" className="box-content size-6 p-3 rounded-md bg-brand text-white" />
          </div>
          <h1 className="text-center text-[1.6rem] mb-1">{titulo}</h1>
          <p className="text-center text-ink-muted mb-6">{subtitulo}</p>
          {children}
          <p className="text-center text-[0.9rem] mt-5">{rodape}</p>
        </section>
      </div>
    </main>
  );
}

const propsInput = (id, erros) => ({
  id,
  name: id,
  "aria-invalid": Boolean(erros[id]),
  "aria-describedby": erros[id] ? `${id}-erro` : undefined,
  className: `${inputCls} ${erros[id] ? "border-danger" : "border-line"}`,
});

export function Entrar() {
  const { usuario, entrar } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", senha: "" });
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destino(params, usuario)} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const u = await entrar(form.email, form.senha);
      navigate(destino(params, u), { replace: true });
    } catch (err) {
      setErro(err.message);
      setEnviando(false);
    }
  };

  const qs = params.toString();

  return (
    <Moldura
      titulo="Entrar"
      subtitulo="Acesse sua conta para acompanhar seus pedidos"
      rodape={<>Ainda não tem conta? <Link to={`/cadastro${qs ? `?${qs}` : ""}`} className="text-primary font-semibold">Cadastre-se</Link></>}
    >
      <form onSubmit={enviar} noValidate>
        <Aviso>{erro}</Aviso>
        <Campo id="email" label="E-mail">
          <input {...propsInput("email", {})} type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Campo>
        <Campo id="senha" label="Senha">
          <input {...propsInput("senha", {})} type="password" autoComplete="current-password" required value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} />
        </Campo>
        <button type="submit" className={`${btnPrimary} mt-2`} disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
      <p className="text-ink-muted text-[0.82rem] text-center mt-4 bg-page rounded-sm px-3 py-2.5">
        Contas de teste (senha <strong>123456</strong>): cliente@resolveai.com · prestador@resolveai.com
      </p>
    </Moldura>
  );
}

export function Cadastro() {
  const { usuario, cadastrar } = useAuth();

  const [params] = useSearchParams();

  const navigate = useNavigate();

  const { dados: meta } = useApi("/categorias");

  const [form, setForm] = useState({
    tipo: params.get("tipo") === "prestador" ? "prestador" : "cliente",
    nome: "",
    email: "",
    senha: "",
    categoria: "",
    bairro: "",
    precoBase: "",
    descricao: "",
  });
  
  const [cidade, setCidade] = useState(localPadrao);
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destino(params, usuario)} replace />;

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  const prestador = form.tipo === "prestador";

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setErros({});
    setEnviando(true);
    const { categoria, bairro, precoBase, descricao, ...base } = form;
    try {
      const dadosPrestador = { categoria, bairro, cidade: cidade?.rotulo, precoBase: Number(precoBase), descricao };
      const u = await cadastrar(prestador ? { ...base, ...dadosPrestador } : base);
      navigate(destino(params, u), { replace: true });
    } catch (err) {
      setErro(err.message);
      setErros(err.campos ?? {});
      setEnviando(false);
    }
  };

  const qs = params.toString();
  return (
    <Moldura
      titulo="Criar conta"
      subtitulo="Contrate serviços ou ofereça os seus pelo ResolveAí"
      rodape={<>Já tem conta? <Link to={`/entrar${qs ? `?${qs}` : ""}`} className="text-primary font-semibold">Entrar</Link></>}
    >
      <form onSubmit={enviar} noValidate>
        <div role="radiogroup" aria-label="Tipo de conta" className="grid grid-cols-2 gap-2 mb-5">
          {[["cliente", "Quero contratar"], ["prestador", "Quero atender"]].map(([valor, rotulo]) => (
            <label
              key={valor}
              className="block py-2.5 px-2 border-[1.5px] border-line rounded-sm font-semibold text-[0.9rem] text-center text-ink cursor-pointer transition has-[:checked]:border-primary has-[:checked]:bg-primary-light has-[:checked]:text-primary-dark"
            >
              <input type="radio" name="tipo" value={valor} className="sr-only" checked={form.tipo === valor} onChange={mudar("tipo")} />
              {rotulo}
            </label>
          ))}
        </div>

        <Aviso>{erro}</Aviso>

        <Campo id="nome" label="Nome completo" erro={erros.nome}>
          <input {...propsInput("nome", erros)} type="text" autoComplete="name" value={form.nome} onChange={mudar("nome")} />
        </Campo>
        <Campo id="email" label="E-mail" erro={erros.email}>
          <input {...propsInput("email", erros)} type="email" autoComplete="email" value={form.email} onChange={mudar("email")} />
        </Campo>
        <Campo id="senha" label="Senha (mínimo 6 caracteres)" erro={erros.senha}>
          <input {...propsInput("senha", erros)} type="password" autoComplete="new-password" value={form.senha} onChange={mudar("senha")} />
        </Campo>

        {prestador && (
          <>
            <Campo id="categoria" label="Categoria" erro={erros.categoria}>
              <select {...propsInput("categoria", erros)} value={form.categoria} onChange={mudar("categoria")}>
                <option value="">Selecione…</option>
                {(meta?.categorias ?? []).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Campo>
            <Campo id="cidade-cadastro" label="Cidade onde atende" erro={erros.cidade}>
              <CampoCidade id="cidade-cadastro" valor={cidade} aoMudar={setCidade} className={`${inputCls} pl-11 border-line`} rotulo="Cidade onde atende" />
            </Campo>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
              <Campo id="bairro" label="Bairro onde atende" erro={erros.bairro}>
                <input {...propsInput("bairro", erros)} type="text" value={form.bairro} onChange={mudar("bairro")} />
              </Campo>
              <Campo id="precoBase" label="Preço base (R$)" erro={erros.precoBase}>
                <input {...propsInput("precoBase", erros)} type="number" min="1" inputMode="numeric" value={form.precoBase} onChange={mudar("precoBase")} />
              </Campo>
            </div>
            <Campo id="descricao" label="Descrição do seu serviço (opcional)">
              <textarea {...propsInput("descricao", erros)} className={`${inputCls} border-line resize-y min-h-[80px]`} value={form.descricao} onChange={mudar("descricao")} />
            </Campo>
          </>
        )}

        <button type="submit" className={`${btnPrimary} mt-2`} disabled={enviando}>
          {enviando ? "Criando conta…" : "Criar conta"}
        </button>
      </form>
    </Moldura>
  );
}

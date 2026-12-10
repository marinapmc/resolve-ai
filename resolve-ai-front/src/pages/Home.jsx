import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "../components/Avatar.jsx";
import CampoCidade from "../components/CampoCidade.jsx";
import Icon from "../components/Icon.jsx";
import { useApi } from "../hooks/useApi.js";
import { localPadrao } from "../lib/geo.js";
import { botao, botaoIcone, iconeDoCampo } from "../lib/ui.js";

const campoHero =
  "w-full pl-11 pr-3.5 py-3 border-[1.5px] rounded-sm text-[0.95rem] transition focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_var(--color-primary-light)] border-transparent bg-page focus:bg-surface placeholder:text-ink-muted";

const NUMEROS = [
  ["4.8", "avaliação média"],
  ["12 mil+", "chamados concluídos"],
  ["48", "cidades atendidas"],
];

const CATEGORIAS = [
  ["lightning-bolt", "Eletricista", "?categoria=Eletricista"],
  ["pipe-wrench", "Encanador", "?categoria=Encanador"],
  ["broom", "Diarista", "?categoria=Diarista"],
  ["format-paint", "Pintor", "?categoria=Pintor"],
  ["flower", "Jardinagem", "?categoria=Jardinagem"],
  ["table-chair", "Montador de móveis", "?q=montador"],
];

const PASSOS = [
  ["Busque e compare", "Filtre por preço, distância e avaliação para achar o profissional ideal."],
  ["Agende e pague com segurança", "Escolha o horário, descreva o problema e pague pelo app, sem surpresas."],
  ["Acompanhe e avalie", "Veja o status do chamado em tempo real e avalie o serviço ao final."],
];

function TituloSecao({ titulo, subtitulo, children }) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap mb-7">
      <div>
        <h2>{titulo}</h2>
        <p className="mt-1.5">{subtitulo}</p>
      </div>
      {children}
    </div>
  );
}

export default function Home() {
  const carouselRef = useRef(null);
  const scrollCarousel = (left) => carouselRef.current?.scrollBy({ left, behavior: "smooth" });
  const navigate = useNavigate();

  // Profissionais em destaque vêm da API (GET /api/profissionais/destaques).
  const { dados: destaques, erro: erroDestaques } = useApi("/profissionais/destaques", { limite: 8 });

  const [local, setLocal] = useState(localPadrao);

  const formRef = useRef(null);

  // Vai para o catálogo levando o texto e a cidade (ou a localização do usuário).
  // `confirmado` vem do Enter no campo de cidade; no botão, vale o texto do campo
  // (o catálogo confere a cidade).
  const irParaCatalogo = (confirmado) => {
    const dados = new FormData(formRef.current);
    const q = dados.get("q")?.toString().trim();
    const texto = dados.get("cidade")?.toString().trim();
    const loc = confirmado !== undefined ? confirmado : local?.rotulo === texto ? local : texto ? { rotulo: texto } : null;

    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (loc) qs.set("cidade", loc.rotulo);
    if (loc?.fonte === "gps") {
      qs.set("lat", loc.lat);
      qs.set("lng", loc.lng);
    }
    navigate(`/catalogo?${qs}`);
  };

  return (
    <main id="main">
      <section className="bg-hero pt-14 pb-10">
        <div className="container grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 bg-surface border border-line px-3.5 py-1.5 rounded-full text-[0.82rem] font-semibold text-primary-dark mb-[18px]">
              <Icon name="check-decagram" className="size-4 text-success" />
              {" "}Mais de 3.400 profissionais avaliados
            </span>
            <h1 className="mb-4">
              Precisa resolver algo em casa? A gente te conecta com quem sabe fazer.
            </h1>
            <p className="text-[1.05rem] mb-7 max-w-[46ch]">
              Encanadores, eletricistas, diaristas e muito mais — perto de você, com avaliações reais e pagamento seguro pelo app.
            </p>
            <form ref={formRef} className="bg-surface border border-line rounded-lg shadow-md p-3 md:p-3.5 grid grid-cols-1 md:grid-cols-[1.2fr_1fr_auto] gap-2.5" onSubmit={(e) => { e.preventDefault(); irParaCatalogo(); }} role="search">
              <div className="relative">
                <Icon name="magnify" className={iconeDoCampo} />
                <input className={campoHero} type="search" name="q" aria-label="O que você precisa?" placeholder="O que você precisa? Ex: eletricista, faxina..." />
              </div>
              <CampoCidade id="cidade-home" name="cidade" valor={local} aoMudar={setLocal} aoEnviar={irParaCatalogo} className={campoHero} rotulo="Sua cidade" />
              <button type="submit" className={botao("destaque")}>
                Buscar profissionais
              </button>
            </form>
            <dl className="flex flex-wrap gap-x-8 gap-y-4 mt-8">
              {NUMEROS.map(([valor, rotulo]) => (
                <div key={rotulo} className="flex flex-col-reverse">
                  <dt className="text-[0.82rem] text-ink-muted">{rotulo}</dt>
                  <dd className="font-heading font-semibold text-[1.4rem] text-ink">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative hidden xl:flex justify-center" aria-hidden="true">
            <div className="bg-surface border border-line rounded-md shadow-sm absolute top-[6%] -left-[6%] flex items-center gap-3 px-4 py-3.5 max-w-[240px]">
              <Icon name="check-circle" className="box-content size-[18px] p-[9px] rounded-full bg-success-light text-success" />
              <div>
                <strong className="block text-[0.85rem]">
                  Serviço concluído
                </strong>
                <p className="text-[0.85rem]">
                  Instalação elétrica — hoje às 14h
                </p>
              </div>
            </div>
            <div className="w-full aspect-[4/5] max-w-[380px] rounded-lg bg-hero-photo shadow-lg" />
            <div className="bg-surface border border-line rounded-md shadow-sm absolute bottom-[8%] -right-[8%] flex flex-col items-start gap-1.5 px-4 py-3.5 max-w-[240px]">
              <span className="inline-flex items-center gap-[3px] text-warning">
                <Icon name="star" className="size-[18px]" />
                <Icon name="star" className="size-[18px]" />
                <Icon name="star" className="size-[18px]" />
                <Icon name="star" className="size-[18px]" />
                <Icon name="star" className="size-[18px]" />
              </span>
              <p className="text-[0.85rem]">
                "Rápido, educado e resolveu na hora."
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="py-12 md:py-14">
        <div className="container">
          <TituloSecao titulo="O que você precisa resolver hoje?" subtitulo="Categorias mais buscadas na sua região">
            <Link to="/catalogo" className={botao("contorno", { tamanho: "sm" })}>
              Ver todas <Icon name="arrow-right" className="size-5" />
            </Link>
          </TituloSecao>
          <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 md:gap-4">
            {CATEGORIAS.map(([icone, nome, busca]) => (
              <li key={nome}>
                <Link
                  className="h-full flex flex-col items-center gap-2.5 px-3 py-5 md:py-6 bg-surface border border-line rounded-md text-center font-semibold text-[0.9rem] transition hover:-translate-y-1 hover:shadow-md hover:border-primary"
                  to={`/catalogo${busca}`}
                >
                  <Icon name={icone} className="box-content size-[26px] p-[15px] text-primary bg-primary-light rounded-full" />
                  <span>{nome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="py-12 md:py-14 bg-surface border-y border-line">
        <div className="container">
          <TituloSecao titulo="Como funciona" subtitulo="Do problema à solução em três passos" />
          <ol className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
            {PASSOS.map(([titulo, texto], i) => (
              <li key={titulo} className="px-1 py-2">
                <span className="inline-flex items-center justify-center size-10 rounded-full bg-accent-light text-accent-dark font-heading font-bold mb-3.5">
                  {i + 1}
                </span>
                <h3 className="mb-2">{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="py-14">
        <div className="container">
          <TituloSecao titulo="Profissionais bem avaliados perto de você" subtitulo="Selecionados pela nota da comunidade">
            <div className="flex gap-2">
              <button type="button" className={botaoIcone} aria-label="Anteriores" onClick={() => scrollCarousel(-240)}>
                <Icon name="chevron-left" className="size-5" />
              </button>
              <button type="button" className={botaoIcone} aria-label="Próximos" onClick={() => scrollCarousel(240)}>
                <Icon name="chevron-right" className="size-5" />
              </button>
            </div>
          </TituloSecao>
          <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2" ref={carouselRef}>
            {erroDestaques && <p className="text-ink-muted">Não foi possível carregar os profissionais em destaque.</p>}
            {!destaques && !erroDestaques && <p className="text-ink-muted">Carregando profissionais…</p>}
            {destaques?.resultados.map((p) => (
              <article key={p.id} className="flex-[0_0_220px] snap-start mb-1 bg-surface border border-line rounded-md shadow-sm px-[18px] py-6 flex flex-col items-center text-center gap-1.5">
                <Avatar nome={p.nome} id={p.id} tamanho="lg" />
                <h3 className="mt-1.5 text-[1rem]">{p.nome}</h3>
                <p className="text-ink-muted mb-1">{p.categoria}</p>
                <div className="inline-flex items-center gap-1.5 font-semibold text-[0.9rem]">
                  <Icon name="star" className="size-5 text-warning" /> {p.nota.toFixed(1)}{" "}
                  <span className="text-ink-muted">({p.avaliacoes})</span>
                </div>
                <Link to={`/perfil?pro=${p.id}`} className={`${botao("contorno", { tamanho: "sm", largo: true })} mt-auto`}>
                  Ver perfil
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="py-14">
        <div className="container">
          <div className="bg-brand-deep text-white rounded-lg flex flex-col items-center text-center px-6 py-8 md:flex-row md:text-left md:p-10 justify-between gap-6 flex-wrap">
            <div>
              <h2 className="text-white mb-2">
                É prestador de serviços?
              </h2>
              <p className="text-white/85 max-w-[42ch]">
                Cadastre-se gratuitamente, monte sua agenda e comece a receber chamados perto de você.
              </p>
            </div>
            <Link to="/cadastro?tipo=prestador" className={`${botao("branco")} shrink-0 max-sm:w-full max-sm:whitespace-normal`}>
              Quero atender pelo ResolveAí{" "}
              <Icon name="arrow-right" className="size-5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

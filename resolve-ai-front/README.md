# ResolveAí — Front-end

Projeto da disciplina **Desenvolvimento de Software para Web 2** (DC — UFSCar, 02/2026).

**Equipe:** Marina Pena Malschitzky Crespo 829844 · Vinícius Martins Cotrim 828637

## Sobre

ResolveAí é um marketplace de serviços sob demanda que conecta clientes a profissionais autônomos: encanadores, eletricistas, diaristas, pintores e jardineiros. Este é o site, feito em **React** com Vite, React Router e Tailwind. Os dados vêm da API em [`../resolve-ai-back`](../resolve-ai-back): todas as telas leem e gravam nela, com login e cadastro.

## Como rodar

O site precisa da API rodando. Veja o [README da raiz](../README.md) para subir as duas partes.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a versão de produção em dist/
```

O endereço da API pode ser trocado criando um arquivo `.env` a partir do `.env.example`:

```
VITE_API_URL=http://localhost:3000/api
```

O Tailwind (Play CDN) e as fontes do Google Fonts são carregados em tempo de execução. Por isso é preciso estar conectado à internet para ver o layout completo.

Contas de teste (senha `123456`): `cliente@resolveai.com` e `prestador@resolveai.com`.

## Telas

| Rota | Componente | Tela | Acesso |
|---|---|---|---|
| `/` | `pages/Home.jsx` | Landing page: busca, categorias e profissionais em destaque | público |
| `/catalogo` | `pages/Catalogo.jsx` | Busca com filtros (categoria, preço, nota, distância, atendimento) e ordenação | público |
| `/perfil?pro=ID` | `pages/Perfil.jsx` | Perfil, avaliações e agendamento com horários livres | público |
| `/entrar` e `/cadastro` | `pages/Acesso.jsx` | Login e cadastro de cliente ou prestador | público |
| `/checkout` | `pages/Checkout.jsx` | Pagamento por Pix ou cartão (com validação) e confirmação do pedido | cliente |
| `/pedidos` | `pages/Pedidos.jsx` | Meus pedidos: abas por status, cancelar e avaliar | cliente |
| `/prestador` | `pages/PrestadorPainel.jsx` | Painel: indicadores, disponibilidade, chamados pendentes e agenda | prestador |
| `/prestador/chamado?id=ID` | `pages/PrestadorChamado.jsx` | Detalhe do chamado: aceitar, recusar ou concluir | prestador |

As rotas de cliente e de prestador ficam dentro de `RotaProtegida`. Sem login, o usuário vai para `/entrar` e, depois de entrar, volta para a página em que estava. No checkout, o agendamento escolhido no perfil vem pela URL, então nada se perde no caminho.

## Estrutura de arquivos

```
resolve-ai-front/
├── index.html                (entrada do Vite: fontes e Tailwind CDN)
├── vite.config.js
├── .env.example              (VITE_API_URL)
├── public/
│   ├── css/base.css          (reset, paleta de cores, fontes, tipografia e tamanho dos ícones)
│   └── js/tailwind.config.js (tema do Tailwind ligado às variáveis do base.css)
└── src/
    ├── main.jsx, App.jsx     (inicialização, rotas e AuthProvider)
    ├── components/           (Layout, Header, MenuUsuario, Footer, Icon, Avatar, Trilha,
    │   │                      Pagina, RotaProtegida, Estado: carregando, erro, aviso e estrelas)
    │   ├── Mapa.jsx          (mapa Leaflet + OpenStreetMap: marcadores, círculos e rota)
    │   ├── CampoCidade.jsx   (cidade com autocomplete do IBGE e "usar minha localização")
    │   ├── ListaSugestoes.jsx (lista suspensa dos campos com autocomplete)
    │   ├── catalogo/         (BarraBusca, PainelFiltros, CardProfissional, MapaResultados)
    │   ├── perfil/           (CabecalhoPerfil, AreaAtendimento, Avaliacoes, FormAgendamento)
    │   └── chamado/          (LocalAtendimento, ResumoChamado)
    ├── context/AuthContext.jsx (usuário logado: entrar, cadastrar, sair)
    ├── hooks/
    │   ├── useApi.js         (busca dados de um GET: carregando, erro, recarregar)
    │   ├── useAdiado.js      (debounce dos filtros, para não chamar a API a cada tecla)
    │   └── useListaSugestoes.js (teclado e foco dos campos com sugestões: setas, Enter, Esc)
    ├── pages/                (uma tela por arquivo)
    └── lib/
        ├── api.js            (cliente HTTP: URL base, token JWT e erros)
        ├── ui.js             (classes compartilhadas: botões, campos, cards e selos)
        ├── geo.js            (GPS do navegador, cidade -> coordenadas, links de rota)
        ├── filtrarProfissionais.js (estado dos filtros e autocomplete de profissão)
        ├── pagamento.js      (máscaras e validação do cartão, parcelas)
        └── formatar.js       (moeda, distância, datas e iniciais)
```

## Identidade visual

- **Paleta:** azul principal (#2F6FED, confiança e tecnologia) e laranja de destaque (#FF7A30, para os botões de ação). Há também cores para os status (sucesso, alerta, erro), seguindo os princípios do Material Design.
- **Tipografia:** Poppins nos títulos e Roboto no texto, via Google Fonts.
- **Ícones:** [Boxicons](https://boxicons.com), instalado pelo npm (`boxicons`) e usado pelo componente `Icon`:
  - uso: `<Icon name="star" className="size-5 text-warning" />`;
  - o tamanho vem das classes `size-*` do Tailwind e a cor, das classes `text-*`;
  - a tabela de nomes fica em `src/components/Icon.jsx`.
- **Componentes:** botões, cards, badges de status, avatares e formulários são feitos com classes do Tailwind, reunidas em `src/lib/ui.js` (ex.: `botao("primario", { tamanho: "sm" })`). Elas usam as cores definidas em `public/css/base.css`; para mudar uma cor, basta editar a variável lá (ex.: `bg-primary`, `text-ink-muted`, `border-line`).

## Responsividade

Todas as telas foram testadas em três larguras (375px, 768px e 1440px), sem rolagem horizontal:

- o menu de navegação vira hambúrguer no celular;
- a barra de filtros do catálogo vira um painel deslizante no celular; no desktop ela acompanha a rolagem e tem rolagem própria quando é mais alta que a tela;
- os mapas ocupam a largura toda e não capturam a rolagem da página (o zoom pela roda do mouse só liga depois de clicar no mapa);
- as grades de categorias, resultados e indicadores se reorganizam conforme a largura da tela.

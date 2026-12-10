# ResolveAí — API

API em Node + Express. Os dados ficam num arquivo JSON, sem banco de dados externo.

## Como rodar

```bash
cp .env.example .env   # ajuste JWT_SECRET
npm install
npm run dev            # http://localhost:3000/api
```

## Dados (JSON)

- `src/data/seed.json`: dados iniciais, versionados no git. Edite aqui para mudar profissionais, usuários e pedidos de exemplo.
  Datas como `"+2"` ou `"-10"` são contadas em dias a partir de hoje. As senhas ficam em texto puro e viram hash no seed.
- `src/data/db.json`: o banco em uso. É gerado automaticamente na primeira execução e fica fora do git.
  Ele é relido a cada requisição, então pode ser editado com o servidor rodando.
- `npm run seed`: recria o `db.json` a partir do `seed.json`. **Apaga os dados atuais.**

Contas de teste (senha `123456`): `cliente@resolveai.com` (cliente) e `prestador@resolveai.com` (prestador João Pereira).

## Autenticação

`POST /auth/login` e `POST /auth/cadastro` devolvem `{ token, usuario }`.
Nas rotas protegidas, envie o cabeçalho `Authorization: Bearer <token>`. O token vale 7 dias.

Os erros vêm no formato `{ erro: "mensagem", campos?: { campo: "mensagem" } }`.

## Rotas (prefixo `/api`)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/health` | público | Verifica se a API está no ar |
| POST | `/auth/cadastro` | público | `{ nome, email, senha, tipo: "cliente" \| "prestador", categoria?, bairro?, cidade?, precoBase?, descricao? }`. O bairro e a cidade do prestador são convertidos em coordenadas. |
| POST | `/auth/login` | público | `{ email, senha }` |
| GET | `/auth/me` | logado | Usuário atual |
| GET | `/categorias` | público | Categorias, plurais e tipos de atendimento |
| GET | `/categorias/sugestoes?q=` | público | Autocomplete de profissão |
| GET | `/pagamento/config` | público | Taxa da plataforma e máximo de parcelas |
| GET | `/profissionais` | público | Busca. Parâmetros: `q`, `categorias` (a,b), `precoMin`, `precoMax`, `notaMin`, `distanciaMax`, `atendimento` (a,b), `ordenacao` (`nota` \| `preco` \| `distancia`), `cidade` ("São Carlos, SP"), `lat` e `lng` (ponto de onde medir a distância). A resposta traz `origem`, o ponto usado no cálculo |
| GET | `/geo/cidades?q=&limite=` | público | Autocomplete de cidade (municípios do IBGE) |
| GET | `/geo/coordenadas?cidade=` ou `?q=` | público | Coordenadas de uma cidade ou endereço (Nominatim/OpenStreetMap) |
| GET | `/geo/reverso?lat=&lng=` | público | Cidade e bairro de uma coordenada (para "usar minha localização") |
| GET | `/profissionais/destaques?limite=` | público | Profissionais mais bem avaliados |
| GET | `/profissionais/:id` | público | Perfil completo e as 3 avaliações mais recentes |
| GET | `/profissionais/:id/avaliacoes?pagina=&limite=` | público | Avaliações paginadas |
| GET | `/profissionais/:id/horarios?data=AAAA-MM-DD` | público | Horários livres e ocupados do dia |
| POST | `/pedidos` | cliente | Cria o pedido: `{ profissionalId, data, horario, endereco, descricao, titulo?, pagamento: { metodo: "pix" \| "cartao", parcelas?, cartao? } }` |
| GET | `/pedidos?status=` | cliente | Pedidos do cliente, com contagens por status |
| GET | `/pedidos/:id` | cliente | Detalhe de um pedido |
| PATCH | `/pedidos/:id/cancelar` | cliente | Cancela um pedido aguardando ou confirmado |
| POST | `/pedidos/:id/avaliacao` | cliente | `{ nota: 1-5, comentario? }`, só para pedidos concluídos |
| GET | `/prestador/painel` | prestador | Dados do prestador e indicadores |
| PATCH | `/prestador/disponibilidade` | prestador | `{ disponivel: boolean }` |
| GET | `/prestador/chamados?status=aguardando` | prestador | Chamados do prestador |
| GET | `/prestador/chamados/:id` | prestador | Detalhe, com dados do cliente e prazo para responder |
| POST | `/prestador/chamados/:id/aceitar` | prestador | De aguardando para confirmado |
| POST | `/prestador/chamados/:id/recusar` | prestador | De aguardando para recusado |
| POST | `/prestador/chamados/:id/concluir` | prestador | De confirmado para concluído |
| GET | `/prestador/agenda?inicio=&fim=` | prestador | Chamados confirmados no período (padrão: próximos 7 dias) |

Status de um pedido: `aguardando`, `confirmado`, `concluido`, `cancelado` ou `recusado`.

## Localização

Cada profissional tem `cidade`, `lat` e `lng`, e cada pedido tem as coordenadas do endereço. A distância (`distanciaKm`) é calculada na hora, em linha reta (haversine), a partir de:

1. `lat`/`lng` enviados na busca (localização do usuário ou centro da cidade escolhida);
2. `config.centro`, quando a busca é na cidade padrão ou não informa cidade;
3. o centro dos profissionais da cidade buscada.

As consultas externas ficam em `src/services/geo.js`, com cache em memória:

- [IBGE Localidades](https://servicodados.ibge.gov.br/api/docs/localidades): lista oficial de municípios, baixada uma vez;
- [Nominatim](https://nominatim.org) (OpenStreetMap): endereço para coordenadas e o inverso. As chamadas respeitam o limite de 1 por segundo e só acontecem em ações explícitas (escolher cidade, criar pedido, cadastrar prestador).

Se essas APIs estiverem fora do ar, o pedido e o cadastro são salvos sem coordenadas, e as rotas `/geo` respondem 502. Variáveis opcionais: `NOMINATIM_URL` e `GEO_USER_AGENT`.

O cartão é revalidado no servidor (algoritmo de Luhn, validade e CVV). Do cartão, só os últimos 4 dígitos ficam salvos.

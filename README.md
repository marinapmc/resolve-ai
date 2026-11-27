# ResolveAí

Projeto da disciplina **Desenvolvimento de Software para Web 2** (DC — UFSCar).

**Equipe**

| Nome | RA |
|---|---|
| Vinícius Martins Cotrim | 828637 |
| Marina Pena Malschitzky Crespo | 829844 |

## O que é

O **ResolveAí** é um marketplace de serviços sob demanda. Ele conecta quem precisa resolver algo em casa a profissionais autônomos da região: eletricistas, encanadores, diaristas, pintores e jardineiros.

O site tem dois tipos de usuário:

- **Cliente**
  - busca profissionais por nome, bairro ou profissão, com filtros de preço, avaliação, distância e tipo de atendimento;
  - vê o perfil, as avaliações e os horários livres de cada profissional;
  - agenda um serviço e paga por Pix ou cartão (em até 3x);
  - acompanha os pedidos, pode cancelar e avalia o serviço depois de concluído.
- **Prestador**
  - tem um painel com rendimento do mês, chamados concluídos, pendentes e avaliação média;
  - aceita ou recusa os chamados que recebe e marca os serviços como concluídos;
  - vê a agenda da semana;
  - liga ou desliga a disponibilidade para novos chamados.

## Como o projeto está organizado

```
resolve-ai/
├── resolve-ai-front/   site em React (Vite + React Router + Tailwind + Boxicons)
├── resolve-ai-back/    API em Node.js + Express
└── resolve-ai/         versão estática original em HTML
```

O front conversa com a API por HTTP, no endereço `http://localhost:3000/api`. O login usa token JWT, guardado no navegador.

## Como rodar

São necessários o Node.js 22 ou mais novo e conexão com a internet (para o Tailwind e as fontes). Rode cada parte em um terminal:

```bash
# 1) API
cd resolve-ai-back
cp .env.example .env
npm install
npm run dev          # http://localhost:3000/api

# 2) Site
cd resolve-ai-front
npm install
npm run dev          # http://localhost:5173
```

Contas de teste (senha `123456`):

- **Cliente:** `cliente@resolveai.com`
- **Prestador:** `prestador@resolveai.com`

## Os dados

Não há banco de dados externo: tudo fica em arquivos **JSON** dentro de `resolve-ai-back/src/data/`.

| Arquivo | Para que serve |
|---|---|
| `seed.json` | Dados iniciais do sistema. Fica no git e é o arquivo que se edita para mudar o conteúdo. |
| `db.json` | Banco em uso. É criado a partir do `seed.json` na primeira execução e guarda tudo o que acontece no site (cadastros, pedidos, avaliações). Fica fora do git. |

Para voltar aos dados iniciais, rode `npm run seed` dentro de `resolve-ai-back`. Isso **apaga** o `db.json` atual.

O que existe nos dados:

- **categorias:** as profissões atendidas e os tipos de atendimento (a domicílio, no local do prestador, remoto);
- **profissionais:** nome, categoria, bairro, distância, preço base, nota, número de avaliações e disponibilidade;
- **usuários:** clientes e prestadores, com a senha guardada como hash;
- **pedidos:** o serviço agendado, com data, horário, endereço, descrição, valores e forma de pagamento;
  - o status vai de `aguardando` para `confirmado` e depois `concluido`, ou termina em `cancelado` ou `recusado`;
- **avaliações:** nota de 1 a 5 e comentário. Cada avaliação nova atualiza a nota média do profissional.

Os dados são fictícios e foram criados só para o projeto, inclusive o cartão de teste `4242 4242 4242 4242`. Do cartão, a API guarda só os 4 últimos dígitos.

A lista completa de rotas da API está em [`resolve-ai-back/README.md`](resolve-ai-back/README.md).

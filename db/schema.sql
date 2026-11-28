-- Roda sozinho a cada início do app (scripts/migrate.mjs). Tudo é idempotente.

-- Cursos do catálogo. lms_id é o ID do curso na 4funead (preenchido por npm run cursos:sincronizar).
create table if not exists cursos (
  nome       text primary key,
  horas      int  not null,
  aulas      int  not null,
  lms_id     text
);

-- Ofertas da Wiven (o código vem no aviso de venda).
create table if not exists ofertas (
  codigo     text primary key,
  nome       text not null,
  preco      numeric(10,2) not null
);

-- O que cada oferta libera.
create table if not exists oferta_cursos (
  oferta_codigo text not null references ofertas(codigo),
  curso_nome    text not null references cursos(nome),
  primary key (oferta_codigo, curso_nome)
);

-- Uma linha por pessoa que abriu o quiz.
create table if not exists quiz_sessoes (
  id           text primary key,
  criado_em    timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  respostas    jsonb not null default '{}',
  trilha       text,
  utm          jsonb not null default '{}',
  whatsapp     text
);

-- Uma linha por tela vista ou clique importante (funil do quiz).
create table if not exists eventos (
  id         bigserial primary key,
  sessao_id  text not null,
  tela       text not null,
  dados      jsonb not null default '{}',
  criado_em  timestamptz not null default now()
);
create index if not exists eventos_sessao on eventos (sessao_id);
create index if not exists eventos_tela on eventos (tela, criado_em);

-- Uma linha por oferta vendida (o order bump vira uma linha a mais).
create table if not exists pedidos (
  id            bigserial primary key,
  wiven_id      text not null,
  oferta_codigo text not null,
  sessao_id     text,
  nome          text,
  email         text not null,
  whatsapp      text,
  status        text not null,            -- aprovado | reembolsado | chargeback
  payload       jsonb,
  erro          text,
  criado_em     timestamptz not null default now(),
  liberado_em   timestamptz,
  revogado_em   timestamptz,
  unique (wiven_id, oferta_codigo)
);
create index if not exists pedidos_email on pedidos (email);

-- Carrinho abandonado e Pix gerado, para mensagens de recuperação.
create table if not exists recuperacao (
  id            bigserial primary key,
  evento        text not null,
  email         text,
  whatsapp      text,
  nome          text,
  oferta_codigo text,
  payload       jsonb,
  criado_em     timestamptz not null default now()
);

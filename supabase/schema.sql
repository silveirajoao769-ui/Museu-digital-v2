-- Rode este script UMA vez no Supabase: SQL Editor > New query > Run.
create extension if not exists pgcrypto;

create table if not exists comentarios (
  id uuid primary key default gen_random_uuid(),
  foto int not null,
  nome text not null,
  texto text not null,
  tipo text not null default 'comentario',        -- 'comentario' ou 'informacao'
  status text not null default 'pendente',        -- 'pendente' ou 'aprovado'
  denunciado boolean not null default false,
  ip_hash text,
  criado timestamptz not null default now()
);
create index if not exists comentarios_foto_status on comentarios (foto, status, criado desc);
create index if not exists comentarios_ip on comentarios (ip_hash, criado);

create table if not exists curtidas (
  foto int not null,
  ip_hash text not null,
  criado timestamptz not null default now(),
  primary key (foto, ip_hash)
);

-- Acesso só pelas funções do servidor (chave de serviço). Sem políticas = ninguém acessa direto.
alter table comentarios enable row level security;
alter table curtidas enable row level security;

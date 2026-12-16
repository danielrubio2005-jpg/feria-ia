-- ============================================================
--  APRUEBA CON IA · Esquema de base de datos (Supabase)
--  Pégalo entero en Supabase → SQL Editor → New query → Run.
--  Se puede ejecutar varias veces sin romper nada.
-- ============================================================

create extension if not exists pgcrypto;

-- Inscripciones previas (/inscripcion)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 3 and 120),
  degree text not null,
  course text not null,
  email text not null check (char_length(email) <= 254),
  brings_laptop boolean not null default true,
  consent boolean not null default true
);
create unique index if not exists registrations_email_key on public.registrations (lower(email));

-- Encuesta de acceso obligatoria
create table if not exists public.survey_responses (
  session_id text primary key,
  created_at timestamptz not null default now(),
  used_ai boolean not null,
  models text[] not null default '{}',
  interest smallint not null check (interest between 1 and 5),
  danger smallint not null check (danger between 1 and 5),
  useful_companies smallint not null check (useful_companies between 1 and 5),
  useful_students smallint not null check (useful_students between 1 and 5)
);

-- Test de aprendizaje
create table if not exists public.quiz_results (
  session_id text primary key,
  created_at timestamptz not null default now(),
  score smallint not null,
  total smallint not null,
  answers jsonb not null default '{}'::jsonb
);

-- Valoración del stand
create table if not exists public.feedback (
  session_id text primary key,
  created_at timestamptz not null default now(),
  rating smallint not null check (rating between 1 and 5),
  useful smallint not null check (useful between 1 and 5),
  nps smallint not null check (nps between 0 and 10),
  comment text check (char_length(comment) <= 600)
);

-- Correos del botón "Abrir regalo"
create table if not exists public.gift_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique,
  session_id text,
  status text not null default 'pendiente' check (status in ('pendiente', 'enviado', 'error', 'demo')),
  error text,
  sent_at timestamptz,
  attempts integer not null default 0
);

-- Estado de la presentación en directo (una sola fila)
create table if not exists public.live_state (
  id integer primary key default 1 check (id = 1),
  slide_id text not null default 'portada',
  locked boolean not null default true,
  show_qr boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.live_state (id) values (1) on conflict (id) do nothing;

-- Presencia de respaldo (latidos de cada portátil)
create table if not exists public.live_presence (
  client_id text primary key,
  role text not null,
  last_seen timestamptz not null default now()
);
create index if not exists live_presence_seen_idx on public.live_presence (last_seen);

-- Registro de uso del asistente (para los límites anti-abuso)
create table if not exists public.chat_usage (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  session_id text not null,
  ip_hash text not null,
  chars integer not null default 0
);
create index if not exists chat_usage_created_idx on public.chat_usage (created_at);
create index if not exists chat_usage_session_idx on public.chat_usage (session_id, created_at);
create index if not exists chat_usage_ip_idx on public.chat_usage (ip_hash, created_at);

-- ------------------------------------------------------------
-- Permisos: los proyectos nuevos de Supabase ya no dan acceso
-- automático a las tablas. El servidor usa service_role (clave secreta);
-- el navegador solo puede leer live_state.
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant select on public.live_state to anon, authenticated;

-- ------------------------------------------------------------
-- Seguridad: RLS activado en todo. El servidor (Next.js) usa la
-- clave secreta y salta RLS. Desde el navegador solo se puede
-- LEER live_state (para la sincronización en tiempo real).
-- ------------------------------------------------------------
alter table public.registrations enable row level security;
alter table public.survey_responses enable row level security;
alter table public.quiz_results enable row level security;
alter table public.feedback enable row level security;
alter table public.gift_leads enable row level security;
alter table public.live_state enable row level security;
alter table public.chat_usage enable row level security;
alter table public.live_presence enable row level security;

drop policy if exists "live_state lectura publica" on public.live_state;
create policy "live_state lectura publica" on public.live_state
  for select to anon, authenticated using (true);

-- Tiempo real: emitir cambios de live_state a los portátiles
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_state'
  ) then
    alter publication supabase_realtime add table public.live_state;
  end if;
end $$;

# Aprueba con IA · Stand de la Facultad de Ciencias Económicas (UAH)

Web del stand **«Guía básica para aprobar todos tus exámenes gracias a la IA»**.
Hecha con Next.js + Tailwind + Motion, desplegada gratis en Vercel y conectada a Supabase (base de datos + tiempo real).

| Ruta | Qué es | Quién la usa |
|---|---|---|
| `/` | Portada con accesos | Todos |
| `/inscripcion` | Formulario de reserva de plaza (+ `.ics` para el calendario) | Alumnos, desde WhatsApp o el QR |
| `/stand` | Presentación en directo: encuesta obligatoria, 18 diapositivas, regalo, test y valoración | Portátiles del público |
| `/stand?modo=proyector` | La misma presentación sin encuesta, con QR de acceso | Pantalla o proyector del stand |
| `/asistente` | Asistente IA solo de Ciencias Económicas (Claude Haiku) | Regalo para los alumnos |
| `/folleto` | Editor del cartel: PNG y PDF en 4:5, 9:16 y A4 | Vosotros |
| `/admin` | Panel con PIN: control en directo, difusión, estadísticas y regalos | Vosotros |
| `/api/status` | Comprobación rápida de que todo responde | Vosotros |

---

## 1. Cambiar fecha, hora, aula o nombre

Todo sale de **`event.config.ts`** (raíz del proyecto). Edita, guarda y haz commit: Vercel vuelve a publicar en ~1 minuto.

```ts
startTime: "12:00",   // null = "Hora por confirmar"
endTime: "12:45",
room: "Aula 25",
capacity: 40,
```

El folleto, el mensaje de WhatsApp, el `.ics`, el correo y la presentación se actualizan solos.
En `/folleto` también puedes cambiar esos datos solo para el cartel, sin tocar código.

Los textos de la presentación están en `src/content/` (modelos, prompts, trucos, test). Las notas de ponente, en `src/content/slides-meta.ts`.

Cada IA tiene su color e insignia en `src/content/brands.ts`. Si quieres usar los logos oficiales, descárgalos del kit de prensa de cada empresa, guárdalos en `public/logos/` y añádelos en `LOGO_FILES` (instrucciones en `public/logos/LEEME.txt`).

---

## 2. Puesta en marcha (una sola vez)

### 2.1 Supabase (base de datos y tiempo real)
1. Supabase → tu proyecto → **SQL Editor** → **New query**.
2. Pega el contenido de `supabase/schema.sql` (también está al final de este README) → **Run**. Debe decir «Success».
3. **Project Settings → API Keys**. Copia:
   - **Publishable key** (`sb_publishable_…`, o la antigua *anon*) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - **Secret key** (`sb_secret_…`, o la antigua *service_role*) → `SUPABASE_SECRET_KEY` (**nunca** en el navegador ni en GitHub)
4. La URL del proyecto → `NEXT_PUBLIC_SUPABASE_URL`.

> Supabase gratis **pausa el proyecto tras 7 días sin uso**. Entra en el panel 24 h antes de la feria y comprueba que está activo.

### 2.2 Gmail (envío del regalo)
1. En la cuenta `danielrubio2005@gmail.com`, activa la **verificación en 2 pasos** (myaccount.google.com → Seguridad).
2. Ve a **myaccount.google.com/apppasswords**, crea una contraseña llamada «Aprueba con IA».
3. Copia los 16 caracteres (sin espacios) → `GMAIL_APP_PASSWORD`.

Alternativa: Resend (`MAIL_PROVIDER=resend`). Sin dominio propio verificado, Resend solo entrega al correo de tu cuenta, así que no sirve para alumnos.

### 2.3 Claude (asistente IA)
1. console.anthropic.com → **API Keys** → **Create Key** → `ANTHROPIC_API_KEY`.
2. Modelo por defecto: `claude-haiku-5-5` con esfuerzo `low` (el más rápido y barato).
3. El saldo es prepago: si se acaba, la API deja de responder y la app ofrece al alumno pegar su propia clave gratuita de Gemini.

Límites anti-abuso (variables `AI_*`): 1.500 caracteres por mensaje, 25 mensajes por alumno y hora, 250 por red y hora, 1.500 al día y 5.000 al mes. Con Haiku 5.5 cada mensaje cuesta en torno a una décima de céntimo de dólar.

Para cerrar el asistente después de la feria: `AI_MODE=byok` (cada alumno usa su clave) o `AI_MODE=off`.

### 2.4 Vercel (publicación)
1. vercel.com → **Add New → Project** → importa el repositorio `feria-ia`.
2. **Project Name:** `apruebaconia` (la web queda en `apruebaconia.vercel.app`; si está cogido, `apruebaconia-eco` o `guia-ia-economicas`, y cambia `NEXT_PUBLIC_SITE_URL`).
3. **Environment Variables:** pega el bloque de tu `.env.local` entero en la primera casilla (Vercel lo separa solo).
4. **Deploy.** Cada `git push` vuelve a publicar.

### 2.5 Variables de entorno

| Variable | Obligatoria | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sí | URL pública (QR, correos, `.ics`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | Proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí | Tiempo real en el navegador |
| `SUPABASE_SECRET_KEY` | Sí | Escritura en la base de datos (solo servidor) |
| `ADMIN_PIN` | Sí | PIN de `/admin` |
| `ADMIN_SECRET` | Sí | Firma la sesión del panel (cadena larga aleatoria) |
| `MAIL_PROVIDER` | Sí | `gmail` o `resend` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Con Gmail | Envío del regalo |
| `AI_MODE`, `AI_PROVIDER` | Sí | `server` + `anthropic` |
| `ANTHROPIC_API_KEY` | Con Claude | Clave del asistente |
| `ANTHROPIC_MODEL`, `ANTHROPIC_EFFORT` | No | Por defecto `claude-haiku-5-5`, `low` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | No | Solo si cambias a `AI_PROVIDER=gemini` |
| `AI_ALLOW_BYOK_FALLBACK` | No | Ofrecer la clave del alumno si se agota la nuestra |
| `AI_MAX_CHARS`, `AI_*_LIMIT*` | No | Límites anti-abuso |

Sin Supabase la app arranca en **modo demo** (datos en memoria, sin sincronización entre portátiles). El panel lo avisa con una banda amarilla.

---

## 3. Uso el día de la feria

**Vuestro portátil**: abre `/admin` (PIN) en una pestaña y `/stand?modo=proyector` en la pantalla grande (o usa la vista previa del panel).

- **← / →** (o el clicker, que envía *Página arriba/abajo*): cambia la diapositiva de todos.
- **L**: alterna entre *Bloqueadas* (siguen al ponente) y *Libres* (navegan a su ritmo). Usa *Libres* en las diapositivas interactivas: Ecosistema, Tokens, 5 piezas, Biblioteca, Trucos, Regalo, Test y Valoración.
- **Q**: muestra u oculta el QR gigante en el proyector.
- Arriba ves los alumnos conectados en tiempo real.

**Alumnos**: escanean el QR → `apruebaconia.vercel.app/stand` → encuesta obligatoria → presentación sincronizada. El botón dorado «Abrir regalo» está siempre visible.

Estadísticas, inscritos y correos se actualizan solos en `/admin`, con exportación a CSV (se abre directamente en Excel).

---

## 4. Mensaje para WhatsApp

Está en `/admin → Difusión` con botón «Copiar para WhatsApp» y se actualiza con `event.config.ts`. Versión actual:

```
📊 ¿Cansado de estudiar horas sin avanzar o de usar la IA solo para pedir resúmenes básicos?

El *Jueves 17 de diciembre (hora por confirmar)* montamos *Aprueba con IA* en la Facultad de Ciencias Económicas de la Universidad de Alcalá (UAH). Son 45 minutos 100 % prácticos con tu portátil: ChatGPT, Claude, Gemini, Copilot, Grok.

Vas a aprender:
✅ Qué modelo usar para cada tarea (y cuándo merece la pena el modo razonamiento)
✅ Cómo subir apuntes largos sin que la IA se pierda (tokens y contexto)
✅ Prompts profesionales para Mates, Micro/Macro, Estadística, Contabilidad y Marketing
✅ Trucos para convertir tus apuntes en exámenes tipo test y cazar errores de la IA

🎁 *Regalos gratis:* un asistente de IA especializado en Económicas + una plantilla rellenable de prompts para exámenes.

📍 Lugar: Facultad de Ciencias Económicas · Aula por confirmar
💻 Trae tu portátil (plaza gratuita, aforo limitado): https://apruebaconia.vercel.app/inscripcion
```

---

## 5. Checklist operativa

### 24 horas antes
- [ ] Hora y aula confirmadas en `event.config.ts` → commit → comprobar el folleto en `/folleto`.
- [ ] `https://apruebaconia.vercel.app/api/status` devuelve `"ok": true` y `"storage": "supabase"`.
- [ ] `/admin` sin banda amarilla (Supabase, correo e IA conectados).
- [ ] Prueba completa con 2 dispositivos (portátil + móvil con datos): encuesta → la diapositiva cambia en ambos al pulsar → en el panel.
- [ ] «Abrir regalo» con tu correo: llega en menos de 2 minutos (mira Spam/Promociones) con PDF y Word adjuntos.
- [ ] Una pregunta al asistente en modo normal y otra en «Tutor paso a paso».
- [ ] Saldo de Anthropic disponible (console.anthropic.com → Billing).
- [ ] Borrar los datos de prueba: Supabase → Table Editor → vaciar `survey_responses`, `quiz_results`, `feedback`, `gift_leads`, `chat_usage` (y `registrations` si eran pruebas).

### 1 hora antes
- [ ] Portátil del stand cargado, cargador y adaptador HDMI/USB-C.
- [ ] `/admin` abierto y logueado; diapositiva 1; pantallas *Bloqueadas*.
- [ ] QR gigante listo (tecla Q) y el folleto en A4 impreso en la mesa.
- [ ] Móvil con datos 4G/5G compartiendo red (por si el Wi-Fi falla).

### Plan de respaldo
| Si pasa esto | Haz esto |
|---|---|
| El Wi-Fi del campus bloquea o va lento | Que los alumnos usen datos móviles. La app sigue funcionando: si el tiempo real falla, cada portátil consulta el estado cada 6 s. |
| Alguien se queda «colgado» en otra diapositiva | Que recargue la página: vuelve a la del ponente. |
| No llegan correos del regalo | Los enlaces de descarga aparecen en pantalla al pedir el regalo. Luego reenvía desde `/admin → Regalos → Reenviar`. |
| El asistente dice que está saturado o sin saldo | Que el alumno pulse «Clave» y pegue una clave gratuita de Gemini (aistudio.google.com/apikey). |
| Vercel o Supabase caídos | Presenta desde `/stand?modo=proyector` en tu portátil y comparte el PDF de la plantilla por WhatsApp. |
| Se olvida el PIN | Cámbialo en Vercel → Settings → Environment Variables → `ADMIN_PIN` → Redeploy. |

---

## 6. Desarrollo local (opcional)

Necesitas Node.js 20 o superior.

```bash
npm install
cp .env.example .env.local   # rellena las claves
npm run dev                  # http://localhost:3000
```

Sin variables de Supabase arranca en modo demo, útil para probar diseño y textos.

---

## 7. Esquema SQL (Supabase → SQL Editor → Run)

```sql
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
```

---

Privacidad: los correos se usan solo para enviar el regalo y gestionar la plaza. La encuesta, el test y la valoración son anónimos. Las IPs se guardan como hash. Borra los datos después del evento.

Hecho por Daniel Rubio de Andrés y Emiliano Javier Carrasco González.

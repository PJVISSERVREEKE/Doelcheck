# Doelcheck data-cache

Doelcheck draait op Netlify, maar Netlify is de plek waar de website staat. De data wordt in de huidige bruikbare versie lokaal in de browser bewaard.

Als er later een aparte database/auth-oplossing wordt gekoppeld, kan dezelfde staat ook online per account bewaard worden.

```text
doelcheck-demo-state
doelcheck-auth-session
```

## Wat wordt bewaard?

- klasnaam
- naam leerkracht
- leerlingnummers
- ingestelde lesgroep
- gekozen groep/blok/doel
- vinkjes per lesdoel
- online sessie, wanneer een leerkracht inlogt

## Belangrijk gedrag

- Vinkjes worden per lesdoel opgeslagen.
- Klik je nog een keer op hetzelfde ingevulde vinkje, dan wordt die keuze leeg.
- Als je een ander lesdoel kiest, zie je de vinkjes van dat doel.
- Analyses gebruiken alleen data van de ingestelde lesgroep.
- Data van bijvoorbeeld groep 5 vervuilt de analyse van groep 7 niet.
- Zonder cloudconfiguratie blijft alles werken in lokale feedbackmodus.
- Netlify alleen is genoeg om de app te openen en te gebruiken.
- Netlify alleen is niet genoeg om data per leerkracht op andere apparaten terug te laten komen.

## Optionele online opslag later

Een mogelijke route is Supabase naast Netlify. Maak dan in Supabase een project aan en voeg deze environment variables toe aan Netlify:

```text
VITE_SUPABASE_URL=https://jouw-project.supabase.co
VITE_SUPABASE_ANON_KEY=...
```

Maak daarna deze tabel en policies:

```sql
create table if not exists public.teacher_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.teacher_states enable row level security;

create policy "Teachers can read their own state"
on public.teacher_states
for select
using (auth.uid() = user_id);

create policy "Teachers can insert their own state"
on public.teacher_states
for insert
with check (auth.uid() = user_id);

create policy "Teachers can update their own state"
on public.teacher_states
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
```

Supabase Auth gebruikt e-mail en wachtwoord. Als e-mailbevestiging aanstaat, moet een nieuwe gebruiker eerst de bevestigingsmail afronden voordat inloggen werkt.

## Opslagversie

De huidige opslagversie is `4`. Oude demo-opslag met losse `checks` wordt automatisch omgezet naar `checkData` per doel.

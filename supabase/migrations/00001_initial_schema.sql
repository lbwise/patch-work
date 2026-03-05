-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- PATCHES — raw JSON blobs describing a synth patch
-- ============================================================
create table if not exists public.patches (
    id          uuid        primary key default gen_random_uuid(),
    data        jsonb       not null,
    created_at  timestamptz not null default now()
);

alter table public.patches enable row level security;

-- Anyone can read patches; only authenticated users can insert
create policy "patches_select" on public.patches
    for select using (true);

create policy "patches_insert" on public.patches
    for insert with check (auth.uid() is not null);

-- ============================================================
-- CHALLENGES — a target patch at a given difficulty
-- ============================================================
create table if not exists public.challenges (
    id          uuid        primary key default gen_random_uuid(),
    patch_id    uuid        not null references public.patches(id) on delete cascade,
    difficulty  text        not null check (difficulty in ('easy', 'medium', 'hard')),
    created_at  timestamptz not null default now()
);

create index if not exists challenges_patch_id_idx on public.challenges(patch_id);

alter table public.challenges enable row level security;

create policy "challenges_select" on public.challenges
    for select using (true);

create policy "challenges_insert" on public.challenges
    for insert with check (auth.uid() is not null);

-- ============================================================
-- USERS — extends auth.users
-- ============================================================
create table if not exists public.users (
    id          uuid        primary key references auth.users(id) on delete cascade,
    username    text        unique,
    rank        int         not null default 0,
    pfp         text,
    email       text        unique,
    created_at  timestamptz not null default now()
);

create index if not exists users_rank_idx on public.users(rank desc);

alter table public.users enable row level security;

-- Anyone can read user profiles
create policy "users_select" on public.users
    for select using (true);

-- Users can only update their own row
create policy "users_update" on public.users
    for update using (auth.uid() = id);

-- ============================================================
-- CHALLENGE ATTEMPTS
-- ============================================================
create table if not exists public.challenge_attempts (
    id              uuid        primary key default gen_random_uuid(),
    challenge_id    uuid        not null references public.challenges(id) on delete cascade,
    user_id         uuid        not null references public.users(id) on delete cascade,
    patch_id        uuid        not null references public.patches(id) on delete cascade,
    duration        decimal,
    score           decimal,
    created_at      timestamptz not null default now()
);

create index if not exists challenge_attempts_user_id_idx on public.challenge_attempts(user_id);
create index if not exists challenge_attempts_challenge_id_idx on public.challenge_attempts(challenge_id);

alter table public.challenge_attempts enable row level security;

create policy "attempts_select" on public.challenge_attempts
    for select using (true);

create policy "attempts_insert" on public.challenge_attempts
    for insert with check (auth.uid() = user_id);

-- ============================================================
-- TRIGGER — auto-create public.users row on sign-up
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
    insert into public.users (id, email, pfp, username)
    values (
        new.id,
        new.email,
        new.raw_user_meta_data->>'avatar_url',
        -- Use Google display name as initial username, fallback to email prefix
        coalesce(
            new.raw_user_meta_data->>'name',
            split_part(new.email, '@', 1)
        )
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

create or replace trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

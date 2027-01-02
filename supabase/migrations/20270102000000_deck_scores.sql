-- Global arcade leaderboard for Deck mini-game (3-letter A-Z initials, profanity-filtered).

create table if not exists public.deck_scores (
  id bigint generated always as identity primary key,
  initials text not null check (initials ~ '^[A-Z]{1,3}$'),
  best_hand bigint not null check (best_hand > 0 and best_hand <= 999999999999),
  ante smallint not null check (ante >= 1 and ante <= 99),
  round smallint not null check (round >= 1 and round <= 999),
  won boolean not null default false,
  seed text not null check (char_length(seed) between 1 and 16),
  created_at timestamptz not null default now()
);

create index if not exists deck_scores_rank_idx
  on public.deck_scores (best_hand desc, ante desc, created_at asc);

alter table public.deck_scores enable row level security;

create policy "anon_select_deck_scores"
  on public.deck_scores
  for select
  to anon
  using (true);

create or replace function public.submit_deck_score(
  p_initials text,
  p_best_hand bigint,
  p_ante smallint,
  p_round smallint,
  p_won boolean,
  p_seed text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_initials text := upper(regexp_replace(coalesce(p_initials, ''), '[^A-Za-z]', '', 'g'));
  v_seed text := upper(left(regexp_replace(coalesce(p_seed, 'DECK'), '[^A-Za-z0-9_-]', '', 'g'), 16));
  v_id bigint;
  v_blocked text[] := array[
    'ASS', 'BCH', 'BLD', 'BLY', 'BUM', 'COK', 'CUM', 'DIK', 'DIE',
    'EBA', 'EBL', 'EBU', 'FAG', 'FAP', 'FCK', 'FUC', 'FUK', 'FUQ',
    'GAY', 'GOV', 'HOE', 'HUE', 'HUI', 'HUY', 'JEW', 'JIZ', 'JOP',
    'KIK', 'KKK', 'KYS', 'LOH', 'LOX', 'NAH', 'NAX', 'NGR', 'NIG',
    'NUT', 'PDR', 'PHK', 'PID', 'PIS', 'POS', 'SEX', 'SLU', 'SOB',
    'STF', 'SUC', 'SUK', 'SYK', 'TIT', 'VAG', 'WOP', 'WTF', 'XUI',
    'XUY', 'XYI', 'XYU', 'ZAL'
  ];
begin
  if v_initials !~ '^[A-Z]{1,3}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_initials');
  end if;

  if v_initials = any(v_blocked) then
    return jsonb_build_object('ok', false, 'error', 'blocked_initials');
  end if;

  if p_best_hand is null or p_best_hand <= 0 or p_best_hand > 999999999999 then
    return jsonb_build_object('ok', false, 'error', 'invalid_score');
  end if;

  if p_ante is null or p_ante < 1 or p_ante > 99 then
    return jsonb_build_object('ok', false, 'error', 'invalid_ante');
  end if;

  if p_round is null or p_round < 1 or p_round > 999 then
    return jsonb_build_object('ok', false, 'error', 'invalid_round');
  end if;

  if char_length(v_seed) = 0 then
    v_seed := 'DECK';
  end if;

  insert into public.deck_scores (initials, best_hand, ante, round, won, seed)
  values (v_initials, p_best_hand, p_ante, p_round, coalesce(p_won, false), v_seed)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.get_deck_leaderboard(p_limit int default 15)
returns table(
  id bigint,
  initials text,
  best_hand bigint,
  ante smallint,
  round smallint,
  won boolean,
  seed text,
  created_at timestamptz
)
language sql
security definer
stable
set search_path = public
as $$
  select s.id, s.initials, s.best_hand, s.ante, s.round, s.won, s.seed, s.created_at
  from public.deck_scores s
  order by s.best_hand desc, s.ante desc, s.created_at asc
  limit greatest(1, least(coalesce(p_limit, 15), 50));
$$;

grant execute on function public.submit_deck_score(text, bigint, smallint, smallint, boolean, text) to anon;
grant execute on function public.get_deck_leaderboard(int) to anon;

-- Free plan: 10 generations per UTC day. Pro (active or trialing) is unlimited.
-- Run this in the Supabase SQL editor after 001_projects.sql.

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  status text not null default 'inactive' check (status in (
    'inactive', 'incomplete', 'incomplete_expired', 'trialing', 'active',
    'past_due', 'canceled', 'unpaid', 'paused'
  )),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.generation_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  count integer not null default 0 check (count >= 0),
  primary key (user_id, day)
);

alter table public.subscriptions enable row level security;
alter table public.generation_usage enable row level security;

drop policy if exists "subscriptions_select_own" on public.subscriptions;
drop policy if exists "generation_usage_select_own" on public.generation_usage;

create policy "subscriptions_select_own"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "generation_usage_select_own"
  on public.generation_usage for select
  using (auth.uid() = user_id);

grant select on public.subscriptions to authenticated;
grant select on public.generation_usage to authenticated;

create or replace function public.generation_quota()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  current_plan text := 'free';
  used_count integer := 0;
  customer boolean := false;
begin
  if uid is null then
    raise exception 'Sign in required';
  end if;

  select
    case when status in ('active', 'trialing') and plan = 'pro' then 'pro' else 'free' end,
    stripe_customer_id is not null
  into current_plan, customer
  from public.subscriptions
  where user_id = uid;

  if not found then
    current_plan := 'free';
    customer := false;
  end if;

  if current_plan = 'pro' then
    return jsonb_build_object(
      'plan', 'pro',
      'remaining', null,
      'used', 0,
      'limit', null,
      'has_customer', customer
    );
  end if;

  select count into used_count
  from public.generation_usage
  where user_id = uid and day = (timezone('utc', now()))::date;

  used_count := coalesce(used_count, 0);

  return jsonb_build_object(
    'plan', 'free',
    'remaining', greatest(10 - used_count, 0),
    'used', used_count,
    'limit', 10,
    'has_customer', customer
  );
end;
$$;

create or replace function public.consume_generation()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  current_plan text := 'free';
  used_count integer;
  customer boolean := false;
  today date := (timezone('utc', now()))::date;
begin
  if uid is null then
    raise exception 'Sign in required';
  end if;

  select
    case when status in ('active', 'trialing') and plan = 'pro' then 'pro' else 'free' end,
    stripe_customer_id is not null
  into current_plan, customer
  from public.subscriptions
  where user_id = uid;

  if not found then
    current_plan := 'free';
    customer := false;
  end if;

  if current_plan = 'pro' then
    return jsonb_build_object(
      'allowed', true,
      'plan', 'pro',
      'remaining', null,
      'used', 0,
      'limit', null,
      'has_customer', customer
    );
  end if;

  insert into public.generation_usage as usage (user_id, day, count)
  values (uid, today, 1)
  on conflict (user_id, day)
  do update set count = usage.count + 1
  where usage.count < 10
  returning count into used_count;

  if used_count is null then
    select count into used_count
    from public.generation_usage
    where user_id = uid and day = today;

    return jsonb_build_object(
      'allowed', false,
      'plan', 'free',
      'remaining', 0,
      'used', coalesce(used_count, 10),
      'limit', 10,
      'has_customer', customer
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'plan', 'free',
    'remaining', 10 - used_count,
    'used', used_count,
    'limit', 10,
    'has_customer', customer
  );
end;
$$;

create or replace function public.refund_generation()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  current_plan text := 'free';
  today date := (timezone('utc', now()))::date;
begin
  if uid is null then
    raise exception 'Sign in required';
  end if;

  select case when status in ('active', 'trialing') and plan = 'pro' then 'pro' else 'free' end
  into current_plan
  from public.subscriptions
  where user_id = uid;

  if current_plan = 'pro' then
    return;
  end if;

  update public.generation_usage
  set count = greatest(count - 1, 0)
  where user_id = uid and day = today;
end;
$$;

revoke all on function public.generation_quota() from public;
revoke all on function public.consume_generation() from public;
revoke all on function public.refund_generation() from public;
grant execute on function public.generation_quota() to authenticated;
grant execute on function public.consume_generation() to authenticated;
grant execute on function public.refund_generation() to authenticated;

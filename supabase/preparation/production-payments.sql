begin;
-- Run only during controlled cutover, after reconciling legacy transactions.
lock table public.entitlements in share row exclusive mode;
create schema studio_stripe;
revoke all on schema studio_stripe from public,anon,authenticated;
grant usage on schema studio_stripe to service_role;
create table studio_stripe.cutover(singleton boolean primary key default true check(singleton),epoch bigint not null);
create table studio_stripe.account_baselines(user_id uuid primary key references auth.users(id) on delete cascade,legacy_active boolean not null default false,revoked_through bigint not null default 0);
create table studio_stripe.events(event_id text primary key,payment_id text not null,kind text not null check(kind in ('paid','refund')));
create table studio_stripe.payments(payment_id text primary key,charge_id text not null unique,user_id uuid references auth.users(id) on delete set null,started_at bigint,reconciled boolean not null default false,currency text not null check(currency ~ '^[a-z]{3}$'),amount bigint not null check(amount>0),refunded bigint not null check(refunded between 0 and amount));
alter table studio_stripe.cutover enable row level security;
alter table studio_stripe.account_baselines enable row level security;
alter table studio_stripe.events enable row level security;
alter table studio_stripe.payments enable row level security;
revoke all on all tables in schema studio_stripe from public,anon,authenticated;
grant select,insert,update on all tables in schema studio_stripe to service_role;
insert into studio_stripe.cutover(epoch) values(floor(extract(epoch from clock_timestamp()))::bigint);
insert into studio_stripe.account_baselines(user_id,legacy_active) select user_id,active from public.entitlements where product='studio-full';
CREATE OR REPLACE FUNCTION studio_stripe.record_manual_revocation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  target uuid;
begin
  if current_setting('studio_stripe.projecting', true) = '1' then
    return null;
  end if;
  if TG_OP = 'DELETE' then
    if old.product <> 'studio-full' then return null; end if;
    target := old.user_id;
  elsif new.product = 'studio-full' and not new.active then
    target := new.user_id;
  end if;
  -- Auth account deletion cascades through both tables and needs no watermark.
  if target is not null and exists (select 1 from auth.users where id = target) then
    insert into studio_stripe.account_baselines(user_id, legacy_active, revoked_through)
    values (target, false, greatest(
      floor(extract(epoch from clock_timestamp()))::bigint,
      (select max(started_at) from studio_stripe.payments where user_id = target)
    ))
    on conflict (user_id) do update
      set legacy_active = false,
          revoked_through = greatest(studio_stripe.account_baselines.revoked_through, excluded.revoked_through);
  end if;
  return null;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.studio_apply_stripe_event(p_event_id text, p_kind text, p_payment_id text, p_charge_id text, p_currency text, p_amount bigint, p_refunded bigint, p_user_id uuid DEFAULT NULL::uuid, p_started_at bigint DEFAULT NULL::bigint, p_product_verified boolean DEFAULT false)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  payment studio_stripe.payments%rowtype;
  account_id uuid;
  active_now boolean;
  previous_projection text;
begin
  if p_event_id is null or p_event_id !~ '^evt_[a-zA-Z0-9_]+$'
    or p_payment_id is null or p_payment_id !~ '^pi_[a-zA-Z0-9_]+$'
    or p_charge_id is null or p_charge_id !~ '^(ch|py)_[a-zA-Z0-9_]+$'
    or p_kind is null or p_kind not in ('paid', 'refund')
    or p_currency is distinct from 'eur'
    or p_amount is distinct from 1490
    or p_refunded is null or p_refunded not between 0 and p_amount
    or (p_kind = 'paid' and (p_product_verified is distinct from true or p_user_id is null or p_started_at is null or p_started_at <= 0))
    or (p_kind = 'refund' and (p_user_id is not null or p_started_at is not null or p_refunded = 0))
  then
    raise exception 'Invalid Stripe event data' using errcode = '22023';
  end if;

  -- Serialize webhook projections with one another and with direct operator
  -- writes to entitlements. Reads remain available during this short transaction.
  lock table public.entitlements in share row exclusive mode;

  select * into payment from studio_stripe.payments where payment_id = p_payment_id;
  if p_kind = 'refund' and payment.payment_id is null and p_product_verified is distinct from true then
    return 'ignored';
  end if;

  insert into studio_stripe.events(event_id, payment_id, kind)
  values (p_event_id, p_payment_id, p_kind)
  on conflict (event_id) do nothing;
  if not found then return 'duplicate'; end if;

  if payment.payment_id is not null and (
    payment.charge_id <> p_charge_id or payment.currency <> p_currency or payment.amount <> p_amount
    or (p_kind = 'paid' and payment.started_at is not null
      and (payment.started_at <> p_started_at or payment.user_id is distinct from p_user_id))
  ) then
    raise exception 'Inconsistent Stripe payment data' using errcode = '22023';
  end if;

  insert into studio_stripe.payments(payment_id, charge_id, user_id, started_at, currency, amount, refunded)
  values (p_payment_id, p_charge_id, p_user_id, p_started_at, p_currency, p_amount, p_refunded)
  on conflict (payment_id) do update set
    user_id = coalesce(studio_stripe.payments.user_id, excluded.user_id),
    started_at = coalesce(studio_stripe.payments.started_at, excluded.started_at),
    refunded = greatest(studio_stripe.payments.refunded, excluded.refunded)
  returning user_id into account_id;

  -- Refunds can arrive before Checkout. Keep the cumulative amount until the
  -- paid event supplies the purchaser. Late snapshots cannot undo a refund.
  if account_id is null then return 'recorded'; end if;

  select coalesce(b.legacy_active, false) or exists (
    select 1 from studio_stripe.payments p
    where p.user_id = account_id and p.refunded < p.amount
      and (p.reconciled or p.started_at > c.epoch)
      and p.started_at > coalesce(b.revoked_through, 0)
  ) into active_now
  from studio_stripe.cutover c
  left join studio_stripe.account_baselines b on b.user_id = account_id;

  previous_projection := current_setting('studio_stripe.projecting', true);
  perform set_config('studio_stripe.projecting', '1', true);
  insert into public.entitlements(user_id, product, active)
  values (account_id, 'studio-full', active_now)
  on conflict (user_id, product) do update set active = excluded.active
  where public.entitlements.active is distinct from excluded.active;
  perform set_config('studio_stripe.projecting', coalesce(previous_projection, ''), true);
  return 'applied';
end;
$function$
;
revoke all on function public.studio_apply_stripe_event(text,text,text,text,text,bigint,bigint,uuid,bigint,boolean) from public,anon,authenticated;
grant execute on function public.studio_apply_stripe_event(text,text,text,text,text,bigint,bigint,uuid,bigint,boolean) to service_role;
revoke all on function studio_stripe.record_manual_revocation() from public,anon,authenticated;
create trigger stripe_manual_revocation after insert or delete or update of active on public.entitlements for each row execute function studio_stripe.record_manual_revocation();
commit;

#!/usr/bin/env bash
# Runs SQL and concurrent sessions in a fresh container with no network or host volumes.
set -euo pipefail
cd "$(dirname "$0")/.."
container="studio-stripe-regression-$$"
docker run --rm --detach --network none --name "$container" \
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine >/dev/null
trap 'docker rm -f "$container" >/dev/null 2>&1 || true' EXIT

sql() { docker exec -i "$container" psql -X -U postgres -v ON_ERROR_STOP=1 "$@"; }
for attempt in {1..30}; do
  if docker logs "$container" 2>&1 | grep -q 'init process complete' &&
     docker exec "$container" pg_isready -U postgres >/dev/null; then break; fi
  sleep 1
done
sql <<'SQL'
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
insert into auth.users(id)
select ('00000000-0000-0000-0000-'||lpad(i::text,12,'0'))::uuid
from generate_series(1,9) i;
SQL
sql < supabase/migrations/202611270001_accounts.sql
sql <<'SQL'
insert into public.entitlements(user_id, product, active) values
 ('00000000-0000-0000-0000-000000000008','studio-full',true),
 ('00000000-0000-0000-0000-000000000009','studio-full',false);
SQL
sql < supabase/migrations/20261201155856_stripe_isolated_event_ledger.sql
sql < tests/stripe-ledger.test.sql

# Hold a payment transaction open while two independent connections deliver
# the same event and its full refund.
sql <<'SQL' &
begin;
set local role service_role;
select public.studio_apply_stripe_event(
 'evt_race','paid','pi_race','ch_race','eur',1500,0,
 '00000000-0000-0000-0000-000000000003', (select epoch+1 from studio_stripe.cutover));
select pg_sleep(2);
commit;
SQL
first=$!
locked=false
for attempt in {1..30}; do
  if sql -Atc "select exists(select 1 from pg_locks where relation='public.entitlements'::regclass and mode='ShareRowExclusiveLock' and granted)" | grep -qx t; then
    locked=true
    break
  fi
  sleep 0.1
done
test "$locked" = true
sql <<'SQL' &
set role service_role;
select public.studio_apply_stripe_event(
 'evt_race','paid','pi_race','ch_race','eur',1500,0,
 '00000000-0000-0000-0000-000000000003', (select epoch+1 from studio_stripe.cutover));
SQL
duplicate=$!
sql <<'SQL' &
set role service_role;
select public.studio_apply_stripe_event('evt_race_refund','refund','pi_race','ch_race','eur',1500,1500,p_product_verified=>true);
SQL
refund=$!
wait "$first"
wait "$duplicate"
wait "$refund"
sql <<'SQL'
do $$
begin
 if (select count(*) from studio_stripe.events where payment_id='pi_race') <> 2
 or (select refunded from studio_stripe.payments where payment_id='pi_race') is distinct from 1500::bigint
 or (select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000003') is distinct from false
 then raise exception 'Concurrent payment, duplicate and refund did not converge'; end if;
end;
$$;
select 'Concurrent payment + duplicate + refund passed' as result;
SQL

# A manual write holds the entitlement lock while an already-started payment
# is delivered for the first time on another connection.
sql <<'SQL'
insert into public.entitlements(user_id, product, active)
values ('00000000-0000-0000-0000-000000000004','studio-full',true);
SQL
sql <<'SQL' &
begin;
update public.entitlements set active=false where user_id='00000000-0000-0000-0000-000000000004';
select pg_sleep(2);
commit;
SQL
operator=$!
locked=false
for attempt in {1..30}; do
  if sql -Atc "select exists(select 1 from pg_locks where relation='public.entitlements'::regclass and mode='RowExclusiveLock' and granted)" | grep -qx t; then
    locked=true
    break
  fi
  sleep 0.1
done
test "$locked" = true
sql <<'SQL'
set role service_role;
select public.studio_apply_stripe_event(
 'evt_operator_race','paid','pi_operator_race','ch_operator_race','eur',1500,0,
 '00000000-0000-0000-0000-000000000004', (select epoch+1 from studio_stripe.cutover));
SQL
wait "$operator"
sql <<'SQL'
do $$
begin
 if (select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000004') is distinct from false
 or not exists(select 1 from studio_stripe.events where event_id='evt_operator_race')
 then raise exception 'Concurrent manual revocation failed'; end if;
end;
$$;
select 'Concurrent manual revocation + previously started payment passed' as result;
SQL

-- Run with psql -v ON_ERROR_STOP=1 against a disposable migrated fixture.
create function pg_temp.check(condition boolean, scenario text) returns void language plpgsql as $$
begin
  if condition is distinct from true then raise exception 'Failed: %', scenario; end if;
end;
$$;

select pg_temp.check(
  not has_function_privilege('authenticated', 'public.studio_apply_stripe_event(text,text,text,text,text,bigint,bigint,uuid,bigint,boolean)', 'execute')
  and not has_function_privilege('anon', 'public.studio_apply_stripe_event(text,text,text,text,text,bigint,bigint,uuid,bigint,boolean)', 'execute')
  and not has_schema_privilege('authenticated', 'studio_stripe', 'usage')
  and has_function_privilege('service_role', 'public.studio_apply_stripe_event(text,text,text,text,text,bigint,bigint,uuid,bigint,boolean)', 'execute'),
  'ledger and RPC permissions');

select epoch + 1 as started, epoch - 1 as old from studio_stripe.cutover \gset
set role service_role;
select pg_temp.check(public.studio_apply_stripe_event('evt_paid1','paid','pi_one','ch_one','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :started) = 'applied', 'initial payment');
select pg_temp.check(public.studio_apply_stripe_event('evt_paid1','paid','pi_one','ch_one','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :started) = 'duplicate', 'duplicate event');
select pg_temp.check(public.studio_apply_stripe_event('evt_async1','paid','pi_one','ch_one','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :started) = 'applied', 'same payment, distinct event ID');
select public.studio_apply_stripe_event('evt_partial','refund','pi_one','ch_one','eur',1500,800);
select public.studio_apply_stripe_event('evt_oldpartial','refund','pi_one','ch_one','eur',1500,200);
select pg_temp.check((select refunded=800 from studio_stripe.payments where payment_id='pi_one'), 'out-of-order partial refunds');
select pg_temp.check((select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000001'), 'partial refund keeps access');
select public.studio_apply_stripe_event('evt_full','refund','pi_one','ch_one','eur',1500,1500);
select public.studio_apply_stripe_event('evt_late_paid','paid','pi_one','ch_one','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :started);
select pg_temp.check((select not active from public.entitlements where user_id='00000000-0000-0000-0000-000000000001'), 'full refund and late payment snapshot');
select public.studio_apply_stripe_event('evt_refund_first','refund','pi_two','ch_two','eur',1500,1500,p_product_verified=>true);
select public.studio_apply_stripe_event('evt_paid_later','paid','pi_two','ch_two','eur',1500,0,
  '00000000-0000-0000-0000-000000000002', :started);
select pg_temp.check((select not active from public.entitlements where user_id='00000000-0000-0000-0000-000000000002'), 'refund before checkout');

select public.studio_apply_stripe_event('evt_repurchase','paid','pi_new','ch_new','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :started);
select public.studio_apply_stripe_event('evt_full_old_again','refund','pi_one','ch_one','eur',1500,1500);
select pg_temp.check((select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000001'), 'new legitimate purchase survives old refund');

update public.entitlements set active=false where user_id='00000000-0000-0000-0000-000000000001';
select revoked_through as revoked, revoked_through+1 as later from studio_stripe.account_baselines
where user_id='00000000-0000-0000-0000-000000000001' \gset
select public.studio_apply_stripe_event('evt_late_revoked','paid','pi_new','ch_new','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :started);
select public.studio_apply_stripe_event('evt_unseen_old','paid','pi_old','ch_old','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :revoked);
select pg_temp.check((select not active from public.entitlements where user_id='00000000-0000-0000-0000-000000000001'), 'manual revocation fences known and late unseen payments');
select public.studio_apply_stripe_event('evt_later','paid','pi_later','ch_later','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :later);
select pg_temp.check((select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000001'), 'payment started after manual revocation');
delete from public.entitlements where user_id='00000000-0000-0000-0000-000000000001';
select public.studio_apply_stripe_event('evt_after_delete','paid','pi_after_delete','ch_after_delete','eur',1500,0,
  '00000000-0000-0000-0000-000000000001', :revoked);
select pg_temp.check(not (select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000001'), 'manual deletion fences old payments');

select public.studio_apply_stripe_event('evt_legacy_paid','paid','pi_legacy','ch_legacy','eur',1500,0,
  '00000000-0000-0000-0000-000000000009', :old);
select pg_temp.check((select not active from public.entitlements where user_id='00000000-0000-0000-0000-000000000009'), 'legacy inactive right is not restored');
select public.studio_apply_stripe_event('evt_legacy_new','paid','pi_legacy_new','ch_legacy_new','eur',1500,0,
  '00000000-0000-0000-0000-000000000008', :started);
select public.studio_apply_stripe_event('evt_legacy_new_refund','refund','pi_legacy_new','ch_legacy_new','eur',1500,1500);
select pg_temp.check((select active from public.entitlements where user_id='00000000-0000-0000-0000-000000000008'), 'migration preserves legacy active right for reconciliation');

do $$
begin
  perform public.studio_apply_stripe_event('evt_conflict','refund','pi_one','ch_one','usd',1500,1500);
  raise exception 'Conflicting payment unexpectedly accepted';
exception when invalid_parameter_value then
  perform pg_temp.check(not exists(select 1 from studio_stripe.events where event_id='evt_conflict'), 'failed event rolls back');
end;
$$;
select pg_temp.check(public.studio_apply_stripe_event(
  'evt_unrelated','refund','pi_unrelated','ch_unrelated','eur',1500,1500) = 'ignored',
  'unidentified refund is ignored');
reset role;

-- Simulate operator reconciliation of a validated pre-cutover payment.
insert into studio_stripe.payments(payment_id,charge_id,user_id,started_at,reconciled,currency,amount,refunded)
values ('pi_reconciled','ch_reconciled','00000000-0000-0000-0000-000000000008', :old, true,'eur',1500,0);
update studio_stripe.account_baselines set legacy_active=false where user_id='00000000-0000-0000-0000-000000000008';
set role service_role;
select public.studio_apply_stripe_event('evt_reconciled_refund','refund','pi_reconciled','ch_reconciled','eur',1500,1500);
select pg_temp.check((select not active from public.entitlements where user_id='00000000-0000-0000-0000-000000000008'),
  'refund on a reconciled legacy payment without Checkout metadata');
reset role;
select 'Stripe ledger SQL assertions passed' as result;

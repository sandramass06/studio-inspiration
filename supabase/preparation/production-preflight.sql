-- Read-only preflight. No data changes.
begin read only;
select count(*) as legacy_transactions,
count(*) filter(where checkout_session_id like 'cs_test_%') as test_transactions,
count(*) filter(where checkout_session_id like 'cs_live_%') as live_transactions
from public.studio_payment_transactions;
select count(*) filter(where active) as active_premium from public.entitlements where product='studio-full';
select count(*) as active_test_linked from public.entitlements e where e.product='studio-full' and e.active and exists(select 1 from public.studio_payment_transactions t where t.user_id=e.user_id and t.checkout_session_id like 'cs_test_%');
select tablename,rowsecurity from pg_tables where schemaname='public' and tablename in ('entitlements','studio_inspirations','studio_payment_transactions','studio_quota_requests');
select proname from pg_proc where pronamespace='public'::regnamespace and proname in ('studio_quota_status','studio_quota_reserve','studio_quota_finish','studio_apply_stripe_event');
rollback;
-- STOP before payment cutover: explicitly classify existing active rights.
-- Never treat test sessions as verified live payments. Preserve historical rows.
-- Keep checkout disabled and old webhook unchanged until coordinated cutover.

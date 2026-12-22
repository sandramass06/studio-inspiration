-- Run only against an isolated test database. Everything is rolled back.
begin;
insert into auth.users(id,aud,role,email)
 values ('0d11ae01-0d11-4ae1-bd11-000000000001','authenticated','authenticated','fixture-withdrawal-a@example.invalid'),
 ('0d11ae01-0d11-4ae1-bd11-000000000002','authenticated','authenticated','fixture-withdrawal-b@example.invalid');
insert into studio_stripe.payments(payment_id,charge_id,user_id,started_at,currency,amount,refunded)
 values ('pi_withdrawal_fixture_a','ch_withdrawal_fixture_a','0d11ae01-0d11-4ae1-bd11-000000000001',extract(epoch from now())::bigint,'eur',1490,0),
 ('pi_withdrawal_fixture_b','ch_withdrawal_fixture_b','0d11ae01-0d11-4ae1-bd11-000000000002',extract(epoch from now()-interval '30 days')::bigint,'eur',1490,0);
set local role service_role;
do $$
declare a uuid:='0d11ae01-0d11-4ae1-bd11-000000000001'; b uuid:='0d11ae01-0d11-4ae1-bd11-000000000002';
 r jsonb; dup jsonb; token uuid; token2 uuid; id uuid; id2 uuid; state text;
begin
 assert jsonb_array_length(public.studio_withdrawal_orders(a))=1,'orders limited to owner';
 assert public.studio_withdrawal_orders(a)->0->>'payment_id'='pi_withdrawal_fixture_a','owned payment';
 assert public.studio_withdrawal_request(a,'pi_withdrawal_fixture_b','A','B','a@example.invalid') is null,'cross account refused';
 assert public.studio_withdrawal_request(a,'pi_nonexistent','A','B','a@example.invalid') is null,'unknown order refused';
 r:=public.studio_withdrawal_request(a,'pi_withdrawal_fixture_a','Élodie','D’Or','a@example.invalid');
 id:=(r->>'id')::uuid;assert id is not null and r->>'ack_state'='pending','request recorded';
 dup:=public.studio_withdrawal_request(a,'pi_withdrawal_fixture_a','Changed','Name','other@example.invalid');
 assert r=dup,'duplicate preserves immutable proof';
 assert public.studio_withdrawal_claim_ack(b,id) is null,'cross account claim refused';
 token:=public.studio_withdrawal_claim_ack(a,id);assert token is not null,'first claim';
 assert public.studio_withdrawal_claim_ack(a,id) is null,'second claim refused';
 assert public.studio_withdrawal_finish_ack(a,id,gen_random_uuid(),'sent','provider-fixture') is null,'bad token refused';
 assert public.studio_withdrawal_finish_ack(a,id,token,'pending',null)='pending','explicit retry';
 token2:=public.studio_withdrawal_claim_ack(a,id);assert token2 is not null and token2<>token,'reclaim distinct token';
 assert public.studio_withdrawal_finish_ack(a,id,token2,'sent','provider-fixture')='sent','ack success';
 assert public.studio_withdrawal_claim_ack(a,id) is null,'sent cannot resend';
 assert public.studio_withdrawal_orders(a)->0->>'ack_state'='sent','status persisted';
 r:=public.studio_withdrawal_request(b,'pi_withdrawal_fixture_b','B','Buyer','b@example.invalid');
 id2:=(r->>'id')::uuid;assert id2 is not null,'older order accepted for review';
 for i in 1..3 loop
  token:=public.studio_withdrawal_claim_ack(b,id2);assert token is not null,'retry claim';
  state:=public.studio_withdrawal_finish_ack(b,id2,token,'pending',null);
 end loop;
 assert state='review' and public.studio_withdrawal_claim_ack(b,id2) is null,'retry cap';
 assert (select refunded from studio_stripe.payments where payment_id='pi_withdrawal_fixture_a')=0,'no refund issued';
 assert not has_function_privilege('authenticated','public.studio_withdrawal_request(uuid,text,text,text,text)','EXECUTE'),'authenticated no privileged rpc';
 assert not has_function_privilege('anon','public.studio_withdrawal_orders(uuid)','EXECUTE'),'anonymous no privileged rpc';
end $$;
reset role;
rollback;
select 'withdrawal SQL checks passed; rolled back' as result;

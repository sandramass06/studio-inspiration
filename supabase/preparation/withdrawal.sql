-- Preparation only. Apply to the isolated test project before any production rollout.
-- This does not refund payments, change entitlements, or modify quota/analysis tables.
create table studio_stripe.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  payment_id text not null unique references studio_stripe.payments(payment_id),
  user_id uuid not null references auth.users(id),
  first_name text not null check (char_length(btrim(first_name)) between 1 and 100 and first_name !~ '[[:cntrl:]]'),
  last_name text not null check (char_length(btrim(last_name)) between 1 and 100 and last_name !~ '[[:cntrl:]]'),
  email text not null check (char_length(email) between 3 and 254 and email !~ '[[:cntrl:]]'),
  submitted_at timestamptz not null default clock_timestamp(),
  ack_state text not null default 'pending' check (ack_state in ('pending','sending','sent','review')),
  ack_attempts integer not null default 0 check (ack_attempts between 0 and 3),
  claimed_at timestamptz,
  claim_token uuid,
  ack_sent_at timestamptz,
  provider_message_id text,
  check ((ack_state = 'sent') = (ack_sent_at is not null)),
  check ((ack_state = 'sending') = (claim_token is not null))
);
alter table studio_stripe.withdrawal_requests enable row level security;
revoke all on studio_stripe.withdrawal_requests from public, anon, authenticated;
grant select,insert,update on studio_stripe.withdrawal_requests to service_role;
create index studio_withdrawal_user_idx on studio_stripe.withdrawal_requests(user_id);
create index studio_withdrawal_ack_idx on studio_stripe.withdrawal_requests(ack_state,submitted_at);

-- Service-role-only RPC; the Edge Function derives the user id from verified Auth.
create function public.studio_withdrawal_orders(p_user uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
   'payment_id', p.payment_id, 'paid_at', to_timestamp(p.started_at),
   'amount', p.amount, 'refunded', p.refunded, 'request_id', w.id,
   'submitted_at', w.submitted_at, 'ack_state', w.ack_state
 ) order by p.started_at desc), '[]'::jsonb)
 from studio_stripe.payments p
 left join studio_stripe.withdrawal_requests w on w.payment_id = p.payment_id and w.user_id = p_user
 where p.user_id = p_user and p.started_at is not null and p.currency = 'eur' and p.amount = 1490;
$$;

create function public.studio_withdrawal_request(p_user uuid,p_payment text,p_first text,p_last text,p_email text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare p studio_stripe.payments%rowtype; w studio_stripe.withdrawal_requests%rowtype;
begin
  if p_user is null or p_payment is null or p_first is null or p_last is null or p_email is null
    or char_length(btrim(p_first)) not between 1 and 100 or char_length(btrim(p_last)) not between 1 and 100
    or p_first ~ '[[:cntrl:]]' or p_last ~ '[[:cntrl:]]'
    or char_length(p_email) not between 3 and 254 or p_email ~ '[[:cntrl:]]'
    or p_email not like '%@%' then raise exception 'invalid request' using errcode='22023'; end if;
  select * into p from studio_stripe.payments
    where payment_id=p_payment and user_id=p_user and started_at is not null and currency='eur' and amount=1490 for share;
  if not found then return null; end if;
  -- Do not refuse an older or already refunded claim: exceptions and extensions require human review.
  insert into studio_stripe.withdrawal_requests(payment_id,user_id,first_name,last_name,email)
    values(p.payment_id,p_user,btrim(p_first),btrim(p_last),p_email)
    on conflict(payment_id) do nothing;
  select * into w from studio_stripe.withdrawal_requests where payment_id=p.payment_id and user_id=p_user;
  if not found then return null; end if;
  return jsonb_build_object('id',w.id,'payment_id',w.payment_id,'first_name',w.first_name,'last_name',w.last_name,
    'email',w.email,'submitted_at',w.submitted_at,'paid_at',to_timestamp(p.started_at),
    'amount',p.amount,'ack_state',w.ack_state);
end; $$;

create function public.studio_withdrawal_claim_ack(p_user uuid,p_id uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare token uuid;
begin
  -- A provider timeout or expired claim might already have sent an email. Do not retry blindly.
  update studio_stripe.withdrawal_requests
    set ack_state='review',claim_token=null
    where id=p_id and user_id=p_user and ack_state='sending' and claimed_at<clock_timestamp()-interval '2 minutes';
  update studio_stripe.withdrawal_requests
    set ack_state='sending',ack_attempts=ack_attempts+1,claimed_at=clock_timestamp(),claim_token=gen_random_uuid()
    where id=p_id and user_id=p_user and ack_state='pending' and ack_attempts<3
    returning claim_token into token;
  return token;
end; $$;

create function public.studio_withdrawal_finish_ack(p_user uuid,p_id uuid,p_token uuid,p_outcome text,p_provider text default null)
returns text language plpgsql security invoker set search_path = '' as $$
declare state text;
begin
  if p_outcome not in ('sent','pending','review') or p_outcome is null or p_token is null
    or (p_outcome='sent' and (p_provider is null or char_length(p_provider) not between 1 and 500))
  then raise exception 'invalid outcome' using errcode='22023'; end if;
  update studio_stripe.withdrawal_requests set
    ack_state=case when p_outcome='pending' and ack_attempts>=3 then 'review' else p_outcome end,
    claim_token=null,
    ack_sent_at=case when p_outcome='sent' then clock_timestamp() else null end,
    provider_message_id=case when p_outcome='sent' then p_provider else null end
  where id=p_id and user_id=p_user and ack_state='sending' and claim_token=p_token
  returning ack_state into state;
  return state;
end; $$;

revoke all on function public.studio_withdrawal_orders(uuid) from public,anon,authenticated;
revoke all on function public.studio_withdrawal_request(uuid,text,text,text,text) from public,anon,authenticated;
revoke all on function public.studio_withdrawal_claim_ack(uuid,uuid) from public,anon,authenticated;
revoke all on function public.studio_withdrawal_finish_ack(uuid,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.studio_withdrawal_orders(uuid) to service_role;
grant execute on function public.studio_withdrawal_request(uuid,text,text,text,text) to service_role;
grant execute on function public.studio_withdrawal_claim_ack(uuid,uuid) to service_role;
grant execute on function public.studio_withdrawal_finish_ack(uuid,uuid,uuid,text,text) to service_role;

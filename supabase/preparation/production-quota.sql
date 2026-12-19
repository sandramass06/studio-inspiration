begin;
create table public.studio_quota_requests (user_id uuid not null references auth.users(id) on delete cascade,request_id uuid not null,fingerprint text not null check(fingerprint ~ '^[0-9a-f]{64}$'),state text not null check(state in ('pending','done','failed')),attempt uuid not null default gen_random_uuid(),expires_at timestamptz not null,result jsonb,primary key(user_id,request_id),check((state='done')=(result is not null)));
alter table public.studio_quota_requests enable row level security;
revoke all on public.studio_quota_requests from public,anon,authenticated;
grant select,insert,update,delete on public.studio_quota_requests to service_role;
CREATE OR REPLACE FUNCTION public.studio_quota_finish(p_user uuid, p_request uuid, p_attempt uuid, p_result jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,0));
update public.studio_quota_requests set state=case when p_result is null then 'failed' else 'done' end,result=p_result where user_id=p_user and request_id=p_request and attempt=p_attempt and state='pending' and expires_at>clock_timestamp();
return found;
end $function$
;
revoke all on function public.studio_quota_finish(p_user uuid, p_request uuid, p_attempt uuid, p_result jsonb) from public,anon,authenticated;
grant execute on function public.studio_quota_finish(p_user uuid, p_request uuid, p_attempt uuid, p_result jsonb) to service_role;
CREATE OR REPLACE FUNCTION public.studio_quota_reserve(p_user uuid, p_request uuid, p_fingerprint text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.studio_quota_requests%rowtype; n integer; a uuid;
begin
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,0));
update public.studio_quota_requests set state='failed' where user_id=p_user and state='pending' and expires_at<=clock_timestamp();
select * into r from public.studio_quota_requests where user_id=p_user and request_id=p_request;
select 3-count(*) into n from public.studio_quota_requests where user_id=p_user and state in ('pending','done');
if r.request_id is not null then
if r.fingerprint<>p_fingerprint then return jsonb_build_object('kind','conflict','remaining',n); end if;
if r.state='done' then return jsonb_build_object('kind','replay','result',r.result,'remaining',n); end if;
if r.state='pending' then return jsonb_build_object('kind','pending','remaining',n); end if;
end if;
if n<=0 then return jsonb_build_object('kind','exhausted','remaining',0); end if;
a:=gen_random_uuid();
insert into public.studio_quota_requests(user_id,request_id,fingerprint,state,attempt,expires_at) values(p_user,p_request,p_fingerprint,'pending',a,clock_timestamp()+interval '2 minutes') on conflict(user_id,request_id) do update set state='pending',attempt=a,expires_at=clock_timestamp()+interval '2 minutes';
return jsonb_build_object('kind','reserve','attempt',a,'remaining',n-1);
end $function$
;
revoke all on function public.studio_quota_reserve(p_user uuid, p_request uuid, p_fingerprint text) from public,anon,authenticated;
grant execute on function public.studio_quota_reserve(p_user uuid, p_request uuid, p_fingerprint text) to service_role;
CREATE OR REPLACE FUNCTION public.studio_quota_status(p_user uuid)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select (3-count(*))::integer from public.studio_quota_requests where user_id=p_user and (state='done' or (state='pending' and expires_at>clock_timestamp())) $function$
;
revoke all on function public.studio_quota_status(p_user uuid) from public,anon,authenticated;
grant execute on function public.studio_quota_status(p_user uuid) to service_role;
commit;

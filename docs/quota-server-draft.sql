-- Draft for isolated test database only. Do not deploy to shared production.
begin;
create table public.studio_free_analysis_requests (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 fingerprint text not null check (length(fingerprint)=64),
 status text not null check (status in ('pending','completed','failed')),
 attempt integer not null default 1 check (attempt>0),
 result jsonb,
 updated_at timestamptz not null default now(),
 primary key(user_id,request_id),
 check ((status='completed')=(result is not null))
);
alter table public.studio_free_analysis_requests enable row level security;
revoke all on public.studio_free_analysis_requests from public,anon,authenticated;
grant select,insert,update on public.studio_free_analysis_requests to service_role;
create function public.studio_free_reserve(p_user uuid,p_request uuid,p_fingerprint text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare existing public.studio_free_analysis_requests%rowtype; used integer; next_attempt integer;
begin
 if p_user is null or p_request is null or p_fingerprint is null or p_fingerprint !~ '^[0-9a-f]{64}$' then raise exception 'invalid request'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('studio-free:'||p_user::text,0));
 -- Expire abandoned reservations under the same per-user lock.
 update public.studio_free_analysis_requests set status='failed',updated_at=now()
 where user_id=p_user and status='pending' and updated_at < now()-interval '10 minutes';
 select * into existing from public.studio_free_analysis_requests where user_id=p_user and request_id=p_request;
 select count(*) into used from public.studio_free_analysis_requests where user_id=p_user and status in ('pending','completed');
 if existing.request_id is not null then
  if existing.fingerprint<>p_fingerprint then return jsonb_build_object('kind','conflict'); end if;
  if existing.status='completed' then return jsonb_build_object('kind','replay','result',existing.result,'remaining',greatest(0,3-used)); end if;
  if existing.status='pending' then return jsonb_build_object('kind','pending','remaining',greatest(0,3-used)); end if;
 end if;
 if used>=3 then return jsonb_build_object('kind','exhausted','remaining',0); end if;
 insert into public.studio_free_analysis_requests(user_id,request_id,fingerprint,status) values(p_user,p_request,p_fingerprint,'pending')
 on conflict(user_id,request_id) do update set status='pending',attempt=studio_free_analysis_requests.attempt+1,updated_at=now()
 returning attempt into next_attempt;
 return jsonb_build_object('kind','reserve','attempt',next_attempt,'remaining',2-used);
end $$;
create function public.studio_free_finish(p_user uuid,p_request uuid,p_attempt integer,p_result jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('studio-free:'||p_user::text,0));
 update public.studio_free_analysis_requests set status=case when p_result is null then 'failed' else 'completed' end,result=p_result,updated_at=now()
 where user_id=p_user and request_id=p_request and attempt=p_attempt and status='pending';
 return found;
end $$;
revoke all on function public.studio_free_reserve(uuid,uuid,text),public.studio_free_finish(uuid,uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.studio_free_reserve(uuid,uuid,text),public.studio_free_finish(uuid,uuid,integer,jsonb) to service_role;
commit;
-- Integration prerequisites: authenticate confirmed account, verify premium server-side,
-- canonical payload SHA256, validate result before finish, return only after successful finish.
-- Pending reservations expire after ten minutes on the next reserve call.
-- A stale worker cannot finish a newer attempt; never return a result unless finish succeeds.
-- Validate timeout and concurrent requests in an isolated database before deployment.

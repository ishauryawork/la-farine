-- Prevent non-admin users from setting is_admin = true
-- Only existing admins can promote other users

create or replace function public.check_admin_escalation()
returns trigger as $$
begin
  if NEW.is_admin = true then
    if current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'is_admin' <> 'true' then
      raise exception 'Only existing admins can grant admin privileges';
    end if;
  end if;
  return NEW;
end;
$$ language plpgsql security definer;

drop trigger if exists prevent_admin_escalation on public.profiles;

create trigger prevent_admin_escalation
  before update of is_admin on public.profiles
  for each row
  when (NEW.is_admin = true and OLD.is_admin = false)
  execute function public.check_admin_escalation();

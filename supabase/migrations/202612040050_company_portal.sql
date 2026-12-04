-- 0050: company portal. Members of a company can see their team; the owner manages invitations, members and the company name.
-- Everything goes through security-definer functions that check membership, so the tables' RLS stays strict (members still
-- read only their own membership row directly). Reversible: drop the five functions below.

create function public.company_team(target_organization uuid)
returns table (user_id uuid, role text, joined_at timestamptz, display_name text, email text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.organization_members me where me.organization_id = target_organization and me.user_id = auth.uid()) then
    return;
  end if;
  return query
    select m.user_id, m.role, m.joined_at, p.display_name, u.email::text
    from public.organization_members m
    join auth.users u on u.id = m.user_id
    left join public.profiles p on p.user_id = m.user_id
    where m.organization_id = target_organization
    order by (m.role = 'owner') desc, m.joined_at;
end;
$$;

create function public.company_invitations(target_organization uuid)
returns table (email text, expires_at timestamptz, accepted_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select i.email, i.expires_at, i.accepted_at
  from public.organization_invitations i
  where i.organization_id = target_organization and i.accepted_at is null and i.expires_at > now()
    and exists (select 1 from public.organization_members me where me.organization_id = target_organization and me.user_id = (select auth.uid()) and me.role = 'owner')
  order by i.expires_at desc
  limit 50;
$$;

create function public.cancel_company_invitation(target_organization uuid, recipient text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.organization_members where organization_id = target_organization and user_id = auth.uid() and role = 'owner') then
    return false;
  end if;
  update public.organization_invitations set expires_at = now()
    where organization_id = target_organization and email = lower(btrim(recipient)) and accepted_at is null and expires_at > now();
  return found;
end;
$$;

create function public.remove_company_member(target_organization uuid, member uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  -- Only the owner removes people, and never the owner's own row (a company always keeps its owner).
  if member = auth.uid() or not exists (select 1 from public.organization_members where organization_id = target_organization and user_id = auth.uid() and role = 'owner') then
    return false;
  end if;
  delete from public.organization_members where organization_id = target_organization and user_id = member and role = 'member';
  if found then
    perform public.audit('company.member_removed', 'organization', target_organization::text, jsonb_build_object('member', member));
  end if;
  return found;
end;
$$;

create function public.update_company(target_organization uuid, company_name text, company_region text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.organization_members where organization_id = target_organization and user_id = auth.uid() and role = 'owner') then
    return false;
  end if;
  update public.organizations set name = btrim(company_name), region = nullif(btrim(company_region), '') where id = target_organization;
  return found;
end;
$$;

revoke all on function public.company_team(uuid), public.company_invitations(uuid), public.cancel_company_invitation(uuid, text),
  public.remove_company_member(uuid, uuid), public.update_company(uuid, text, text) from public, anon, authenticated;
grant execute on function public.company_team(uuid), public.company_invitations(uuid), public.cancel_company_invitation(uuid, text),
  public.remove_company_member(uuid, uuid), public.update_company(uuid, text, text) to authenticated;

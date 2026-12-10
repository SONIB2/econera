-- Accounts overview for staff: every sign-up (buyers, suppliers/companies) with its confirmation state.
-- Reads auth.users through a security-definer function; only seller officers, support and super admins (with MFA).

create function public.admin_accounts(search text default null, max_rows integer default 300)
returns table (
  id uuid, email text, created_at timestamptz, confirmed_at timestamptz, last_sign_in_at timestamptz,
  account text, company_name text, nipt text, region text, plan text, organization text, verification text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.has_staff_role(array['seller_officer','support']) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return query
    select u.id, u.email::text, u.created_at, u.email_confirmed_at, u.last_sign_in_at,
      case when u.raw_user_meta_data ->> 'account' = 'kompani' then 'company'
           when u.raw_user_meta_data ->> 'role' = 'furnitor' then 'supplier'
           else 'buyer' end,
      u.raw_user_meta_data ->> 'company_name', u.raw_user_meta_data ->> 'company_nipt', u.raw_user_meta_data ->> 'company_region',
      u.raw_user_meta_data ->> 'plan',
      (select o.name from public.organization_members m join public.organizations o on o.id = m.organization_id where m.user_id = u.id order by m.joined_at limit 1),
      (select v.status from public.seller_verifications v where v.user_id = u.id)
    from auth.users u
    where search is null or search = '' or u.email ilike '%' || search || '%'
      or coalesce(u.raw_user_meta_data ->> 'company_name', '') ilike '%' || search || '%'
      or coalesce(u.raw_user_meta_data ->> 'company_nipt', '') ilike '%' || search || '%'
    order by u.created_at desc
    limit least(greatest(coalesce(max_rows, 300), 1), 1000);
end
$$;
revoke all on function public.admin_accounts(text, integer) from public, anon;
grant execute on function public.admin_accounts(text, integer) to authenticated;

import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const staff = "0a1b2c3d-4e5f-4a6b-8c7d-000000000011";
const company = "0a1b2c3d-4e5f-4a6b-8c7d-000000000012";
const buyer = "0a1b2c3d-4e5f-4a6b-8c7d-000000000013";

test("admin accounts: staff with MFA see every sign-up with company details; others are refused", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, created_at timestamptz default now(), last_sign_in_at timestamptz, raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
      grant usage on schema auth to anon, authenticated; grant usage on schema public to anon, authenticated;
      insert into auth.users(id, email, email_confirmed_at, raw_user_meta_data) values
        ('${staff}', 'staff@econera.al', now(), '{}'),
        ('${company}', 'info@depo.al', now(), '{"account":"kompani","role":"furnitor","company_name":"Depo Prove shpk","company_nipt":"L12345678A","plan":"falas"}'),
        ('${buyer}', 'bleres@mail.al', null, '{"role":"bleres"}');
    `);
    const dir = new URL("../supabase/migrations/", import.meta.url);
    for (const f of (await readdir(dir)).filter((x) => x.endsWith(".sql")).sort()) await db.exec(await readFile(new URL(f, dir), "utf8"));
    await db.exec(`insert into public.staff_roles(user_id, role) values ('${staff}', 'support')`);
    const as = async (id: string, aal: string) => {
      await db.exec("reset role; set role authenticated");
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id, aal })]);
    };

    await as(staff, "aal2");
    const rows = (await db.query<{ email: string; account: string; nipt: string | null; confirmed_at: Date | null }>("select email, account, nipt, confirmed_at from public.admin_accounts()")).rows;
    assert.equal(rows.length, 3);
    const c = rows.find((r) => r.email === "info@depo.al")!;
    assert.equal(c.account, "company");
    assert.equal(c.nipt, "L12345678A");
    assert.equal(rows.find((r) => r.email === "bleres@mail.al")!.confirmed_at, null);
    assert.equal((await db.query("select * from public.admin_accounts('L12345678A')")).rows.length, 1, "search by NIPT");

    await as(staff, "aal1");
    await assert.rejects(db.query("select * from public.admin_accounts()"), /not allowed/, "MFA is required");
    await as(company, "aal2");
    await assert.rejects(db.query("select * from public.admin_accounts()"), /not allowed/);
  } finally {
    await db.close();
  }
});

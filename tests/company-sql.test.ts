import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const owner = "0a1b2c3d-4e5f-4a6b-8c7d-000000000001";
const member = "0a1b2c3d-4e5f-4a6b-8c7d-000000000002";
const outsider = "0a1b2c3d-4e5f-4a6b-8c7d-000000000003";

async function database() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    grant usage on schema auth to anon, authenticated; grant usage on schema public to anon, authenticated;
    insert into auth.users values ('${owner}', 'owner@depo.al', now()), ('${member}', 'member@depo.al', now()), ('${outsider}', 'x@other.al', now());
  `);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const f of (await readdir(dir)).filter((x) => x.endsWith(".sql")).sort()) await db.exec(await readFile(new URL(f, dir), "utf8"));
  const as = async (id: string) => {
    await db.exec("reset role; set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id, aal: "aal1" })]);
  };
  return { db, as };
}

test("company team: members see their team, only the owner manages it, outsiders see nothing", async () => {
  const { db, as } = await database();
  try {
    await as(owner);
    const org = (await db.query<{ id: string }>("select public.create_organization('Depo Prove shpk', 'Tiranë') as id")).rows[0].id;
    const code = (await db.query<{ c: string }>("select public.issue_organization_invitation($1, 'member@depo.al') as c", [org])).rows[0].c;
    assert.equal((await db.query("select * from public.company_invitations($1)", [org])).rows.length, 1);

    await as(member);
    assert.equal((await db.query<{ id: string }>("select public.accept_organization_invitation($1) as id", [code])).rows[0].id, org);
    const team = (await db.query<{ role: string; email: string }>("select role, email from public.company_team($1)", [org])).rows;
    assert.deepEqual(team.map((r) => r.role), ["owner", "member"]);
    assert.equal((await db.query("select * from public.company_invitations($1)", [org])).rows.length, 0, "only the owner sees invitations");
    assert.equal((await db.query<{ ok: boolean }>("select public.remove_company_member($1, $2) as ok", [org, owner])).rows[0].ok, false);
    assert.equal((await db.query<{ ok: boolean }>("select public.update_company($1, 'Emër tjetër', null) as ok", [org])).rows[0].ok, false);

    await as(outsider);
    assert.equal((await db.query("select * from public.company_team($1)", [org])).rows.length, 0, "outsiders cannot list a team");
    assert.equal((await db.query<{ ok: boolean }>("select public.remove_company_member($1, $2) as ok", [org, member])).rows[0].ok, false);

    await as(owner);
    assert.equal((await db.query<{ ok: boolean }>("select public.update_company($1, 'Depo Prove sh.p.k.', 'Durrës') as ok", [org])).rows[0].ok, true);
    assert.equal((await db.query<{ ok: boolean }>("select public.remove_company_member($1, $2) as ok", [org, owner])).rows[0].ok, false, "the owner cannot remove themselves");
    assert.equal((await db.query<{ ok: boolean }>("select public.remove_company_member($1, $2) as ok", [org, member])).rows[0].ok, true);
    assert.equal((await db.query("select * from public.company_team($1)", [org])).rows.length, 1);
    await db.exec("reset role");
    const name = (await db.query<{ name: string; region: string }>("select name, region from public.organizations where id = $1", [org])).rows[0];
    assert.deepEqual(name, { name: "Depo Prove sh.p.k.", region: "Durrës" });
    assert.ok((await db.query("select 1 from public.audit_log where action = 'company.member_removed'")).rows.length === 1);
  } finally {
    await db.close();
  }
});

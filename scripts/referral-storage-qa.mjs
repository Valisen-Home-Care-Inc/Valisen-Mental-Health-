// Use a disposable, in-memory PostgreSQL engine. No database URL is accepted.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const { PGlite } = await import(pathToFileURL(process.argv[2] || "artifacts/pooled-calendar-test/node_modules/@electric-sql/pglite/dist/index.js"));
const db = new PGlite();
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  const oldSchema = await readFile("supabase/migrations/20260918000000_provider_referrals.sql", "utf8");
  const schema = await readFile("supabase/migrations/20261203000100_secure_provider_coordination.sql", "utf8");
  await db.exec(oldSchema);
  // Preserve records made under a previous, different consent.
  await db.exec("insert into public.provider_referrals (id,details,consent_version) values (gen_random_uuid(), '{}', '2026-09-18')");
  await db.exec(schema);
  await db.exec(schema);
  const id = randomUUID();
  const fixture = { consent: true, patientName: "Synthetic Patient", patientPhone: "6135550100" };
  const save = async (fields, version = "2026-12-03-secure-v1") => (await db.query(
    "select public.save_provider_coordination($1,$2,$3,$4) as receipt", [id, JSON.stringify(fields), version, "Synthetic consent"]
  )).rows[0].receipt;
  await db.exec("set role service_role");
  assert.equal(await save(fixture), "created");
  assert.equal(await save(fixture), "existing");
  await assert.rejects(save({ ...fixture, patientName: "Different Patient" }), /does not match/);
  await assert.rejects(save({ consent: false }), /authorization/);
  await assert.rejects(save(fixture, "invalid"), /authorization/);
  await db.exec("reset role");
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(db.query("select details from public.provider_referrals"), /permission denied/);
    await assert.rejects(save(fixture), /permission denied/);
    await db.exec("reset role");
  }
  await db.exec("create role synthetic_staff login; grant valisen_referral_coordinator to synthetic_staff; set session authorization synthetic_staff");
  assert.equal((await db.query("select count(*)::int as n from public.provider_referrals")).rows[0].n, 2);
  await db.query("update public.provider_referrals set status = 'contacted' where id=$1", [id]);
  await assert.rejects(db.query("update public.provider_referrals set details='{}' where id=$1", [id]), /permission denied/);
  await assert.rejects(db.query("delete from public.provider_referrals"), /permission denied/);
  await db.exec("set session authorization postgres; reset role");
  const audit = (await db.query("select previous_status,new_status,changed_by from public.provider_referral_status_log where referral_id=$1", [id])).rows;
  assert.deepEqual(audit, [{ previous_status: "new", new_status: "contacted", changed_by: "synthetic_staff" }]);
  console.log("Passed provider referral storage, replay, historical preservation, access control and staff audit checks.");
} catch (error) { console.error(error.message); process.exitCode = 1; } finally { await db.close(); }

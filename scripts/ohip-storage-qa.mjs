import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const { PGlite } = await import(pathToFileURL(process.argv[2]));
const db = new PGlite();
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  await db.exec(await readFile(new URL("../supabase/migrations/20261204000000_ohip_waitlist.sql", import.meta.url), "utf8"));
  const details = { name: "Synthetic Waitlist", method: "email", contact: "qa@example.invalid", location: "Ontario", healthCard: "Yes", provider: "No" };
  const submit = async (entry = details) => (await db.query(
    "select public.submit_ohip_waitlist($1,$2,$3) as result", [JSON.stringify(entry), "2026-12-04", "a".repeat(64)]
  )).rows[0].result;
  await db.exec("set role service_role");
  const results = await Promise.all([submit(), submit({ ...details, name: details.name.toUpperCase() })]);
  assert.deepEqual(results, ["received","received"]);
  await assert.rejects(db.query("select * from clinic_intake.ohip_waitlist"), /permission denied/);
  for (let attempt = 0; attempt < 10; attempt++) assert.equal(await submit(),"received");
  assert.equal(await submit(), "limited");
  for (const role of ["anon","authenticated"]) {
    await db.exec("reset role; set role " + role);
    await assert.rejects(submit(), /permission denied/);
  }
  await db.exec("reset role; create role synthetic_waitlist_staff login; grant valisen_waitlist_coordinator to synthetic_waitlist_staff; set session authorization synthetic_waitlist_staff;");
  const [entry] = (await db.query("select * from clinic_intake.ohip_waitlist")).rows;
  assert.equal(entry.status, "pending");
  assert.equal(entry.consent_version, "2026-12-04");
  assert.ok(entry.consent_at instanceof Date);
  assert.equal((await db.query("select * from clinic_intake.ohip_notifications")).rows.length, 1);
  await db.query("update clinic_intake.ohip_waitlist set status='contacted' where id=$1", [entry.id]);
  await db.query("delete from clinic_intake.ohip_waitlist where id=$1", [entry.id]);
  assert.equal((await db.query("select * from clinic_intake.ohip_waitlist")).rows.length, 0);
  await db.exec("set session authorization postgres");
  const audit = (await db.query("select action, staff from clinic_intake.ohip_audit order by occurred_at")).rows;
  assert.deepEqual(audit, ["contacted","removed"].map(action => ({ action, staff: "synthetic_waitlist_staff" })));
  console.log("Passed OHIP durable duplicate, throttling, consent, access, notification and withdrawal checks.");
} finally {
  await db.close();
}

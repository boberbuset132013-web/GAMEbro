import test from "node:test";
import assert from "node:assert/strict";
import { findBusyPlayer } from "../src/duels.js";

function makeDb({ active = null, pending = null } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        bind(...args) {
          calls.push({ sql, args });
          return {
            async first() {
              if (sql.includes("duel_sessions")) return active;
              if (sql.includes("duel_invites")) return pending;
              throw new Error("Unexpected SQL: " + sql);
            },
          };
        },
      };
    },
  };
}

test("accepting an invitation ignores that same pending invitation", async () => {
  const db = makeDb({ pending: null });
  const busy = await findBusyPlayer(db, "200", "invite-current");

  assert.equal(busy, false);
  const inviteQuery = db.calls.find((call) => call.sql.includes("duel_invites"));
  assert.match(inviteQuery.sql, /invite_id != \?/);
  assert.deepEqual(inviteQuery.args.slice(1), ["200", "200", "invite-current"]);
});

test("another pending invitation still makes the player busy", async () => {
  const db = makeDb({ pending: { found: 1 } });
  const busy = await findBusyPlayer(db, "200", "invite-current");

  assert.equal(busy, true);
});

test("an active duel still makes the player busy", async () => {
  const db = makeDb({ active: { found: 1 }, pending: null });
  const busy = await findBusyPlayer(db, "200", "invite-current");

  assert.equal(busy, true);
  assert.equal(db.calls.some((call) => call.sql.includes("duel_invites")), false);
});

test("ordinary busy checks still include all pending invitations", async () => {
  const db = makeDb({ pending: { found: 1 } });
  const busy = await findBusyPlayer(db, "200");

  assert.equal(busy, true);
  const inviteQuery = db.calls.find((call) => call.sql.includes("duel_invites"));
  assert.doesNotMatch(inviteQuery.sql, /invite_id != \?/);
  assert.deepEqual(inviteQuery.args, [inviteQuery.args[0], "200", "200"]);
});

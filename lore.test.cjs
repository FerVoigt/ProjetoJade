const assert = require("node:assert/strict"),
  L = require("./lore.js"),
  C = require("./campaign.js"),
  Storage = require("./storage.js");
const ids = L.pages.map((p) => p.id);
assert.equal(new Set(ids).size, ids.length, "page ids are unique");
// The prologue and the final boss unlock their own pages; the rest come from topics and echoes.
const sources = new Set(["prologo", "esquecimento", ...L.echoes.map((e) => e.page)]);
for (const [npc, list] of Object.entries(L.topics))
  for (const t of list) {
    if (t.page) {
      assert(ids.includes(t.page), npc + " points to a missing page " + t.page);
      sources.add(t.page);
    }
    if (t.after) assert(C.quests[t.after] || ["yun", "lin", "mei", "heart"].includes(t.after), "unknown quest " + t.after);
    // Nothing tiring: every answer fits in a short breath.
    assert(t.text.length <= 260, npc + " answer is too long: " + t.ask);
    assert(t.ask.length <= 40, npc + " question is too long: " + t.ask);
  }
for (const id of ids) assert(sources.has(id), "page " + id + " can be found somewhere");
for (const p of L.pages) assert(p.text.length <= 320 && p.hint, "page " + p.id + " is short and has a hint");
for (const g of Object.values(L.greetings).flat()) assert(g.text.length <= 160, "greeting too long: " + g.text);
// Greetings and topics follow quest progress.
assert.equal(L.topicsFor("yun", {}).length, 1);
assert.equal(L.topicsFor("yun", { crown: "done" }).length, 1);
assert.equal(L.topicsFor("yun", { crown: "done", dawn: "done" }).length, 2);
assert.equal(L.greetingFor("yun", {}), null);
assert(L.greetingFor("yun", { yun: "done", heart: "done", crown: "done" }).includes("sombra"));
assert(L.greetingFor("yun", { yun: "done", heart: "done", crown: "done", dawn: "done" }).includes("vento"));
assert(L.greetingFor("mi", {}).length > 0);
assert.equal(L.unreadFor("shan", {}, ["era-chao"]), 2);
// The Dawn echo only sings after the other four.
const dawn = L.echoes.find((e) => e.needs);
assert(!L.echoReady(dawn, [0, 1, 2]));
assert(L.echoReady(dawn, [0, 1, 2, 3]));
assert(L.echoReady(L.echoes[0], []));
// Saves are cleaned and survive the storage round trip.
assert.deepEqual(L.clean({ pages: ["eclipse", "eclipse", "<bad>", 3], echoes: [0, 0, 4, 9, -1, 1.5], prologue: "yes" }), {
  pages: ["eclipse"],
  echoes: [0, 4],
  prologue: false,
});
assert.deepEqual(C.clean(null).lore, { pages: [], echoes: [], prologue: false });
const slot = Storage.cleanSlot({
  name: "Cronista",
  classId: "mage",
  state: { level: 4, quests: { song: "active" }, journey: { lore: { pages: ["ecos"], echoes: [1], prologue: true } } },
});
assert.equal(slot.state.quests.song, "active");
assert.deepEqual(slot.state.journey.lore, { pages: ["ecos"], echoes: [1], prologue: true });
assert.equal(C.quests.song.npc, "qing");
assert.equal(C.quests.song.goal, L.echoes.length);
console.log("PASS lore: " + ids.length + " chronicle pages all reachable, short answers, progress-aware greetings, dawn echo gating and saved lore.");

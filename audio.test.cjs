const assert = require("node:assert/strict"),
  A = require("./audio.js");
// Every place the game asks for has a theme, and every theme is playable.
for (const zone of ["title", "sanctuary", "city", "forest", "ruins", "desert", "frost", "eclipse", "boss"]) {
  const th = A.THEMES[zone];
  assert(th, "theme for " + zone);
  assert(th.bpm >= 40 && th.bpm <= 140, zone + " tempo");
  assert(th.scale.length >= 5 && th.scale[0] === 0, zone + " scale");
  assert(["pluck", "flute", "bell", "reed"].includes(th.lead), zone + " lead");
  assert(["warm", "glass", "dark"].includes(th.pad), zone + " pad");
  assert(!th.perc || (th.pattern && th.pattern.length === 8), zone + " percussion pattern");
  assert(th.chords.every((c) => Number.isInteger(c) && c >= 0 && c < 10), zone + " chords");
}
// Without Web Audio (Node, old browsers) the game keeps running silently.
assert.doesNotThrow(() => {
  A.play("hit");
  A.update({ zone: "city", combat: true });
  A.set("music", 2);
  A.set("sfx", -1);
});
assert.equal(A.settings.music, 1);
assert.equal(A.settings.sfx, 0);
assert.equal(A.running, false);
assert.equal(A.inspect().running, false);
console.log("PASS audio: 9 themes (8 regions and the final boss) are complete and playable, volumes are clamped and the game stays silent without Web Audio.");

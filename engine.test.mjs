import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("diversity", () => {
  const x = structuredClone(example);
  assert.equal(analyze(x).queue[1].id, "C");
});
test("severity only", () => {
  const x = structuredClone(example);
  x.plan[0].bonus = 0;
  assert.equal(analyze(x).queue[1].id, "B");
});
test("no regression", () => {
  const x = structuredClone(example);
  for (let p of x.pairs) p.after = 11;
  assert.deepEqual(analyze(x).queue, []);
});

test("A tied final slot records the omitted alternative in input order", () => {
  const x = structuredClone(example);
  x.pairs[2].after = 4;
  const row = analyze(x).queue.at(-1);
  assert.equal(row.id, "B");
  assert.equal(row.tiedAlternatives, 1);
  assert.equal(row.firstTiedAlternative, "C");
});

test("diversity samples a new tag at a measurable cost", () => {
  const y = analyze(example);
  assert.deepEqual(
    y.comparison.map((r) => [r.reviewedLoss, r.coveredTags]),
    [
      [13, 2],
      [15, 1],
    ],
  );
  assert.deepEqual(
    y.tradeoffs.map((r) => r.id),
    ["B", "C"],
  );
});
test("no reward for diversity means identical stable tie behavior", () => {
  const x = structuredClone(example);
  x.pairs[1].before = 10;
  x.plan[0].bonus = 0;
  x.plan[0].slots = 1;
  assert.deepEqual(analyze(x).tradeoffs, []);
});
test("overlapping tag remainders do not inflate total unseen loss", () => {
  const x = structuredClone(example);
  x.plan[0].slots = 0;
  x.pairs[0].tags = "math,style,math";
  const y = analyze(x);
  assert.equal(y.comparison[0].unseenLoss, 20);
  assert.equal(y.tagRemainders[1].remainingLoss, 13);
  x.pairs = [];
  assert.equal(analyze(x).comparison[0].largestUnseen, "");
});

test("decimal declines tie in input order and name the next omitted item per topic", () => {
  const x = {
    pairs: [
      { id: "first", before: 0.3, after: 0.1, tags: "math", reference: "A" },
      { id: "second", before: 0.2, after: 0, tags: "math", reference: "B" },
    ],
    plan: [{ slots: 1, bonus: 0 }],
  };
  const r = analyze(x);
  assert.deepEqual(
    r.queue.map((v) => [v.id, v.firstTiedAlternative, v.loss]),
    [["first", "second", 0.2]],
  );
  assert.equal(r.tagRemainders[0].nextId, "second");
  assert.deepEqual(r.tradeoffs, []);
  x.plan[0] = { slots: 0, bonus: 0.1 };
  const y = analyze(x);
  assert.equal(y.tagRemainders[0].nextId, "first");
  assert.equal(y.comparison[0].unseenLoss, 0.4);
  x.pairs[1].before = 0.1;
  x.pairs[1].tags = "math,other";
  x.plan[0].slots = 1;
  assert.equal(analyze(x).queue[0].score, 0.3);
  assert.equal(analyze(x).queue[0].tiedAlternatives, 1);
});

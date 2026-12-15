function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function words(s) {
  return [
    ...new Set(
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ];
}
function nat(x, min = 0, max = 1e7) {
  check(
    Number.isSafeInteger(x) && x >= min && x <= max,
    "Expected integer between " + min + " and " + max + ", got " + x,
  );
  return x;
}
function single(a) {
  check(a.length === 1, "Supply exactly one settings row");
  return a[0];
}
function sum(a, f) {
  return a.reduce((s, x) => s + f(x), 0);
}
function label(a) {
  return a.join(", ");
}
// Work in integer units of the finest input decimal. Only round when returning table values.
function decimalScale(values) {
  function parts(value) {
    const [digits, power = "0"] = String(value).split("e");
    const fraction = digits.split(".")[1] || "";
    return [digits.replace(".", ""), Number(power) - fraction.length];
  }
  let scale = 0;
  for (const v of values) scale = Math.max(scale, -parts(v)[1]);
  return {
    units(value) {
      const [digits, power] = parts(value);
      return BigInt(digits) * 10n ** BigInt(power + scale);
    },
    number(value) {
      const result = Number(String(value) + "e-" + scale);
      check(Number.isFinite(result), "Result too large. Rescale the input units.");
      return result;
    },
  };
}

export const example = {
  pairs: [
    { id: "A", before: 10, after: 2, tags: "math", reference: "line 1" },
    { id: "B", before: 9, after: 2, tags: "math", reference: "line 2" },
    { id: "C", before: 8, after: 3, tags: "style", reference: "line 3" },
  ],
  plan: [{ slots: 2, bonus: 3 }],
};
export function analyze({ pairs, plan }) {
  let { slots, bonus } = single(plan);
  unique(pairs, "id");
  nat(slots);
  check(bonus >= 0, "Negative bonus");
  const { units, number } = decimalScale([bonus, ...pairs.flatMap((r) => [r.before, r.after])]);
  const reward = units(bonus);
  let counts = new Map(),
    seen = new Set(),
    queue = [];
  let pool = pairs
    .map((r) => {
      let loss = units(r.before) - units(r.after),
        tags = words(r.tags);
      for (let k of tags) counts.set(k, (counts.get(k) || 0) + (loss > 0 ? 1 : 0));
      return { ...r, tags, loss };
    })
    .filter((r) => r.loss > 0);
  check(Math.min(pool.length, slots) * sum(pool, (r) => r.tags.length + 1) <= 1e7, "Reduce queue or sample");
  const regressions = pool.slice();
  while (queue.length < slots && pool.length) {
    let score = -Infinity,
      winner,
      added,
      tied = [];
    for (let r of pool) {
      let fresh = r.tags.filter((k) => !seen.has(k)),
        gain = r.loss + BigInt(fresh.length) * reward;
      if (gain > score) {
        winner = r;
        score = gain;
        added = fresh;
        tied = [];
      } else if (gain === score) tied.push(r.id);
    }
    added.forEach((k) => seen.add(k));
    let { id, reference, loss } = winner;
    queue.push({
      id,
      reference,
      loss: number(loss),
      score: number(score),
      added: label(added),
      tiedAlternatives: tied.length,
      firstTiedAlternative: tied[0] ?? "",
    });
    pool.splice(pool.indexOf(winner), 1);
  }
  const chosen = new Set(queue.map((r) => r.id));
  const baseline = new Set(
    regressions
      .slice()
      .sort((a, b) => (a.loss > b.loss ? -1 : a.loss < b.loss ? 1 : 0))
      .slice(0, slots)
      .map((r) => r.id),
  );
  const byTag = new Map(
    [...counts].map(([tag]) => [
      tag,
      { tag, reviewed: 0, unseen: 0, remainingLoss: 0n, largest: 0n, nextId: "" },
    ]),
  );
  const tradeoffs = [];
  for (const { id, reference, tags, loss } of regressions) {
    const selected = chosen.has(id),
      simple = baseline.has(id);
    if (selected !== simple)
      tradeoffs.push({
        id,
        reference,
        loss: number(loss),
        selectedBy: selected ? "diversity" : "severity",
        tags: label(tags),
      });
    for (const tag of tags) {
      const r = byTag.get(tag);
      if (selected) r.reviewed++;
      else {
        r.unseen++;
        r.remainingLoss += loss;
        if (loss > r.largest) {
          r.largest = loss;
          r.nextId = id;
        }
      }
    }
  }
  const comparison = [
    ["diversity", chosen],
    ["severity", baseline],
  ].map(([method, set]) => {
    let reviewed = 0n,
      unseen = 0n,
      largest = 0n;
    const tags = new Set();
    for (const r of regressions)
      if (set.has(r.id)) {
        reviewed += r.loss;
        r.tags.forEach((t) => tags.add(t));
      } else {
        unseen += r.loss;
        if (r.loss > largest) largest = r.loss;
      }
    return {
      method,
      selected: set.size,
      reviewedLoss: number(reviewed),
      coveredTags: tags.size,
      unseenLoss: number(unseen),
      largestUnseen: regressions.length > set.size ? number(largest) : "",
    };
  });
  return {
    queue,
    coverage: [...counts].map(([tag, losses]) => ({
      tag,
      losses,
      status: seen.has(tag) ? "selected" : losses ? "uncovered" : "no regression",
    })),
    comparison,
    tradeoffs,
    tagRemainders: [...byTag.values()].map((r) => ({
      ...r,
      remainingLoss: number(r.remainingLoss),
      largest: number(r.largest),
    })),
    summary: [{ selected: queue.length, covered: seen.size, remaining: pool.length }],
  };
}

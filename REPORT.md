# Slice Lantern

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Prioritize paired outputs for human review under a fixed slot budget after an evaluation changes.**

## Who would open it

An evaluation owner has 200 paired responses but only ten reading slots. Sorting by score drop alone can fill every slot with the same failure pattern.

## Measure the price of wider coverage

A diversity bonus can displace a large regression with a smaller decline in an uncovered topic. A reviewer selecting two or three examples should see exactly which loss is deferred and which slice earns representation before accepting that trade.

Added severity-only benchmarking, individual selection differences and unresolved loss by topic.

Select `comparison` in **Results**. Compare severity-only selection with the diversity-aware queue for the same number of slots. Use tradeoffs to find the displaced reviews and tagRemainders for the largest overlooked losses inside each topic.

**Worked example** — The sample’s diversity queue covers two tags and 13 points of decline. Severity alone covers one tag and 15 points.

## Research and comparison

* [TensorFlow Model Analysis · Getting started](https://www.tensorflow.org/tfx/model_analysis/get_started) — Metrics can be compared over different slices. Aggregate comparisons alone provide limited visibility into specific groups that changed.

* [Microsoft · Error analysis](https://learn.microsoft.com/en-us/azure/machine-learning/concept-error-analysis?view=azureml-api-2) — Subgroups can have substantially different performance. A coverage view is useful alongside the overall magnitude of a regression.

The existing greedy queue rewards fresh tags as well as loss. An analyst cannot tell how the selected sample differs from taking only the biggest declines without running a second case, and covered tags can still conceal substantial remaining loss.

## Design and verification for version 0.2

Add a same-budget severity-only benchmark and an item-level difference list. Show total loss examined, unique tags, omitted loss and the largest unreviewed decline. Break down residual loss inside each tag to direct the next review.

Reuse the positive-loss records, keep a stable copy sorted by decline and take at most the available slots. Compare membership with the diversity-aware queue by ID. Count a record once in each global total and once in each of its distinct tags. State the overlap rule so tag totals are never implicitly summed as disjoint results.

**Check this case** — In the sample the bonus chooses A and C for total loss 13 across two tags. Severity alone picks A and B for 15 across one. With bonus zero both lists should agree. At zero slots preserve all unreviewed losses and avoid a fictitious maximum for an empty dataset.

The comparison is a choice of triage rules. It cannot infer population-level accuracy, guarantee full coverage or establish the quality of the human judgment that follows.

**Implementation limits** — An item can belong to several tags. Use comparison for a total without double counting.

## Follow-up review

Added the highest-loss unreviewed item ID for each tag and preserved decimal ties across both ranking methods.

Open nextId in tagRemainders to find the next example for a topic. Tied remaining losses use input order. A blank entry means the topic has no unreviewed decline.

**Regression case** — Declines of 0.3 to 0.1 and 0.2 to 0 tie at 0.2. The first pair wins a single slot and the second becomes the next item for its topic.

One item can be the next review for several topics. Deduplicate IDs before allocating more slots.

## Alternate example · Style improves by one point

Raise C’s later score from 3 to 4. After A, C’s loss of 4 plus a bonus of 3 ties B’s 7, so input order selects B and leaves style uncovered.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `queue` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Inspect a tied alternative at the final slot. Input order breaks equal scores and may leave an entire behavior uncovered.

## Why build a separate tool

Balance the size of a regression against the range of behaviors represented and show which categories still lack evidence.

Try that task with [openai/evals](https://github.com/openai/evals) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`model comparison stars:>=1000`](https://github.com/search?type=repositories&q=model+comparison+stars%3A%3E%3D1000) returned 2 of up to 12 leads. [`eval review stars:1..999`](https://github.com/search?type=repositories&q=eval+review+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`pairs`** — id identifies a pair, before and after are comparable numeric scores, tags lists comma-separated behavior labels and reference names the example.

* **`plan`** — One row gives whole review slots and nonnegative novelty bonus per uncovered tag.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Compute positive score losses. Repeatedly score remaining regressions by loss plus new tag bonus. Select the highest gain with stable ties and update coverage. Stop at capacity or exhaustion. Keep tags without any regression separate.

## What to do with the result

Use the selected example references for human review and the tag ledger to identify blind spots. Repeat at zero bonus to see the cost of diversity.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`pairs`** — `id` (string), `before` (number), `after` (number), `tags` (string), `reference` (string)

* **`plan`** — `slots` (number), `bonus` (number)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`queue`** · 2 → 2 rows. `id`, `reference`, `loss`, `score`, `added`, `tiedAlternatives`, `firstTiedAlternative`.

* **`coverage`** · 2 → 2 rows. `tag`, `losses`, `status`.

* **`comparison`** · 2 → 2 rows. `method`, `selected`, `reviewedLoss`, `coveredTags`, `unseenLoss`, `largestUnseen`.

* **`tradeoffs`** · 2 → 0 rows. `id`, `reference`, `loss`, `selectedBy`, `tags`.

* **`tagRemainders`** · 2 → 2 rows. `tag`, `reviewed`, `unseen`, `remainingLoss`, `largest`, `nextId`.

* **`summary`** · 1 → 1 rows. `selected`, `covered`, `remaining`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Scores are supplied and may be biased. This is a targeted sample. It cannot estimate a population failure rate.

## Acceptance cases

A larger bonus can favor a new behavior. Improvements alone yield an empty review queue. Duplicate tags count once per example.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Diversity
* Severity only
* No regression
* A tied final slot records the omitted alternative in input order
* Diversity samples a new tag at a measurable cost
* No reward for diversity means identical stable tie behavior
* Overlapping tag remainders do not inflate total unseen loss
* Decimal declines tie in input order and name the next omitted item per topic

## Pilot before broader release

Compare distinct human-confirmed failure modes found in equal-sized queues with and without coverage weighting.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.

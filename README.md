# Slice Lantern

Prioritize paired outputs for human review under a fixed slot budget after an evaluation changes.

An evaluation owner has 200 paired responses but only ten reading slots. Sorting by score drop alone can fill every slot with the same failure pattern.

## Measure the price of wider coverage

Added severity-only benchmarking, individual selection differences and unresolved loss by topic. The sample’s diversity queue covers two tags and 13 points of decline. Severity alone covers one tag and 15 points.

Added the highest-loss unreviewed item ID for each tag and preserved decimal ties across both ranking methods.

![Slice Lantern offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `comparison` in Results. Compare severity-only selection with the diversity-aware queue for the same number of slots. Use tradeoffs to find the displaced reviews and tagRemainders for the largest overlooked losses inside each topic.

Open nextId in tagRemainders to find the next example for a topic. Tied remaining losses use input order. A blank entry means the topic has no unreviewed decline.

An item can belong to several tags. Use comparison for a total without double counting. One item can be the next review for several topics. Deduplicate IDs before allocating more slots.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Style improves by one point** — Raise C’s later score from 3 to 4. After A, C’s loss of 4 plus a bonus of 3 ties B’s 7, so input order selects B and leaves style uncovered.

Choose **Compare examples** to load the second case and inspect `queue`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Inspect a tied alternative at the final slot. Input order breaks equal scores and may leave an entire behavior uncovered.

## Input reference

- **`pairs`** · id identifies a pair, before and after are comparable numeric scores, tags lists comma-separated behavior labels and reference names the example.
  
  Headers — `id`, `before`, `after`, `tags`, `reference`
- **`plan`** · One row gives whole review slots and nonnegative novelty bonus per uncovered tag.
  
  Headers — `slots`, `bonus`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `queue` · 2 sample rows
- `coverage` · 2 sample rows
- `comparison` · 2 sample rows
- `tradeoffs` · 2 sample rows
- `tagRemainders` · 2 sample rows
- `summary` · 1 sample rows

First row of `comparison` from the included example

```json
{
  "method": "diversity",
  "selected": 2,
  "reviewedLoss": 13,
  "coveredTags": 2,
  "unseenLoss": 7,
  "largestUnseen": 7
}
```

Use the selected example references for human review and the tag ledger to identify blind spots. Repeat at zero bonus to see the cost of diversity.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv comparison
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace pairs=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `slice-lantern --demo`. Remove it with `npm uninstall --global slice-lantern`.

## Method and limits

Compute positive score losses. Repeatedly score remaining regressions by loss plus new tag bonus. Select the highest gain with stable ties and update coverage. Stop at capacity or exhaustion. Keep tags without any regression separate.

Scores are supplied and may be biased. This is a targeted sample. It cannot estimate a population failure rate.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)

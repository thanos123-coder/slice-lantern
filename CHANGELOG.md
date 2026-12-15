# Changes

## 0.2.0 · 15 December 2026

Added severity-only benchmarking, individual selection differences and unresolved loss by topic.

The sample’s diversity queue covers two tags and 13 points of decline. Severity alone covers one tag and 15 points.

Added the highest-loss unreviewed item ID for each tag and preserved decimal ties across both ranking methods.

Declines of 0.3 to 0.1 and 0.2 to 0 tie at 0.2. The first pair wins a single slot and the second becomes the next item for its topic.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Prioritize paired outputs for human review under a fixed slot budget after an evaluation changes. Includes offline editing, example inputs, CLI, result exports and automated checks.

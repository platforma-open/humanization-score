# @platforma-open/milaboratories.humanness-score

## 1.6.0

### Patch Changes

- b20ab34: The block can now take params onto an existing block: the input dataset, its subset, the label and the memory are set as the params say, while the table and histogram state are kept.
- 2206d05: Update the block SDK (model, UI) to 1.97.

## 1.5.3

### Patch Changes

- 3ac4fea: The block runs without its window being opened: its arguments no longer wait for the coverage check the UI mirrored into the data, so a block created from a template or started by Run All is not skipped. An under-covered dataset now runs and scores null, with the same warning shown.

## 1.5.2

### Patch Changes

- 3b561d5: Point the block's repository link to the current GitHub repository.

## 1.5.1

### Patch Changes

- 0570df4: Amplicon scFV support

## 1.5.0

### Minor Changes

- ab77e11: Update the SDK and accept a subset filter (e.g. a Repertoire Labeling label or Lead Selection picks) with the input dataset. The dataset list is built with buildDatasetOptions (requireEnrichments: false). Only the subset's clonotypes are scored; the score is per clonotype, so their values match a full-data run. Outputs of a subset run carry pl7.app/inputSubset in their domain and a trace rooted in the subset, so their labels name it. The results table shows only the scored clonotypes, so a subset run lists only the subset. Unfiltered runs are unchanged.

## 1.2.3

### Patch Changes

- 81ac463: Release every package through npm trusted publishing (OIDC) so each package's trusted publisher is used before it expires.

## 1.2.2

### Patch Changes

- c776053: Update SDK: PlAgDataTable no longer recreates its grid in an endless loop

## 1.2.1

### Patch Changes

- b0001ae: Drop the stale `prepublish: pl-pkg prepublish` script from the software package.

  The migration onto block-tools removed the `@platforma-sdk/package-builder` devDependency that provides `pl-pkg`, so `pnpm -r publish` failed the release job with `sh: 1: pl-pkg: not found`. Build and image push already happen in `block-tools software build`, so the script has nothing left to do.

## 1.2.0

### Minor Changes

- adc1fdf: Migrate onto the structurer and take the full SDK upgrade (block-tools 2.14.3, tengo-builder 4.0.23, model 1.83.0, ui-vue 1.83.3).

  Adds the mandatory block kind. Its init-params contract is the input dataset, the block subtitle and the memory override, so a project template can seed a configured Humanness Score block.

## 1.1.0

### Minor Changes

- 12a697a: Accept bare imported antibody sets keyed on pl7.app/variantKey

  Import VDJ Data's bare receptor sets key a record on `pl7.app/variantKey`, an axis peptide-extraction
  and synthetic-repertoire-profiler also key on. The axis name therefore identifies no producer — the
  run-id in its domain does (`pl7.app/vdj/clonotypingRunId` for a receptor set) — and this block read
  neither: such a set was not offered in the dataset dropdown at all, so an imported antibody panel
  could not be scored.

  The dropdown now offers a `pl7.app/variantKey` dataset whose axis carries
  `pl7.app/vdj/receptor: IG`, which only the VDJ producer stamps on that axis; peptide and amplicon
  sets are still not offered, and a TCR set stamps TCRAB/TCRGD and is not offered either. The workflow
  re-checks the run-id key and refuses an unrecognised producer by name instead of falling through to
  the nearest branch.

  Whether the two chains are scored separately now follows the `pl7.app/vdj/scClonotypeChain` COLUMN
  domain rather than the key axis being `pl7.app/vdj/scClonotypeKey`. A paired bare set carries both
  chains in one frame under that domain, so reading it off the axis name sent it down the bulk path,
  where one chain is picked and the other silently dropped — and the result still looks complete. A
  single-chain bare set carries no chain domain and stays bulk-shaped, which is what its producer
  intends.

  Bulk, single-cell and VHH inputs take exactly the paths they took before: the Ig/TCR guard reads the
  receptor from the key axis where the axis states it and the chain where it does not, which is the
  same decision it made when it read the axis name.

### Patch Changes

- Updated dependencies [12a697a]
  - @platforma-open/milaboratories.humanness-score.workflow@1.2.0
  - @platforma-open/milaboratories.humanness-score.model@1.3.0
  - @platforma-open/milaboratories.humanness-score.ui@1.0.3

## 1.0.5

### Patch Changes

- 2ea5d4c: Fix release publishing: pass the now-required `--registry-serve-url` to `block-tools publish`. block-tools 2.11.4+ made this option mandatory, so the previous publish command failed with "required option '--registry-serve-url <url>' not specified".

## 1.0.4

### Patch Changes

- 1e3657d: Unblock Pipeline
  - @platforma-open/milaboratories.humanness-score.workflow@1.1.2

## 1.0.3

### Patch Changes

- @platforma-open/milaboratories.humanness-score.workflow@1.1.1

## 1.0.2

### Patch Changes

- Updated dependencies [7282344]
  - @platforma-open/milaboratories.humanness-score.model@1.2.0
  - @platforma-open/milaboratories.humanness-score.ui@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies [eb8103c]
  - @platforma-open/milaboratories.humanness-score.workflow@1.1.0
  - @platforma-open/milaboratories.humanness-score.model@1.1.0
  - @platforma-open/milaboratories.humanness-score.ui@1.0.1

## 1.0.0

### Major Changes

- df6b969: Release

### Patch Changes

- Updated dependencies [df6b969]
  - @platforma-open/milaboratories.humanness-score.model@1.0.0
  - @platforma-open/milaboratories.humanness-score.ui@1.0.0
  - @platforma-open/milaboratories.humanness-score.workflow@1.0.0

## 0.4.0

### Minor Changes

- 8a6b41d: Fix incorrect humanness scoring: score the full variable-region sequence per chain (antibody-only).

  This is a correctness-breaking change. Humanness scores produced by previous
  versions were computed on the wrong sequences and must be recomputed — old
  scores should not be trusted or compared against new ones.

  What was wrong:

  - **Bulk:** the scored sequence was assembled incorrectly. The full variable
    region was effectively duplicated, the FR4 framework was dropped, and the
    framework/CDR fragments were stitched together in the wrong order. The
    resulting amino-acid string did not correspond to a real antibody variable
    domain, so every score was meaningless.
  - **Single-cell:** Heavy and Light chains were merged into a single scored
    sequence, and rows that only carried a CDR3 (secondary rearrangements) were
    scored as if they were complete variable regions. A model trained on full
    variable domains was therefore fed concatenated/partial sequences.
  - **scFv:** an scFv-specific branch interleaved Heavy and Light segments into
    one sequence. The upstream producer never emits scFv data, so this path was
    dead code that could only ever produce a malformed sequence.

  What the fix does:

  - Scores are computed directly on the full assembled variable-region
    amino-acid sequence (`VDJRegion` / `VDJRegionInFrame`, FR1..FR4 inclusive)
    exactly as produced upstream. FR/CDR fragments are no longer reassembled and
    the assembling-feature sequence is no longer scored on its own.
  - **Single-cell now emits one score column per chain type** (Heavy and Light),
    distinguished by the `pl7.app/vdj/scClonotypeChain` domain on the shared
    `pl7.app/humannessScore` column — this is an output schema change. Only the
    primary rearrangement of each chain type is scored; secondary rearrangements
    are CDR3-only and emit null (keyed on the rearrangement-rank index, not on
    Heavy/Light). The table joins Heavy and Light into one row per clonotype and
    the histogram defaults to the Heavy chain.
  - **TCR datasets are now rejected.** They are no longer offered in the input
    selector and the workflow hard-fails on TCR input (bulk chains other than
    `IGHeavy`/`IGLight`, single-cell receptor other than `IG`). Humanness scoring
    applies to antibodies only.
  - **CDR3-assembled datasets (no full variable region) now yield a null
    humanness score with a non-fatal warning.** Such datasets have no full
    variable region available, so the score is honestly not computable: the block
    emits a null/empty humanness result and surfaces a warning instructing the
    user to re-run clonotyping assembled by VDJRegion. The run completes normally
    (no crash, no hard-fail). These datasets are still offered in the input
    selector (which stays Ig-only); VDJRegion availability cannot be detected at
    the anchor level.
  - The dead scFv code path was removed.

### Patch Changes

- Updated dependencies [8a6b41d]
  - @platforma-open/milaboratories.humanness-score.workflow@0.4.0
  - @platforma-open/milaboratories.humanness-score.model@0.4.0
  - @platforma-open/milaboratories.humanness-score.ui@0.4.0

## 0.3.2

### Patch Changes

- Updated dependencies [ac1bb58]
  - @platforma-open/milaboratories.humanness-score.model@0.3.2
  - @platforma-open/milaboratories.humanness-score.ui@0.3.2

## 0.3.1

### Patch Changes

- Updated dependencies [5a28f73]
- Updated dependencies [2c8b719]
  - @platforma-open/milaboratories.humanness-score.model@0.3.1
  - @platforma-open/milaboratories.humanness-score.ui@0.3.1

## 0.3.0

### Minor Changes

- 5c4b4f0: Initial release of the Humanness Score block.

  Scores antibody sequences for humanness relative to natural human antibody
  repertoires using the offline OASis/SwissProt databases bundled with the
  `promb` Python runtime environment.

  - **workflow**: Tengo templates that run per-clonotype humanness scoring over
    the input dataset.
  - **software**: Python scoring scripts (Parquet in/out) wrapping `promb`.
  - **model**: block configuration, inputs/outputs, and result columns.
  - **ui**: results UI with humanness score table, histogram, and sample boxplot
    pages.

### Patch Changes

- Updated dependencies [5c4b4f0]
  - @platforma-open/milaboratories.humanness-score.workflow@0.3.0
  - @platforma-open/milaboratories.humanness-score.model@0.3.0
  - @platforma-open/milaboratories.humanness-score.ui@0.3.0

## 0.2.0

Initial release.

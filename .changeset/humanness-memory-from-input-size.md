---
"@platforma-open/milaboratories.humanness-score": patch
"@platforma-open/milaboratories.humanness-score.workflow": patch
"@platforma-open/milaboratories.humanness-score.kind": patch
---

Scoring, export and import request memory from the size of their input instead of a fixed 16 GiB, so small datasets request as little as 4 GiB and very large ones get more. A value set in the Memory field is used as before.

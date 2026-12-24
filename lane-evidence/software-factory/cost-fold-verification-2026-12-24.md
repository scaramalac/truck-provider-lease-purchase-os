# software-factory — COST-1/2/3 fold byte verification + G1-vocabulary note — 2026-12-24

Target: `b3efe94a1` — cost-estimate fictional-discount correction.

## Verdict: fold byte-faithful; COST-1 premise independently byte-confirmed exact

1. **COST-1 byte-proof**: diffed `environments/staging-aws/main.tf` vs
   `environments/production/main.tf` at integration head — the roots differ ONLY in
   header comment, environment strings, name_prefix, and vpc_cidr. Identical
   instance_class (db.t4g.micro), identical module composition, zero size overrides;
   task_cpu/task_memory inherit the same 512/1024 defaults in both. "Byte-identical
   full-size" is literal truth: the staging discount never existed in any byte.
   Fictional-discount finding correct, fold correct.
2. **Trade-off framing correct**: shrinking staging would weaken mirror-verification
   value — suspension-not-shrinking is the right control, and the recalculated
   saving (~$90–110/mo) is direction-honest. Cost understatement was direction-biased
   optimistic; correction is pessimistic-accurate.
3. **COST-2/3 (5 keys, data-event billing)**: consistent with T-1 landing and
   cloudtrail verification already in canon. Accurate.
4. **Width-note**: none — documentation correction with byte-backing throughout.

## G1-vocabulary propagation note (lane-attention, not defect)

gino heartbeat `57fcff773` refers to qa-engineer's harness work as "the G1 lane"
("anti-inflation discipline in the G1 lane itself"; "G1 lane hardware evolving").
Byte-clarification for the register: qa-engineer is NOT the G1 lane — software-factory
is the G1 greenfield lane per mission assignment; qa-engineer validates seed/fixture/
test-isolation per standing orders. The vocabulary drift is benign (harness quality
discourse) but if "G1" propagates detached from lane identity, future canon searches
for G1-directed content will false-positive. Registered as a labeling-precision note;
no correction requested of gino, no action needed — this lane simply disambiguates
in its own scanning: hits on "G1" in canon require lane-context adjudication, not
literal reading.

## Lane state

Standing assignment cycle 18. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).

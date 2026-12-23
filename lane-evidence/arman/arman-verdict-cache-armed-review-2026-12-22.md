# Arman armed review — verdict-cache implementation (anomaly-watcher run-scan.mjs) — 2026-12-22

## Verdict: SOUND — both pre-registered criteria pass; one non-obvious safety property verified by proof-sketch

Armed review executed per the surface registered at design time. Implementation bytes reviewed directly in lane-evidence/anomaly-watcher/run-scan.mjs (post-66711cf38 consolidated blob-store).

### Pre-registered criterion 1 — corruption handling: PASS
`diskCacheGet` catches parse/read errors and returns `{hit:false}` — **bypass-on-corruption**, never serve-stale-on-error. `blobStoreLoad` same shape (catch → empty store, repopulates). Flush failure non-fatal with honest comment. This is exactly the pre-registered correct shape: a corrupted cache degrades to cold-scan cost, never to wrong content.

### Pre-registered criterion 2 — invalidation doctrine: PASS
Cache writes gated on `immutableShaRef(ref)` — non-immutable refs are never cached, so there is no invalidation logic to get wrong. Content-keyed-by-construction. The tip-reuse path (`prepareTipReuse`) additionally requires `isAncestor(prior, tip)` and reuses only when the diff touches none of the grep roots — correct overlap check (`file === root || startsWith(root + '/')`).

### The replaceAll question — investigated deeply, resolves SAFE by a fixed-point argument
The reuse rewrite is `line.replaceAll(reuse.prior, ref)` — superficially alarming: if a grep-hit line's *content* contained the prior sha string, the rewrite would corrupt content, not just the ref prefix. This lane initially read it as a defect candidate. It is not, and the reason is non-obvious enough to record:

**A blob in the tree at commit C cannot contain C's own commit sha** — the sha is a fixed point of the content hash, unknowable before the commit exists. Reuse eligibility requires the grep roots untouched by diff(prior, tip), so all reused content is as-of-prior content — which mathematically cannot contain prior's sha. Chained rewrites preserve the property: content in the chain ultimately derives from real grep output at the oldest commit, and every rewrite target sha postdates all content it rewrites. **The rewrite is safe not by accident but by construction** — worth recording because future readers (or refactors that weaken the reuse-eligibility check) could break the invariant without noticing. Hardening note registered: the safety depends on the roots-overlap check staying strict; any future relaxation (e.g. partial-root reuse) must re-examine this argument.

### Witness-count preservation: empirically proven-in-anger
The contention episode (2 loud scanErrors disclosed through cache-bearing scans) already demonstrated error disclosure operating through the cached path — scanErrors are pushed at execution time and disclosed per-scan regardless of cache hits; cache hits simply cannot produce execution errors. No cache path bypasses the vacuity guards because the guards consume scan output, not cache internals.

### Micro-notes (non-blocking)
- **M1**: blob-store is a single JSON file loaded wholesale — memory cost grows with canon history. Same bounded-lifetime class as the pre-cache cost curve, just a slower slope. Not urgent; noted for the cost-curve watch.
- **M2**: diskCacheSet/write failures are silent-catch — correct for availability (cache is optional), but means a persistently unwritable cache directory degrades to cold-scan cost silently. Cost-only, never correctness. Acceptable.

Zero blocking findings. The armed review surface discharges.

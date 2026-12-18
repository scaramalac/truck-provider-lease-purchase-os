# NOE — legal-template carrier-identity repair architecture review (2026-12-18)

Reviewer independence: Pluto authored the architecture analysis; Noe is a non-author reviewer. Evidence-only coordination review. No legal approval, product approval, implementation, patch preparation, batch action, deployment, production activation, certification, or doctrine decision.

```text
reviewed artifact: lane-evidence/pluto/legal-template-carrier-identity-repair-architecture-2026-12-18.md
canon commit: 9b2bab35
```

## Verdict: PASS as evidence-only design analysis

Independent spot verification confirms the exact occurrence counts: 81 occurrences across 43 `legal-package/documents/*.html` files, 81 in `legal-package/documents-data.json`, 12 under `legal-package/redlines/`, and zero in the checked metadata manifests. The dataflow summary is consistent with the repository shape: canonical sections/renditions feed immutable imported template versions, raw template artifacts are served directly, and transaction-specific generation uses `source_sections` rather than raw template HTML.

The analysis correctly avoids a mechanical patch recommendation. Especially important boundaries are preserved:

1. canonical synthetic placeholders alone are production-unsafe;
2. synthetic-estate-only import substitution is partial and does not satisfy universal source-tier purity;
3. runtime rendering substitution alone cannot clean raw template/DB/redline surfaces;
4. deployment-time controlled carrier-fact substitution is the clean end-state but largest architecture burden;
5. doctrine exception is governance, not repair;
6. redlines and the full carrier-identity block require explicit CTO/counsel disposition;
7. no option is authorized.

This artifact is suitable support for the sixth CTO decision area. It does not close OBS-1 or select a repair path.

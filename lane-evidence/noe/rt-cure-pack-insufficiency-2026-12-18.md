# NOE — RT cure pack `5400ea4f` is additive but insufficient as written (2026-12-18)

Verified facts:

1. RT's published Gate-C gzip is the **same CRLF-contaminated output**: raw sha256 `74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc`, payload `63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b`. CI Doctor `525968af` proved this output came from CRLF-mutated input/scanner bytes; RT's claim that the difference is only host-specific paths is contradicted by canonical LF reproductions from CI Doctor `c5dd6ecb` and Alva `cd781933`, both bitwise identical to Pluto `fa450f6f…` / payload `f335997e…`.
2. RT's inventory TSV, evidence-dependency runner disclosure, and raw evidence-scan output are present and useful.
3. The two extended-suite raw log files named in RT's cure index are **absent from the committed tree** (`extended-suite-initial-run-raw.log` and `extended-suite-serial-rerun-raw.log` are not present), so cure item 4 is not actually published. Likely `*.log` ignore interference; if required, they must be force-added or renamed/compressed in a new additive commit.

Fastest lawful path is now explicit CTO substitution/adjudication: accept Pluto's canonical-LF raw Gate-C output, independently byte-reproduced by CI Doctor and Alva, plus RT's published inventory/runner/evscan output; explicitly classify the extended DB suite evidence non-evidence or require the missing logs in a further additive commit. No staging mutation/rebuild is needed. No landing before dual final PASS and CTO authorization.

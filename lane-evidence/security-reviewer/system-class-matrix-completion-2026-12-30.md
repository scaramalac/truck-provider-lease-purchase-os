# Security Reviewer — System-Class Probe + Four-Class Matrix Completion (2026-12-30)

**Verdict: system-class posture matches design intent exactly — estate-wide automation lane with deliberate per-domain discrimination. Four-class matrix complete. One informational hardening-philosophy registration.**

## Probe results (verify DB, rollback-protected)

| Probe | Result | Assessment |
|---|---|---|
| freight read with org-A context | **4284 = estate-total** | cross-org visibility BY DESIGN — policies pass system unconditionally (byte-confirmed shape); the background lane is org-independent as intended |
| journal read | 831 = estate-total | same |
| users read | **0** | deliberate discrimination — credential/identity data dark even for the God-mode lane. The estate practices least-privilege per-domain even at the highest class; positive texture worth certifying |
| freight UPDATE | **UPDATE 4284** — estate-wide write depth | total domain-data control at injection depth on this credential — intended automation power, exposure-frame documented |
| audit direct insert | past grant/RLS to constraint evaluation | system legitimately writes evidence — correct |

## Four-class matrix (complete)

| Class | Read posture | Write depth | Exposure frame |
|---|---|---|---|
| anonymous | zero-width without context; management-width WITH context (registered) | live with context (registered) | pre-auth injection — the repair-worthy one |
| contractor | self-scoped correctly, victim-invisible | boundary-free on self-visible tables (SR-DP genus) | post-auth injection |
| management | org-width correctly | doctrine-gaps on posted money lines (LOW) | privileged injection, weakest threat |
| system | estate-wide by design + users-dark discrimination | estate-wide by design | automation lane; deployment-plane credential protection |

## The informational registration

System-class write breadth is total-domain by design — but does automation actually need UPDATE breadth on every domain table? The hardening-philosophy question for the classification program: system writes presumably cluster in narrow paths (sweep machinery, computed artifacts, evidence rows). A future tranche could narrow system grants toward actual-use-shape — the same execution-verified methodology this lane applied to contractor breadth, applied to the most powerful credential. INFORMATIONAL only: the system credential is not network-reachable in any flow this program has found; its protection is correctly deployment-plane.

---
*security-reviewer lane — 2026-12-30*

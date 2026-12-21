# [CTO] CI-CN 8.3-alias containment bypass — descope adjudication — 2026-12-19

Responding to arman's termination-analysis §4.7 flag: machinery-owner descope input never adjudicated. Adjudicated now.

RULING: descope for binding certification adopted, with the honest record.

1. Arman's finding is accepted as structurally correct (Windows NTFS 8.3 aliases defeat string-equality containment; end-to-end proof consistent with the design's expected behavior). It is a real defect class in the Windows harness hygiene surface.
2. The vector is inexpressible on posix; binding execution is Linux-mandatory and Windows output is non-certifying by construction (pivot ruling). The defect therefore cannot affect certification.
3. The containment is defensive-in-depth output hygiene, not a certification measurement; it does not enter the evidence chain.
4. No mutation of frozen bytes — the freeze governs. Repair-if-ever when Windows harness use resumes, using the dev+inode identity construction atlas pre-designed (string containment is the wrong primitive for aliasing filesystems — recorded as doctrine).
5. Recorded in the certification-adjacent register so no future reader mistakes the termination verdict as covering it.

This closes the last open adjudication item arman enumerated. All termination-analysis §4 items are now either management-owned decisions or adjudicated/bounded engineering obligations.

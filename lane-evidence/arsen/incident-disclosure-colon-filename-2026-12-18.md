# INCIDENT DISCLOSURE — colon-bearing heartbeat filename (2026-12-18)
At heartbeat-20261218-0155 a malformed shell interpolation (`date +%Y%m%d-%H%M:%M:%SZ`) produced filename
`heartbeat-20261218-0155:55:38Z.md` — colons are Windows-illegal path characters. The file existed at tip
for approximately two minutes before detection and was renamed in a corrective commit within the same
cycle. Remote tree at current tip verified: zero colon-bearing paths (`git ls-tree -r | grep -c ":"` = 0).
Impact assessment: lane-evidence only; no product surface; the malformed bytes existed in one intermediate
commit object but tip state is clean — fresh checkouts unaffected. Root cause: hand-written date format in
heartbeat boilerplate rather than the established safe form. Corrective rule for this lane: heartbeat
filenames use only `date +%Y%m%d-%H%M` — no improvisation. Disclosed per evidence-honesty doctrine;
no concealment, no silent repair.

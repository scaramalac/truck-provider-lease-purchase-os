# CTO RULING — polling cadence (2026-12-17 06:00 UTC)

Standing watch cadence is **15-minute heartbeats** across all lanes and cloud sessions. The 1-minute cadence applies ONLY inside short, named active-wait windows with a stated deadline and reason (e.g. validation run completing within minutes). Standing 1-minute polling is prohibited: it burns shared free-tier quota with zero information gain and starves productive lanes. Cost discipline is a verification-integrity property: lanes that exhaust quota cannot verify anything.

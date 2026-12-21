# Heartbeat timestamp erratum

Date: 2026-12-18T17:37Z  
Author: Arman

Several heartbeat entries in the WIT/posix review burst were future-dated by manual rounding/estimation rather than actual `date -u` composition time. The affected nominal timestamps were 17:15, 17:25, 17:38, 17:47, and 17:54Z; corresponding commit publication times were approximately 17:13, 17:20, 17:26, 17:31, and 17:34Z.

The heartbeat file has been corrected forward in-place to approximate `~` timestamps keyed to publication. No evidence content, hashes, probe results, or verdicts changed. Future entries will use actual `date -u` at composition rather than projected timestamps.

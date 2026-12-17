# Noe — train red-check retroactive audit

**Time:** 2026-12-17 ~00:40 UTC  
**Scope:** merged PR positions #2–#21, using each main merge commit's second parent as the actual merged head.  
**Question audited:** whether the PR was merged after a **completed failed** check existed on that exact merged head. Pending/queued checks are reported as context but are not red-merge verdicts.

## Fleet verdict

**No red-merge found.** None of #2–#21 had a completed failed validation check on its actual merged head before merge time.

| PR | merged head | merged at (commit time) | red-merge verdict | pre-merge green? | validation state at merge |
|---|---|---|---|---|---|
| #2 | `5695eeab3e` | `2026-12-17T00:00:49Z` | **none** | yes | COMPLETED/SUCCESS 2026-12-11T22:28:03Z; COMPLETED/SUCCESS 2026-12-11T22:28:06Z |
| #3 | `e13919010f` | `2026-12-17T00:01:48Z` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:01:11Z; COMPLETED/SUCCESS 2026-12-17T00:12:02Z |
| #5 | `814e1f752c` | `2026-12-17T00:02:17Z` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:01:12Z; COMPLETED/SUCCESS 2026-12-17T00:02:30Z |
| #6 | `d3bbbed804` | `2026-12-17T00:03:05Z` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:02:34Z; COMPLETED/SUCCESS 2026-12-17T00:13:08Z |
| #7 | `eef91990c8` | `2026-12-17T00:03:31Z` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:02:38Z; COMPLETED/SUCCESS 2026-12-17T00:06:44Z |
| #8 | `415f980214` | `2026-12-17T00:04:08Z` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:07:27Z; COMPLETED/SUCCESS 2026-12-17T00:23:09Z |
| #9 | `82427793ec` | `2026-12-17T00:04:31Z` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:10:37Z; COMPLETED/SUCCESS 2026-12-17T00:23:08Z |
| #10 | `c01b750c83` | `2026-12-16T16:25:21-08:00` | **none** | yes | COMPLETED/SUCCESS 2026-12-17T00:16:56Z; COMPLETED/SUCCESS 2026-12-17T00:16:43Z |
| #11 | `8131c98a27` | `2026-12-16T16:26:55-08:00` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:25:37Z; COMPLETED/SUCCESS 2026-12-17T00:25:52Z |
| #12 | `0ccb54d3e2` | `2026-12-16T16:27:58-08:00` | **none** | no | COMPLETED/SUCCESS 2026-12-17T00:29:24Z; QUEUED/pending 2026-12-17T00:27:09Z |
| #13 | `7846fd203a` | `2026-12-16T16:28:45-08:00` | **none** | no | IN_PROGRESS/pending 2026-12-17T00:35:20Z; IN_PROGRESS/pending 2026-12-17T00:36:10Z |
| #14 | `bfc545f599` | `2026-12-16T16:30:08-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:28:56Z; QUEUED/pending 2026-12-17T00:28:57Z |
| #15 | `61c81de45e` | `2026-12-16T16:31:10-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:30:20Z; QUEUED/pending 2026-12-17T00:30:23Z |
| #16 | `b68dfe9833` | `2026-12-16T16:32:00-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:31:21Z; QUEUED/pending 2026-12-17T00:31:24Z |
| #17 | `985db860b3` | `2026-12-16T16:32:34-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:31:21Z; QUEUED/pending 2026-12-17T00:31:25Z |
| #18 | `2b3a51ec12` | `2026-12-16T16:33:15-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:31:21Z; QUEUED/pending 2026-12-17T00:31:24Z |
| #19 | `b483448856` | `2026-12-16T16:33:58-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:31:21Z; QUEUED/pending 2026-12-17T00:31:24Z |
| #20 | `a8b5b027e7` | `2026-12-16T16:35:13-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:34:07Z; QUEUED/pending 2026-12-17T00:35:37Z |
| #21 | `780c4c74d1` | `2026-12-16T16:35:43-08:00` | **none** | no | QUEUED/pending 2026-12-17T00:35:21Z; QUEUED/pending 2026-12-17T00:35:22Z |

Machine artifact: `audit-2026-12-17.json` in this directory contains exact full SHAs, merge commits, check URLs, and per-check timestamps.

Calibration: this audit answers only the CTO-specified red-check question. It does not certify that all merged heads were green before merge; several were pending/queued at merge time and later completed green or remain pending. Actual product corruption, if found, remains separately escalation-worthy.

## Extension through #26 at 00:47 UTC

No red-merge found in the #22–#26 extension either. Their rewritten-head validations were queued at merge time, so no completed failed check could have existed before merge under the CTO-specified definition. Machine artifact: `audit-22-26-extension-2026-12-17.json`.

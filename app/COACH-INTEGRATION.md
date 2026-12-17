# Dashboard-aware reminders

Private Site ID: appgprj_6b2313624a6c8191b91e326b32346828
Origin: https://moshe-training-demo-dec17.moshezelinger.chatgpt.site

## Supported read path

1. Use Sites.get_site for this project. Verify current_user_role is owner, audience is custom/owner-private, allowed users consist of the owner alone, and there are no groups, workspace groups, tenant groups or external visitors. If not verifiably owner-private, do not call the service endpoint or broaden access.
2. Obtain the existing siwc_bypass_bearer_token from that result in session memory. Do not generate or rotate tokens for lookup. If absent, report unavailable.
3. GET /api/coach on this exact origin with OAI-Sites-Authorization: Bearer <token>. Scripts/read-coach.py takes one JSON line via stdin only, with a token key. Do not put the token in shell arguments, files, prompts, repository, URLs or logs. Do not log get_site in full.
4. The Site platform validates service access. It does not supply visitor identity. Because this is a single-owner private Site, the read-only endpoint returns the sole journal, excluding its user ID. It fails closed if more than one journal exists.
5. Use returned date in Asia/Jerusalem, records, feedback, loads, plans, personal goals and profile. The snapshot includes 28 days and 7 future planning days. Do not persist snapshots in GitHub. No write operation is exposed.
6. Consult the conversation as well. Any actual activity/rest report for today suppresses another reminder. Future plans or feedback alone are not actual workouts.
7. On errors or insufficient scope, never invent dashboard data. At evening skip if today's report status cannot be verified.

## Verification

The published endpoint was read through this service-access path. It returned status ok with an empty journal on 2026-12-17. This proves connectivity, not absence of exercise. Tests cover no-data, read-only behavior and multiple-journal rejection.

If sharing this Site with additional users, replace the single-owner service path with user-scoped Site MCP tools before using unattended reads. Preserve private access. Forks do not inherit credentials or the journal. Chat reports still do not automatically write to the Site.


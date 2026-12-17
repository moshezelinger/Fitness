# Personal training dashboard

Private live app: https://moshe-training-demo-dec17.moshezelinger.chatgpt.site

Source files in web/, server API in worker/api.js, dependency-free build with python3 scripts/build.py. .openai/hosting.json retains Sites identity. Publishing requires the Sites source repository and supported Sites workflow. GitHub Pages alone cannot provide the authenticated API.

Per-user journal is held in R2 BUCKET keyed by Sites authenticated user ID. Records, plans and daily perceived workload (1 low, 2 medium, 3 high) are separate. Date selection allows seven days ahead. Planned activities never count as completed.

Every request checks authenticated identity, writes check Origin and use conditional ETag writes to reject concurrent overwrites. Browser local data can be migrated with consent when remote journal is empty. No user training data or credentials are committed to GitHub.

Reminders link to this dashboard. They cannot launch a browser automatically or read R2 through the current connector. Chat reports are still separate. Backup and restore allow migration. Keep stable challenge rotation for historical links.

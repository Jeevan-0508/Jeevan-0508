# Profile architecture

The profile is a front door, not the portfolio database.

\`\`\`text
README.md
├── hero and theme-aware visual
├── 10-second positioning
├── professional impact with boundaries
├── six verified project paths
├── choose-by-problem navigation
├── ecosystem map + textual equivalent
└── contact and opportunity routing

data/
├── featured-projects.json
├── verified-achievements.json
└── repository-audit.json

scripts/
├── audit-repositories.mjs
├── validate-links.mjs
└── verify-claims.mjs

docs/
├── DESIGN_SYSTEM.md
├── PROFILE_ARCHITECTURE.md
├── REPOSITORY_AUDIT.md
├── RESEARCH.md
└── VALIDATION_REPORT.md

.github/workflows/
├── profile-refresh.yml
└── validate-profile.yml
\`\`\`

The workflows are read-only by design. Refresh produces an artifact rather than silently committing daily churn. Any content or metadata change remains reviewable in a pull request.

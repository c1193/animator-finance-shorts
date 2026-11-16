# animator-finance-shorts

Thai investor-analysis channel built on animator-core (`../../core`, repo `c1193/animator-core`). This repo holds **source only** (see `.gitignore`).

## Two kinds of work (Shin, 2026-11-16)

1. **A new episode in an existing style** (a new topic, the same format): follow `PLAYBOOK.md` step by step, so quality matches ep01 v4. When a review teaches a new rule, add it to the playbook.
2. **A new style or format** (e.g. the long 16:9 clip with shorts cut from it): this is R&D. Set the brief, then build, test and fix until Shin accepts it. Then graduate the result: a curated example, the style pack and the playbook rules, moved to core where generic. The design work starts from `../../docs/superpowers/specs/2026-11-16-dual-format-handoff.md`.

## Rules

- Read `PLAYBOOK.md` before starting any episode. Decisions taken on Shin's behalf go in `RULINGS.md`. The art direction is `channel/STYLE.md`.
- Never commit renders, caches, raw footage, the audition pool or keys. Credentials live in `../../credential/` and are read only through core's `readCredential`.
- Back up the final renders and TTS caches of published episodes outside git. Voice stability is 0, so a re-voice never sounds the same.

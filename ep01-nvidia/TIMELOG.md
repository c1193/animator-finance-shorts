# ep01-nvidia time log

Feeds the P3 measure (clip 2 hours from approved script to draft render ≤ 50% of clip 1). Times are Asia/Bangkok.
One row per activity; agents append their own rows.

| activity | who | start | end | notes |
|---|---|---|---|---|
| plan written (P0+P2a) | controller | — | 2026-11-16T02:47+07:00 | docs/superpowers/plans/2026-11-16-finance-shorts-p0-p2a.md |
| P2a research: claim ledger (Task 5) | R1 | 2026-11-16T02:49+07:00 | 2026-11-16T03:24+07:00 | research/ledger.yaml (147 claims: 96 verified, 46 single-source, 3 conflicting, 2 UNV) + research/notes.md; asOf 2026-11-16T03:06+07:00, pre-earnings |
| P2a footage + soundbites (Task 6) | R2 | 2026-11-16T02:49+07:00 | 2026-11-16T03:19+07:00 | media/register.yaml (5 sb, 5 fx, 3 im) + media/README.md; Scribe STT ok; sb-01 8.64 s and sb-04 8.02 s flagged over/at the 8 s cap |
| script v1→v3 + lint (Task 7) | controller | 2026-11-16T03:14+07:00 | 2026-11-16T03:28+07:00 | v1 too long (~240 s) and v1 hook misleading after R1's final; v3 ≈150 s est |
| fact-check fixes → v4.1, TTS build, ASR check, read-through (Tasks 8–9) | controller | 2026-11-16T03:40+07:00 | 2026-11-16T04:01+07:00 | 159.4 s narration + sb-02 ≈ 2:46 |
| P1 core T1–T3 (worktree, TDD) | agent C1 | 2026-11-16T03:33+07:00 | 2026-11-16T04:13+07:00 | not counted in the P3 measure (spec: core build time excluded) |
| sequences s01/s03/s04/s05 (stills for footage) | agent Q1 | 2026-11-16T04:10+07:00 | 2026-11-16T04:45+07:00 | parallel with Q2 |
| sequences s02/s06/s07/s08 (stills for footage) | agent Q2 | 2026-11-16T04:10+07:00 | 2026-11-16T04:47+07:00 | parallel with Q1 |
| P1 core T4–T5 (worktree, TDD) | agent C2 | 2026-11-16T04:15+07:00 | 2026-11-16T04:47+07:00 | not counted in the P3 measure |
| live-footage swap + soundbite (s02/s04/s06/s08) | agent Q2 | 2026-11-16T04:50+07:00 | 2026-11-16T05:00+07:00 | needed core T4/T5 |
| full check + delivery render | controller | 2026-11-16T05:00+07:00 | 2026-11-16T05:04+07:00 | 167.8 s clip, render 46.5 s |
| **clip 1: provisionally approved script → delivery render** | all | 2026-11-16T04:01+07:00 | 2026-11-16T05:04+07:00 | **~63 min wall clock**, with 2–3 agents in parallel and core work overlapping; agent-hours ≈ 2.2 h excluding core. Baseline for P3's ≤ 50% target |

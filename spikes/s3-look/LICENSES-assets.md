# Asset license register (s3-look)

Written by `addAssets()` (core/src/assets). One row per asset fetched into `assets/`; provenance and hashes are in `assets.lock.json`.
Spec §6.6: every asset used in the clip is listed with its source, license and check date. Brand logos are trademarks: a file license is not a trademark grant.

| id | file | source | license | author | fetched |
|---|---|---|---|---|---|
| fluent:document-data-24-regular | assets/icons/fluent/document-data-24-regular.svg | https://api.iconify.design/fluent/document-data-24-regular.svg | MIT (https://github.com/microsoft/fluentui-system-icons/blob/main/LICENSE) | Microsoft Corporation | 2026-11-16 |
| fluent:calendar-clock-24-regular | assets/icons/fluent/calendar-clock-24-regular.svg | https://api.iconify.design/fluent/calendar-clock-24-regular.svg | MIT (https://github.com/microsoft/fluentui-system-icons/blob/main/LICENSE) | Microsoft Corporation | 2026-11-16 |
| fx-01 frame (hand-extracted) | assets/fx-01-21.2s.jpg | ep01-nvidia register fx-01: @NVIDIA "NVIDIA GTC Berlin 2026 Keynote With CEO Jensen Huang" https://www.youtube.com/watch?v=v-NGxyPjcrE, source 00:03:12.000 + file 21.2 s; `ffmpeg -ss 21.2 -frames:v 1 -q:v 2` | tier 1, official company channel (register licenceNote); on-screen credit "NVIDIA · GTC Berlin keynote · 21 ต.ค. 2026" | NVIDIA | 2026-11-16 (FOOTAGE-PLACEHOLDER until the S1 clip route) |

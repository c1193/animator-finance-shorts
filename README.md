# animator-finance-shorts

A worked example for [animator-core](https://github.com/c1193/animator-core): a Thai 9:16 investor-analysis short (ep01, Nvidia, 2:58), with the playbook and channel style used to make it.

## Render ep01 (no API keys needed)

You need `bun`, `ffmpeg` and `uv`. On macOS run `brew install oven-sh/bun/bun ffmpeg uv`. On Windows, use WSL.

```bash
git clone https://github.com/c1193/animator-core.git && cd animator-core
bun install
git clone https://github.com/c1193/animator-finance-shorts.git project/finance-shorts
curl -L -o ep01-nvidia-assets.zip https://github.com/c1193/animator-finance-shorts/releases/download/ep01-assets/ep01-nvidia-assets.zip
unzip -q ep01-nvidia-assets.zip -d project && rm ep01-nvidia-assets.zip

E=project/finance-shorts/ep01-nvidia
bun $E/gen-video-yaml.ts
bun core/src/cli/anim.ts build  $E/video.yaml --out $E/out
bun $E/make-music.ts
bun core/src/cli/anim.ts render $E/video.yaml --out $E/out --quality delivery
```

The clip and its subtitles land in `project/finance-shorts/ep01-nvidia/out/` as `ep01-nvidia.mp4` and `.srt`. The first render fetches a headless Chrome. After that, a full render takes about a minute on an Apple-silicon Mac.

The zip holds what git does not:
- **The recorded narration** (the TTS cache), so nothing is re-voiced and nothing is billed.
- **The footage clips.**

## Make your own episode

1. Open Claude Code in `animator-core/`.
2. Ask it to read `project/finance-shorts/PLAYBOOK.md` and this repo's `CLAUDE.md` first. The playbook is the method, stage by stage, and its §2 lists what to copy for a new episode.
3. Put your keys in `animator-core/credential/`, one `API_KEY=...` line per file:
   - `.elevenlabs`: the voice, and Scribe transcripts of soundbites.
   - `.gemini-key` and `.freesound`: picking sound effects.

   Footage is fetched with `yt-dlp`.
4. Choose your own voice. The narration here uses the ElevenLabs library voice Zie. Its id is set in `ep01-nvidia/gen-video-yaml.ts`.

## Third-party media

The photos, logos, keynote clips and sounds in this example belong to their owners. Sources and licences are listed in `ep01-nvidia/media/register.yaml` and `ep01-nvidia/LICENSES-assets.md`. They are included only so that the example renders. Check their terms before you reuse any of them elsewhere.

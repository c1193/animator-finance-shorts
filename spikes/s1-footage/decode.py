#!/usr/bin/env python3
"""S1 decoder (stdlib only; run with `python3 -I`). Reads decoded media through ffmpeg rawvideo / s16le.

Picture: per frame, ffmpeg crops three gray bands and stacks them (1920 x 72):
  A rows 532..547   barcode row (strip centred on the frame centre, self-locating: walk out from x=960 to the gray plate)
  B rows 100..115   flash band (mean luma; white on flash frames)
  C 200x40 at (860,200), padded to 1920: grating crop of the still (sharpness = mean per-row std dev)
Barcode word: bits 0..11 index, bits 12..15 = index mod 13 (checksum).

Sound: s16le mono 48 kHz; 1 ms RMS envelope; bursts = runs above threshold; each burst gets onset (ms), length,
peak and a zero-crossing frequency (1 kHz beep vs 440 Hz fake narration).

Subcommands (all print JSON):
  source <file> --sf F                     ground truth check: frame n must decode to n; flashes and beeps at 45/152/301
  video <mp4> --t0 --ms --sf --dur [--cf 30] [--still-from S --kb-from A --kb-to B --kb-zoom Z] [--csv out.csv]
  png --at t=path [--at ...] <same model args>
  audio <file>
"""
import argparse
import array
import json
import math
import subprocess
import sys

W = 1920
BAND_H = 16
C_W, C_H, C_X, C_Y = 200, 40, 860, 200
ROWS = BAND_H * 2 + C_H
FRAME_BYTES = W * ROWS
STILL_INDEX = 1234
EVENTS = [45, 152, 301]
SR = 48000

VF = (
    "[0:v]format=gray,split=3[a][b][c];"
    "[a]crop=1920:16:0:532[a1];[b]crop=1920:16:0:100[b1];"
    f"[c]crop={C_W}:{C_H}:{C_X}:{C_Y},pad=1920:{C_H}:0:0[c1];"
    "[a1][b1][c1]vstack=3[out]"
)


def bands(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-filter_complex", VF, "-map", "[out]",
           "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    while True:
        buf = p.stdout.read(FRAME_BYTES)
        if not buf or len(buf) < FRAME_BYTES:
            break
        yield buf
    p.wait()
    if p.returncode != 0:
        raise SystemExit(f"ffmpeg failed on {path}")


def classify(v):
    return 0 if v < 64 else (2 if v > 192 else 1)  # dark / mid / light


def decode_band(buf):
    """Returns (index or None, reason, strip width px)."""
    rows = [buf[r * W:(r + 1) * W] for r in range(4, 12)]
    prof = [sum(c) / 8.0 for c in zip(*rows)]
    cx = W // 2
    if classify(prof[cx]) == 1:
        return None, "blank", 0
    RUN = 8

    def walk(step):
        x, run, first = cx, 0, None
        while 0 <= x < W:
            if classify(prof[x]) == 1:
                if run == 0:
                    first = x
                run += 1
                if run >= RUN:
                    return first
            else:
                run = 0
            x += step
        return None

    left, right = walk(-1), walk(1)
    if left is None or right is None:
        return None, "no-edge", 0
    L, R = left + 0.5, right - 0.5
    width = R - L
    if not (400 <= width <= 1900):
        return None, f"width-{width:.0f}", width
    cell = width / 16.0
    word = 0
    for k in range(16):
        c = L + (k + 0.5) * cell
        a, b = int(c - cell / 4), int(c + cell / 4)
        m = sum(prof[a:b + 1]) / (b - a + 1)
        if 64 <= m <= 192:
            return None, "ambiguous-cell", width
        if m > 128:
            word |= 1 << k
    idx = word & 0xFFF
    if (word >> 12) != idx % 13:
        return None, "checksum", width
    return idx, "ok", width


def flash_luma(buf):
    b = buf[BAND_H * W:2 * BAND_H * W]
    return sum(b[::7]) / len(b[::7])


def sharpness(buf):
    base = 2 * BAND_H * W
    tot = 0.0
    for r in range(C_H):
        row = buf[base + r * W: base + r * W + C_W]
        m = sum(row) / C_W
        tot += math.sqrt(sum((v - m) ** 2 for v in row) / C_W)
    return tot / C_H


class Model:
    def __init__(self, a):
        self.t0, self.ms, self.sf, self.dur, self.cf = a.t0, a.ms, a.sf, a.dur, a.cf
        self.still_from = a.still_from
        self.kb = (a.kb_from, a.kb_to, a.kb_zoom)

    def expected(self, t):
        if self.t0 <= t < self.t0 + self.dur - 1e-9:
            return math.floor((t - self.t0 + self.ms) * self.sf + 1e-6), "clip"
        if self.still_from is not None and t >= self.still_from:
            return STILL_INDEX, "still"
        return None, "none"

    def kb_zoom(self, t):
        a, b, z = self.kb
        if a is None:
            return 1.0
        f = min(1.0, max(0.0, (t - a) / (b - a)))
        return 1.0 + (z - 1.0) * f


_ref_cache = {}


def ref_sharpness(zoom, still_png):
    """Sharpness of still.png scaled by `zoom` about its centre (bicubic), same crop. The ideal for that instant."""
    key = round(zoom, 4)
    if key in _ref_cache:
        return _ref_cache[key]
    sw = int(round(W * zoom / 2)) * 2
    sh = int(round(1080 * zoom / 2)) * 2
    vf = (f"scale={sw}:{sh}:flags=bicubic,crop=1920:1080:{(sw - 1920) // 2}:{(sh - 1080) // 2},format=gray,"
          f"crop={C_W}:{C_H}:{C_X}:{C_Y}")
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", still_png, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True, check=True).stdout
    tot = 0.0
    for r in range(C_H):
        row = out[r * C_W:(r + 1) * C_W]
        m = sum(row) / C_W
        tot += math.sqrt(sum((v - m) ** 2 for v in row) / C_W)
    _ref_cache[key] = tot / C_H
    return _ref_cache[key]


def analyse_frame(buf, t, model, still_png):
    idx, why, width = decode_band(buf)
    exp, phase = model.expected(t)
    row = {"t": round(t, 6), "phase": phase, "idx": idx, "why": why, "exp": exp,
           "err": (idx - exp) if (idx is not None and exp is not None) else None,
           "flash": flash_luma(buf) > 200, "luma": round(flash_luma(buf), 1), "stripW": round(width, 1)}
    if phase == "still":
        z = model.kb_zoom(t)
        s = sharpness(buf)
        r = ref_sharpness(z, still_png)
        row.update({"sharp": round(s, 1), "sharpRef": round(r, 1), "sharpRatio": round(s / r, 3), "kbZoom": round(z, 4)})
    return row


def summarise(rows):
    clip = [r for r in rows if r["phase"] == "clip"]
    still = [r for r in rows if r["phase"] == "still"]
    errs = [r["err"] for r in clip if r["err"] is not None]
    stale = backward = 0
    for a, b in zip(clip, clip[1:]):
        if a["idx"] is not None and b["idx"] is not None:
            if b["idx"] == a["idx"] and b["exp"] != a["exp"]:
                stale += 1
            if b["idx"] < a["idx"]:
                backward += 1
    out = {
        "clipFrames": len(clip),
        "decoded": len(errs),
        "blankOrUndecodable": len(clip) - len(errs),
        "undecodableReasons": sorted({r["why"] for r in clip if r["idx"] is None}),
        "exact": sum(1 for e in errs if e == 0),
        "off1": sum(1 for e in errs if abs(e) == 1),
        "offMoreThan1": sum(1 for e in errs if abs(e) > 1),
        "maxAbsErr": max((abs(e) for e in errs), default=None),
        "meanErr": round(sum(errs) / len(errs), 3) if errs else None,
        "staleRepeats": stale,
        "backwardSteps": backward,
        "flashFrames": [{"t": r["t"], "idx": r["idx"]} for r in clip if r["flash"]],
    }
    if still:
        ok = [r for r in still if r["idx"] == STILL_INDEX]
        ratios = [r["sharpRatio"] for r in still]
        out["still"] = {"frames": len(still), "visible": len(ok), "sharpRatioMin": min(ratios), "sharpRatioMean": round(sum(ratios) / len(ratios), 3)}
    return out


def audio_bursts(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    s = array.array("h")
    s.frombytes(raw[: len(raw) // 2 * 2])
    blk = SR // 1000
    env = []
    for i in range(0, len(s) - blk + 1, blk):
        seg = s[i:i + blk]
        env.append(math.sqrt(sum(v * v for v in seg) / blk) / 32768.0)
    db = [20 * math.log10(e) if e > 0 else -120.0 for e in env]
    top = max(db) if db else -120.0
    thr = max(-60.0, top - 30.0)
    bursts, i = [], 0
    while i < len(db):
        if db[i] >= thr:
            j = i
            gap = 0
            k = i
            while k < len(db) and gap <= 5:
                if db[k] >= thr:
                    j, gap = k, 0
                else:
                    gap += 1
                k += 1
            a, b = i * blk, (j + 1) * blk
            seg = s[a:b]
            pk = max(abs(v) for v in seg) or 1
            # frequency from hysteresis zero crossings (ignore codec noise near zero): sign flips between +-20% peak
            h, sign, flips = 0.2 * pk, 0, 0
            for v in seg:
                if v > h and sign <= 0:
                    flips += sign != 0
                    sign = 1
                elif v < -h and sign >= 0:
                    flips += sign != 0
                    sign = -1
            freq = flips / 2.0 / ((b - a) / SR)
            # onset refined to the sample: first sample in the first block above 10% of the burst peak
            first = next((n for n in range(a, b) if abs(s[n]) >= 0.1 * pk), a)
            bursts.append({"onsetMs": round(first * 1000.0 / SR, 2), "lengthMs": j - i + 1,
                           "peakDb": round(max(db[i:j + 1]), 1), "freqHz": round(freq)})
            i = j + 1
        else:
            i += 1
    return {"durationS": round(len(s) / SR, 3), "thresholdDb": round(thr, 1), "bursts": bursts,
            "beeps": [b for b in bursts if 800 <= b["freqHz"] <= 1200]}


def model_args(p):
    p.add_argument("--t0", type=float, required=True)
    p.add_argument("--ms", type=float, default=0.0)
    p.add_argument("--sf", type=float, required=True)
    p.add_argument("--dur", type=float, required=True)
    p.add_argument("--cf", type=float, default=30.0)
    p.add_argument("--still-from", type=float, default=None)
    p.add_argument("--kb-from", type=float, default=None)
    p.add_argument("--kb-to", type=float, default=None)
    p.add_argument("--kb-zoom", type=float, default=1.15)
    p.add_argument("--still-png", default=None)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    ps = sub.add_parser("source"); ps.add_argument("file"); ps.add_argument("--sf", type=float, required=True)
    pv = sub.add_parser("video"); pv.add_argument("file"); model_args(pv); pv.add_argument("--csv")
    pp = sub.add_parser("png"); pp.add_argument("--at", action="append", required=True); model_args(pp)
    pa = sub.add_parser("audio"); pa.add_argument("file")
    a = ap.parse_args()

    if a.cmd == "source":
        bad, flashes, n = [], [], 0
        for n, buf in enumerate(bands(a.file)):
            idx, why, _ = decode_band(buf)
            if idx != n:
                bad.append({"n": n, "idx": idx, "why": why})
            if flash_luma(buf) > 200:
                flashes.append(n)
        au = audio_bursts(a.file)
        ev = [round(e / a.sf * 1000, 2) for e in EVENTS]
        print(json.dumps({"frames": n + 1, "mismatched": bad[:10], "mismatchCount": len(bad), "flashFrames": flashes,
                          "eventMs": ev, "beeps": au["beeps"], "bursts": len(au["bursts"]),
                          "onsetMinusEventMs": [round(b["onsetMs"] - e, 2) for b, e in zip(au["beeps"], ev)]}, indent=1))
        return

    if a.cmd == "audio":
        print(json.dumps(audio_bursts(a.file), indent=1))
        return

    model = Model(a)
    if a.cmd == "video":
        rows = [analyse_frame(buf, n / a.cf, model, a.still_png) for n, buf in enumerate(bands(a.file))]
        if a.csv:
            keys = ["t", "phase", "idx", "exp", "err", "why", "flash", "luma", "stripW", "sharp", "sharpRef", "sharpRatio", "kbZoom"]
            with open(a.csv, "w") as f:
                f.write(",".join(keys) + "\n")
                for r in rows:
                    f.write(",".join("" if r.get(k) is None else str(r.get(k)) for k in keys) + "\n")
        print(json.dumps({"frames": len(rows), **summarise(rows)}, indent=1))
        return

    if a.cmd == "png":
        res = []
        for spec in a.at:
            t, path = spec.split("=", 1)
            t = float(t)
            buf = next(bands(path))
            res.append({"file": path.rsplit("/", 1)[-1], **analyse_frame(buf, t, model, a.still_png)})
        print(json.dumps(res, indent=1))
        return


if __name__ == "__main__":
    sys.exit(main())

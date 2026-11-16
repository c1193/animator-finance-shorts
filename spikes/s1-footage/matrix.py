#!/usr/bin/env python3
"""Prints the S1 route x capture-path matrix (markdown) from results/<variant>.json. Run: python3 -I matrix.py [dir]"""
import glob
import json
import os
import sys

d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "results")


def stills_cell(x):
    if not x:
        return "not run"
    if "error" in x:
        return "ERROR: " + x["error"].splitlines()[0][:80]
    clip = [s for s in x["stills"] if s["phase"] == "clip"]
    still = [s for s in x["stills"] if s["phase"] == "still"]
    errs = " ".join(f"{s['t']}s:{'blank' if s['idx'] is None else ('%+d' % s['err'])}" for s in clip)
    ok = all(s["err"] is not None and abs(s["err"]) <= 1 for s in clip)
    vis = sum(1 for s in still if s["idx"] == 1234)
    sharp = min((s.get("sharpRatio") or 0) for s in still) if still else None
    return f"{'PASS' if ok else 'FAIL'} ({errs}); still {vis}/{len(still)} sharp>={sharp}"


def render_cell(x):
    if not x:
        return "not run"
    if "error" in x:
        return "ERROR: " + x["error"].splitlines()[0][:80]
    r = x["decode"]
    ok = r["offMoreThan1"] == 0 and r["blankOrUndecodable"] == 0
    fl = ",".join(str(f["idx"]) for f in r["flashFrames"])
    st = r.get("still", {})
    return (f"{'PASS' if ok else 'FAIL'} exact {r['exact']}/{r['clipFrames']}, off1 {r['off1']}, off>1 {r['offMoreThan1']}, "
            f"blank {r['blankOrUndecodable']}, stale {r['staleRepeats']}, maxErr {r['maxAbsErr']}; flashes [{fl}]; "
            f"still {st.get('visible')}/{st.get('frames')} sharp>={st.get('sharpRatioMin')}; {x['seconds']} s wall")


print("| variant | render (every frame) | snapshot 7.3/1.1/4.6 + still | anim check path 7.3/1.1/4.6 + still |")
print("|---|---|---|---|")
for f in sorted(glob.glob(os.path.join(d, "*.json"))):
    j = json.load(open(f))
    if "variant" not in j or not any(k in j for k in ("render", "snap", "check")) or "media" in j and "times" not in j:
        continue
    print(f"| {j['variant']['name']} | {render_cell(j.get('render'))} | {stills_cell(j.get('snap'))} | {stills_cell(j.get('check'))} |")

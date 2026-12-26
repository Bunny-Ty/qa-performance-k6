"""Build report/index.html from k6 summary files and step outcomes."""
import json
import os
import sys
from pathlib import Path

# key, title, subtitle, p95 limit in ms, environment variable with the step outcome
TESTS = [
    ("smoke", "Smoke", "1 user · 1 min", 500, "SMOKE"),
    ("load-browse", "Load: browse and search", "14 users · 8 min", 500, "BROWSE"),
    ("load-checkout", "Load: cart and checkout", "6 users · 8 min", 800, "CHECKOUT"),
]
LABELS = {"success": ("ok", "✓ Passed"), "failure": ("bad", "✗ Failed")}

CSS = """
:root{color-scheme:light dark;--bg:#f5f6fa;--card:#fff;--tx:#1c2030;--mu:#667085;--ln:#e4e7ee;--ac:#5b4bd6;--ok:#137a45;--okbg:#e3f6ec;--bad:#b42318;--badbg:#fde8e6}
@media(prefers-color-scheme:dark){:root{--bg:#10131a;--card:#191e28;--tx:#e8eaf0;--mu:#9aa3b5;--ln:#2a3140;--ac:#a79bff;--ok:#6fdc9f;--okbg:#153224;--bad:#ff9d94;--badbg:#3a1b19}}
body{margin:0;background:var(--bg);color:var(--tx);font-family:system-ui,sans-serif}main{max-width:46rem;margin:auto;padding:2rem 1rem}
h1{margin:0 0 .3rem;font-size:1.6rem}h2{margin:0;font-size:1.1rem}p,dt,small{color:var(--mu)}
section{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:1.1rem 1.3rem;margin-top:1rem}
header{display:flex;justify-content:space-between;gap:1rem;align-items:center;flex-wrap:wrap}
.tag{border-radius:99px;padding:.2rem .7rem;font-weight:600;border:1px solid var(--ln)}
.ok{background:var(--okbg);color:var(--ok)}.bad{background:var(--badbg);color:var(--bad)}
.sub{margin:.2rem 0 .8rem}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.8rem;margin:0 0 .8rem}
dt{font-size:.85rem}dd{margin:0;font-size:1.5rem;font-weight:700}a{color:var(--ac)}
"""


def metrics(key):
    """Return p95, error rate and check rate as text, or dashes if the test did not run."""
    path = Path("summary") / f"{key}.json"
    if not path.is_file():
        return "–", "–", "–"
    data = json.loads(path.read_text(encoding="utf-8"))["metrics"]
    return (
        f"{data['http_req_duration']['p(95)']:.0f} ms",
        f"{data['http_req_failed']['value'] * 100:.2f}%",
        f"{data['checks']['value'] * 100:.2f}%",
    )


def card(key, title, subtitle, limit, variable):
    style, label = LABELS.get(os.environ.get(variable), ("", "Not run"))
    p95, errors, checks = metrics(key)
    link = ""
    if Path("report", f"{key}.html").is_file():
        link = f'<a href="{key}.html">Open full report →</a>'
    return (
        f'<section><header><h2>{title}</h2><span class="tag {style}">{label}</span></header>'
        f'<p class="sub">{subtitle}</p><dl>'
        f"<div><dt>p95 response time</dt><dd>{p95}</dd><small>limit {limit} ms</small></div>"
        f"<div><dt>Error rate</dt><dd>{errors}</dd></div>"
        f"<div><dt>Checks</dt><dd>{checks}</dd></div>"
        f"</dl>{link}</section>"
    )


def main():
    if not Path("report").is_dir():
        sys.exit(0)
    run = os.environ.get("GITHUB_RUN_NUMBER", "local")
    cards = "".join(card(*test) for test in TESTS)
    page = (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        f"<title>Toolshop performance test report</title><style>{CSS}</style></head>"
        "<body><main><h1>Toolshop performance test report</h1>"
        f"<p>Run #{run} on a GitHub Actions runner. Results do not represent production performance.</p>"
        f"{cards}</main></body></html>"
    )
    Path("report", "index.html").write_text(page, encoding="utf-8")
    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a", encoding="utf-8") as handle:
            handle.write("exists=true\n")


if __name__ == "__main__":
    main()

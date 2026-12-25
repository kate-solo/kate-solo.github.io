"""Builds index.html from projects.json. Run: python3 build.py   (--check: fail if index.html is out of date)"""
import json
import sys
from html import escape
from itertools import count
from pathlib import Path
from string import Template

ROOT = Path(__file__).parent
COLOURS = 6
# shown in this order; a field without a finished project stays off the page
TOOLS = ["SQL", "Power BI", "Python", "Tableau"]
SUBJECTS = ["Finance and banking", "Customers"]


def report(p):
    """The real dashboard pages side by side, for the projects that have them."""
    if "report" not in p:
        return ""
    pages, tool, name = p["report"]["pages"], p["report"]["tool"], escape(p["name"])
    width = p["report"].get("width", 2000)
    tabs = "".join(f'<button class="chip" type="button" aria-pressed="{str(n == 0).lower()}">{escape(page["name"])}</button>' for n, page in enumerate(pages))
    slides = ""
    for n, page in enumerate(pages, 1):
        picture = f"reports/{p['report']['picture']}-{n}"
        slides += f'''
          <li><a href="{picture}-2000.webp"><img src="{picture}-1000.webp" srcset="{picture}-1000.webp 1000w, {picture}-2000.webp {width}w" sizes="(max-width: 90rem) 84vw, 1168px" alt="{tool} page “{escape(page["name"])}”: {escape(page["says"])}" width="{width}" height="{round(width * 0.561)}" loading="lazy"></a></li>'''
    return f"""
      <div class="report" role="group" aria-label="{tool} pages: {name}">
        <div class="report__bar"><div class="chips" hidden>{tabs}</div><a href="{escape(p["url"])}#{p["report"]["at"]}">Get the {tool} file<span class="sr">: {name}</span></a></div>
        <ul class="report__track">{slides}
        </ul>
      </div>"""


def project(p, colour):
    kind = "band" if p.get("wide") else "tile"
    return f"""  <article class="{kind} tone-{colour}" data-fields="{escape("|".join(p["fields"]))}">
    <div class="{kind}__in">
      <div class="band__text">
        <h3>{escape(p["name"])}</h3>
        <p class="lead">{escape(p["problem"])}</p>
        <p class="result"><strong>{escape(p["result"])}</strong> {escape(p["means"])}</p>
        <p class="note">{escape(p["note"])}</p>
        <p class="note">Made with {escape(", ".join(p["tools"]))}.</p>
        <a class="btn btn--primary" href="{escape(p["url"])}">{escape(p.get("link", "See the code"))}<span class="sr">: {escape(p["name"])}</span></a>
      </div>
      <div class="scene" data-scene="{p["scene"]}" role="img" aria-label="{escape(p["scene_text"])}"><img src="posters/{p["scene"]}.webp" alt="" width="1200" height="800" loading="lazy"></div>{report(p)}
    </div>
  </article>"""


def group(projects, colours):
    cards = [(p, project(p, next(colours) % COLOURS + 1)) for p in projects]
    wide = "\n".join(html for p, html in cards if p.get("wide"))
    tiles = "\n".join(html for p, html in cards if not p.get("wide"))
    return f'{wide}\n<div class="tiles">\n{tiles}\n</div>'


def tally(projects, fields):
    counts = [(f, sum(f in p["fields"] for p in projects)) for f in fields]
    return [(f, n) for f, n in counts if n]


def filters(projects):
    chips = [("All", len(projects))] + tally(projects, TOOLS + SUBJECTS)
    return "\n".join(
        f'      <button class="chip" type="button" data-show="{escape(f)}" aria-pressed="{str(f == "All").lower()}">{escape(f)} <span>{n}</span></button>'
        for f, n in chips
    )


def build():
    projects = json.loads((ROOT / "projects.json").read_text())
    everything = projects["main"] + projects["earlier"]
    unknown = {f for p in everything for f in p["fields"]} - set(TOOLS + SUBJECTS)
    if unknown:
        sys.exit(f"unknown field {unknown}")
    colours = count()
    return Template((ROOT / "src/template.html").read_text()).substitute(
        css=(ROOT / "src/style.css").read_text(),
        count=len(everything),
        tally="\n".join(f'        <li><a href="#projects" data-show="{escape(f)}"><strong>{n}</strong> {escape(f)}</a></li>' for f, n in tally(everything, TOOLS)),
        filters=filters(everything),
        main=group(projects["main"], colours),
        earlier=group(projects["earlier"], colours),
    )


if __name__ == "__main__":
    out = ROOT / "index.html"
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text() == build() else "index.html is out of date: run python3 build.py")
    out.write_text(build())

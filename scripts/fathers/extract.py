"""Extract Church Fathers works from CCEL's ThML files into JSON.

Source: the Ante-Nicene Fathers (ed. Roberts, Donaldson, Coxe, 1885–1887),
as published by the Christian Classics Ethereal Library, which marks each
volume "Public Domain" (<DC.Rights>). Download the volumes first, e.g.

    curl -L -o anf01.xml https://ccel.org/ccel/schaff/anf01.xml
    curl -L -o npnf111.xml https://ccel.org/ccel/schaff/npnf111.xml

then run, from anywhere:

    python3 -I scripts/fathers/extract.py <dir with the volumes> [--only=slug,slug] > fathers.json

Footnotes, editors' introductions and page markers are dropped; the
translators' own [bracketed] insertions are kept. Each work becomes an ordered
list of sections (its chapters), each a list of plain-text paragraphs.

To add a work, add an entry to WORKS below and re-run, then regenerate the
library file with scripts/fathers/to_bundle.py.
"""

import json
import re
import sys
import xml.etree.ElementTree as ET

# Each work: where it is, and how its sections are cut.
#   ids     – the divs holding the text, in reading order
#   mode    – "chapters": one section per child div
#             "subchapters": split each child div at its "Chap. N." headings
#             "first_paragraph": as "chapters", but only each chapter's first
#                                paragraph (Ignatius: shorter recension)
WORKS = [
    {
        "slug": "didache", "vol": "anf07", "ids": ["viii.iii"], "mode": "chapters",
        "skip_titles": ["Elucidations"],
    },
    {"slug": "diognetus", "vol": "anf01", "ids": ["iii.ii"], "mode": "chapters"},
    {"slug": "polycarp-philippians", "vol": "anf01", "ids": ["iv.ii"], "mode": "chapters"},
    {"slug": "martyrdom-of-polycarp", "vol": "anf01", "ids": ["iv.iv"], "mode": "chapters"},
    {
        # The seven letters in the shorter (Greek) recension. CCEL prints each
        # chapter as the shorter text followed by the longer; three chapters
        # exist in one form only and are listed explicitly.
        "slug": "ignatius", "vol": "anf01",
        "ids": ["v.ii", "v.iii", "v.iv", "v.v", "v.vi", "v.vii", "v.viii"],
        "mode": "first_paragraph",
        "letter_titles": {
            "v.ii": "To the Ephesians", "v.iii": "To the Magnesians", "v.iv": "To the Trallians",
            "v.v": "To the Romans", "v.vi": "To the Philadelphians", "v.vii": "To the Smyrnaeans",
            "v.viii": "To Polycarp",
        },
        # v.ii.xxi is the longer recension's own chapter XX; leave it out.
        "skip_ids": ["v.ii.xxi"],
    },
    {"slug": "1-clement", "vol": "anf01", "ids": ["ii.ii"], "mode": "chapters"},
    {"slug": "barnabas", "vol": "anf01", "ids": ["vi.ii"], "mode": "chapters"},
    {"slug": "hermas", "vol": "anf02", "ids": ["ii.ii", "ii.iii", "ii.iv"], "mode": "subchapters"},
    {"slug": "papias", "vol": "anf01", "ids": ["vii.ii"], "mode": "chapters"},
    # St Justin Martyr
    {"slug": "justin-first-apology", "vol": "anf01", "ids": ["viii.ii"], "mode": "chapters"},
    {"slug": "justin-second-apology", "vol": "anf01", "ids": ["viii.iii"], "mode": "chapters"},
    {"slug": "justin-dialogue-trypho", "vol": "anf01", "ids": ["viii.iv"], "mode": "chapters"},
    {"slug": "justin-discourse-greeks", "vol": "anf01", "ids": ["viii.v"], "mode": "chapters"},
    {"slug": "justin-hortatory-address", "vol": "anf01", "ids": ["viii.vi"], "mode": "chapters"},
    {"slug": "justin-sole-government", "vol": "anf01", "ids": ["viii.vii"], "mode": "chapters"},
    {"slug": "justin-resurrection", "vol": "anf01", "ids": ["viii.viii"], "mode": "chapters"},
    {"slug": "martyrdom-of-justin", "vol": "anf01", "ids": ["viii.xi"], "mode": "chapters"},
    # St Irenaeus of Lyons, Against Heresies
    {"slug": "irenaeus-against-heresies-1", "vol": "anf01", "ids": ["ix.ii"], "mode": "chapters"},
    {"slug": "irenaeus-against-heresies-2", "vol": "anf01", "ids": ["ix.iii"], "mode": "chapters"},
    {"slug": "irenaeus-against-heresies-3", "vol": "anf01", "ids": ["ix.iv"], "mode": "chapters"},
    {"slug": "irenaeus-against-heresies-4", "vol": "anf01", "ids": ["ix.vi"], "mode": "chapters"},
    {"slug": "irenaeus-against-heresies-5", "vol": "anf01", "ids": ["ix.vii"], "mode": "chapters"},
    # St John Chrysostom (Nicene and Post-Nicene Fathers, First Series)
    {
        "slug": "chrysostom-romans", "vol": "npnf111", "ids": ["vii"], "mode": "chapters",
        # The Oxford translator's preface; Chrysostom's own Argument is kept.
        "skip_titles": ["Preface to Homilies on Romans."],
        # Headings printed again at the top of each homily (the chapter title
        # has them): the title page, "Homily I.", the verse reference.
        "drop_lead": [
            r"^Homily [IVXLC]+\.$", r"^Rom\. [IVXLC]+\. [\d,\s\-–]+\.?$",
        ],
        # The Argument begins with the volume's title page: drop up to its heading.
        "drop_until": r"^The Argument\.$",
    },
    # Eusebius of Caesarea (Nicene and Post-Nicene Fathers, Second Series)
    {
        # St Athanasius, Against the Heathen (Contra Gentes, tr. Robertson):
        # 47 sections in three parts, numbered straight through as in the
        # edition and its LibriVox recording.
        "slug": "athanasius-contra-gentes", "vol": "npnf204", "ids": ["vi.ii.i", "vi.ii.ii", "vi.ii.iii"],
        "mode": "chapters", "number_titles": "Section", "continue_numbers": True,
        "letter_titles": {"vi.ii.i": "Part I", "vi.ii.ii": "Part II", "vi.ii.iii": "Part III"},
        "drop_lead": [r"^Against the Heathen\.$", r"^—+$", r"^Part [IV]+\.$", r"^§\s*\d+\."],
    },
    {
        # St Athanasius, On the Incarnation of the Word (tr. Robertson): 57
        # sections, titled "Section 1. Introductory—…" from the editor's
        # summary, as its LibriVox recording counts them.
        "slug": "athanasius-incarnation", "vol": "npnf204", "ids": ["vii.ii"], "mode": "chapters",
        "number_titles": "Section",
        "drop_lead": [r"^On the Incarnation of the Word\.$", r"^—+$", r"^§\s*\d+\."],
    },
    {
        # The Church History, Books I–X, with the Martyrs of Palestine after
        # Book VIII as in the edition (and in its LibriVox recording). Each
        # chapter is titled "Book II · Chapter 5. …", a book's opening
        # "Introduction" keeps that name.
        "slug": "eusebius-church-history", "vol": "npnf201", "mode": "numbered",
        "ids": ["iii.vi", "iii.vii", "iii.viii", "iii.ix", "iii.x", "iii.xi", "iii.xii", "iii.xiii", "iii.xiv", "iii.xv", "iii.xvi"],
        "group_titles": {
            "iii.vi": "Book I", "iii.vii": "Book II", "iii.viii": "Book III", "iii.ix": "Book IV", "iii.x": "Book V",
            "iii.xi": "Book VI", "iii.xii": "Book VII", "iii.xiii": "Book VIII", "iii.xiv": "Martyrs of Palestine",
            "iii.xv": "Book IX", "iii.xvi": "Book X",
        },
        # Headings printed again at the top of chapters (the title has them).
        "drop_lead": [
            r"^The Church History of Eusebius\.$", r"^—+$", r"^Book [IVX]+\.$", r"^Introduction\.$",
            r"^Martyrs of Palestine\.$", r"^Chapter [IVXLC]+\.\s*(—.*)?$",
        ],
    },
]


def text_of(el):
    """Text of an element without its footnotes; whitespace collapsed."""
    out = []

    def rec(e):
        if e.tag == "note":
            if e.tail:
                out.append(e.tail)
            return
        if e.text:
            out.append(e.text)
        for c in e:
            rec(c)
        if e.tail:
            out.append(e.tail)

    if el.text:
        out.append(el.text)
    for c in el:
        rec(c)
    t = " ".join(" ".join(out).split())
    # Spacing left where a footnote anchor sat: "word ." -> "word."
    return re.sub(r"\s+([,.;:!?’”)\]])", r"\1", t)


def clean_title(t):
    t = " ".join(t.split())
    return re.sub(r"\s*—\s*", "—", t)


def paragraphs(el):
    return [p for p in (text_of(c) for c in el if c.tag == "p") if p]


def is_div(e):
    return e.tag.startswith("div") and e.tag[3:].isdigit()


def extract(work, roots):
    root = roots[work["vol"]]
    ids = {e.get("id"): e for e in root.iter() if e.get("id")}
    sections = []
    number = 0
    for div_id in work["ids"]:
        parent = ids[div_id]
        prefix = work.get("letter_titles", {}).get(div_id)
        group = work.get("group_titles", {}).get(div_id)
        if not work.get("continue_numbers"):
            number = 0
        for ch in (c for c in parent if is_div(c)):
            title = clean_title(ch.get("title", ""))
            if ch.get("id") in work.get("skip_ids", []) or title in work.get("skip_titles", []):
                continue
            if work["mode"] == "subchapters":
                # Hermas: "Vision First…", then "Chap. I.", "Chap. II." headings.
                head = clean_title(title.split(".")[0])
                current = None
                for c in ch:
                    tag_text = text_of(c) if c.tag in ("h4", "h5") else ""
                    m = re.match(r"Chap\.\s*([IVXLC]+)\.?", tag_text)
                    if m:
                        current = {"title": f"{head} · Chapter {m.group(1)}", "paragraphs": []}
                        sections.append(current)
                    elif c.tag == "p":
                        if current is None:
                            current = {"title": head, "paragraphs": []}
                            sections.append(current)
                        p = text_of(c)
                        if p:
                            current["paragraphs"].append(p)
                continue
            if work["mode"] == "numbered":
                # Chapters counted within their book; an opening introduction
                # is not numbered.
                if title.rstrip(".").lower() == "introduction":
                    title = f"{group} · Introduction"
                else:
                    number += 1
                    name = re.sub(r"^Chapter [IVXLC]+\.?\s*", "", title)
                    title = f"{group} · Chapter {number}" + (f". {name}" if name else "")
            if work.get("number_titles"):
                number += 1
                name = re.sub(r"^§\s*\d+\.\s*", "", title.replace("--", "—"))
                title = f"{work['number_titles']} {number}. {name}"
            paras = paragraphs(ch)
            until = work.get("drop_until")
            if until:
                hit = next((i for i, x in enumerate(paras[:20]) if re.match(until, x)), None)
                if hit is not None:
                    paras = paras[hit + 1:]
            lead = [re.compile(r, re.I) for r in work.get("drop_lead", [])]
            while paras and any(r.match(paras[0]) for r in lead):
                paras = paras[1:]
            if work["mode"] == "first_paragraph":
                paras = paras[:1]
            if prefix:
                title = f"{prefix} · {title}"
            sections.append({"title": title, "paragraphs": paras})
    sections = [s for s in sections if s["paragraphs"]]
    for s in sections:
        s["words"] = sum(len(p.split()) for p in s["paragraphs"])
    return sections


def main():
    src = sys.argv[1]
    # --only=slug,slug extracts just those works (and needs just their volumes).
    only_arg = next((a for a in sys.argv[2:] if a.startswith("--only=")), None)
    only = set(only_arg[len("--only="):].split(",")) if only_arg else None
    works = [w for w in WORKS if not only or w["slug"] in only]
    roots = {v: ET.parse(f"{src}/{v}.xml").getroot() for v in sorted({w["vol"] for w in works})}
    out = []
    for w in works:
        sections = extract(w, roots)
        out.append({"slug": w["slug"], "sections": sections, "words": sum(s["words"] for s in sections)})
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()

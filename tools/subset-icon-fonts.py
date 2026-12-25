"""Regenerate the checked-in Font Awesome subsets with FontTools[woff]."""

import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


root = Path(__file__).resolve().parents[1]
package = root / "node_modules/@fortawesome/fontawesome-free"
variables = (package / "scss/_variables.scss").read_text(encoding="utf-8")
catalog = dict(re.findall(r"\$var-([\w-]+):\s*\\([0-9a-f]+);", variables))
styles = root / "src/scss"
icons = (styles / "_icons.scss").read_text(encoding="utf-8")
output = styles / "icons"
output.mkdir(exist_ok=True)

for style, weight, family in (
    ("solid", 900, "Site Icons"),
    ("regular", 400, "Site Icons"),
    ("brands", 400, "Site Brand Icons"),
):
    names = re.search(rf"\${style}:\s*\(([^)]+)\);", icons)[1].split()
    glyphs = {int(catalog[name], 16) for name in names}
    font = TTFont(package / f"webfonts/fa-{style}-{weight}.woff2", recalcTimestamp=False)
    missing = glyphs - font.getBestCmap().keys()
    if missing:
        raise ValueError(f"{style} does not contain: {sorted(map(hex, missing))}")

    options = subset.Options()
    options.name_IDs = ["*"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=glyphs)
    subsetter.subset(font)

    for record in font["name"].names:
        if record.nameID in (1, 2, 3, 4, 6, 16, 17):
            label = style.title()
            postscript = f"{family.replace(' ', '')}-{label}"
            new_name = {
                1: family,
                2: label,
                3: postscript,
                4: f"{family} {label}",
                6: postscript,
                16: family,
                17: label,
            }[record.nameID]
            record.string = new_name.encode(record.getEncoding())

    font.save(output / f"{style}.woff2")

licenses = root / "public/licenses"
licenses.mkdir(exist_ok=True)
(licenses / "font-awesome.txt").write_bytes((package / "LICENSE.txt").read_bytes())

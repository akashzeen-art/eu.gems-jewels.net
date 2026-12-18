from pathlib import Path

root = Path(__file__).resolve().parents[1] / "src"
cdn = "https://gems.b-cdn.net/gems-and-jewels-logo.png"

replacements = [
    f"e => {{ e.target.src = '{cdn}' }}",
    f"(e) => {{ e.target.src = '{cdn}' }}",
    f"e => {{ e.target.src = \"{cdn}\" }}",
    f"(e) => {{ e.target.src = \"{cdn}\" }}",
]

files = [
    "pages/WishlistPage.jsx",
    "pages/ProductPage.jsx",
    "pages/CartPage.jsx",
    "components/Navbar.jsx",
    "components/CategoryListingPage.jsx",
]

for rel in files:
    p = root / rel
    t = p.read_text(encoding="utf-8")
    orig = t
    for old in replacements:
        t = t.replace(f"onError={{{old}}}", "{onError={onBrandLogoFallback}}".replace("{onError", "onError={").replace("}}", "}"))
        # simpler: replace the handler expression only when used as onError={...}
        t = t.replace(old, "onBrandLogoFallback")

    # CategoryListing multiline block
    old_block = """onError={e => {
                e.target.onerror = null
                e.target.src = '%s'
              }}""" % cdn
    # try without onerror=null variant from earlier read
    import re
    t2 = re.sub(
        r"onError=\{e\s*=>\s*\{[^}]*e\.target\.src\s*=\s*['\"]" + re.escape(cdn) + r"['\"][^}]*\}\}",
        "onError={onBrandLogoFallback}",
        t,
        flags=re.DOTALL,
    )
    t = t2

    if "onBrandLogoFallback" in t and "from '../data/brand'" not in t and 'from "../data/brand"' not in t:
        # Prefer named import merge if BRAND already imported — none do.
        t = "import { onBrandLogoFallback } from '../data/brand'\n" + t

    if t != orig:
        p.write_text(t, encoding="utf-8", newline="\n")
        print("updated", rel)
    else:
        print("unchanged", rel)

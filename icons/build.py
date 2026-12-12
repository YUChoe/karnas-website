"""사이트 아이콘(K, 세리프)을 SVG 에서 PNG·ICO 로 내보낸다.

원본은 이 폴더의 SVG 네 벌이다. 글자는 외곽선 path 라 글꼴 파일이 필요 없다.
- k-serif.svg, k-serif-small.svg: 랜딩·계정·경매장(public/)
- k-serif-admin.svg, k-serif-admin-small.svg: 관리 화면(public/admin/). 초록 판을 붉은 판으로 바꾼 변형

48px 이하는 -small.svg(테두리·보석·그라디언트 없이 글자를 키운 벌), 그보다 크면 큰 벌을
그 크기로 바로 그린다(큰 그림을 줄이지 않는다).

글꼴: K 외곽선은 Berkshire Swash 에서 땄다.
(c) 2012 Brian J. Bonislawsky DBA Astigmatic, Reserved Font Name "Berkshire Swash".
SIL Open Font License 1.1. 받는 곳: https://github.com/google/fonts/tree/main/ofl/berkshireswash

사용법: python icons/build.py   (저장소 루트에서)
필요: pip install resvg-py pillow
"""
from __future__ import annotations

import io
from pathlib import Path

import resvg_py
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"
TARGETS = [("k-serif", ROOT / "public"), ("k-serif-admin", ROOT / "public" / "admin")]
ICO_SIZES = [16, 32, 48]
SMALL_MAX = 48
# apple-touch-icon 은 불투명 정사각이어야 한다(iOS 가 모서리를 깎는다). 판의 둥근 모서리를 없앤다
PLATE = '<rect x="8" y="8" width="496" height="496" rx="92"'
PLATE_FULL = '<rect x="0" y="0" width="512" height="512"'


def render(svg: str, size: int) -> Image.Image:
    data = resvg_py.svg_to_bytes(svg_string=svg, width=size, height=size)
    return Image.open(io.BytesIO(bytes(data))).convert("RGBA")


def build(name: str, out: Path) -> None:
    small = (ICONS / f"{name}-small.svg").read_text(encoding="utf-8")
    large = (ICONS / f"{name}.svg").read_text(encoding="utf-8")
    assert PLATE in large, f"{name}.svg: 판 rect 를 찾지 못함"

    frames = [render(small if s <= SMALL_MAX else large, s) for s in ICO_SIZES]
    # append_images 를 주면 Pillow 가 같은 크기 프레임을 줄이지 않고 그대로 넣는다
    frames[-1].save(out / "favicon.ico", sizes=[(s, s) for s in ICO_SIZES], append_images=frames[:-1])
    (out / "favicon.svg").write_text(small, encoding="utf-8", newline="\n")
    render(large.replace(PLATE, PLATE_FULL), 180).convert("RGB").save(out / "apple-touch-icon.png", optimize=True)
    for s in (192, 512):
        render(large, s).save(out / f"icon-{s}.png", optimize=True)


if __name__ == "__main__":
    for name, out in TARGETS:
        build(name, out)
        print(f"{name} -> {out.relative_to(ROOT)}")

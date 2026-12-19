"""
Appends a 'Full Cafe v2 Modules' page into the existing caffeine-design.figcraft
showing the upgraded sections: Best Seller, Visit/Maps/Facilities, Ambience Gallery,
Reservasi & Bulk Order, Promo & Loyalty Stamp Card, and Google Reviews Slot.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "public" / "images"
OUT_SCRIPT = ROOT / "design" / "caffeine_v2_script.json"

ESPRESSO = "#1B0F06"
ESPRESSO_DEEP = "#140A03"
CREAM = "#EFE2CB"
CARAMEL = "#D8AD83"
SAND = "#C9B199"
MILK = "#FBF6EE"
MILK_MUTED = "#DACBB7"
INK = "#160C05"
ROAST_SOFT = "#4E3320"
HAIRLINE_LIGHT = "#786C5D"
HAIRLINE_DARK = "#5C4330"

DISPLAY = "Playfair Display"
BODY = "Source Serif 4"


def r(x, y, w, h, fill, name="Rect", stroke=None, sw=1):
    props = {"fills": [fill] if fill else []}
    if stroke:
        props["strokes"] = [stroke]
        props["strokeWeight"] = sw
    return {"type": "rectangle", "name": name, "x": x, "y": y, "width": w, "height": h, "props": props}


def t(chars, x, y, size, color=INK, font=BODY, weight=400, w=None, align="left", name=None):
    props = {
        "fontFamily": font,
        "fontSize": size,
        "fontWeight": weight,
        "fills": [color],
        "textAlign": align,
    }
    node = {"type": "text", "name": name or chars[:24], "x": x, "y": y, "text": chars, "props": props}
    if w is not None:
        node["width"] = w
        node["props"]["textAutoResize"] = "height"
    return node


def main():
    children = [
        # Top Header Band
        r(0, 0, 1440, 120, ESPRESSO, "V2 Header"),
        t("Caffeine v2: Full Coffee Shop Modules", 80, 34, 42, MILK, DISPLAY, 700, name="V2 Title"),
        t("Fasilitas WFC, Google Maps, Jam Operasional Live, Galeri Ambience, Reservasi, Bulk Order, Promo & Loyalty Stamp.", 80, 86, 15, MILK_MUTED, BODY, 400, name="V2 Sub"),

        # 1. Highlight Best Seller Strip (Caramel)
        r(0, 120, 1440, 340, CARAMEL, "Best Seller Band"),
        t("Highlight Best Seller (4 Menu Andalan)", 80, 152, 34, INK, DISPLAY, 700, name="Best Title"),
        *[
            el
            for idx, (nm, pr, gp) in enumerate([
                ("Cappuccino", "Rp 34.000", "Kopi"),
                ("Iced Caramel Latte", "Rp 36.000", "Kopi"),
                ("Ceremonial Matcha", "Rp 38.000", "Non-Kopi"),
                ("Butter Croissant", "Rp 28.000", "Makanan"),
            ])
            for el in [
                r(80 + idx * 324, 214, 300, 212, CREAM, f"Best {nm}", HAIRLINE_DARK),
                r(80 + idx * 324, 214, 300, 120, ESPRESSO, f"Best Img {nm}"),
                t(gp, 96 + idx * 324, 346, 12, ROAST_SOFT, BODY, 600),
                t(nm, 96 + idx * 324, 366, 20, INK, DISPLAY, 700),
                t(pr, 96 + idx * 324, 396, 14, INK, BODY, 600),
            ]
        ],

        # 2. Fasilitas WFC + Maps + Hours (Cream)
        r(0, 460, 1440, 620, CREAM, "Visit Band"),
        t("Kunjungi Kedai & Fasilitas WFC", 80, 496, 38, INK, DISPLAY, 700),
        r(1080, 494, 280, 64, ESPRESSO, "Status Box"),
        t("Buka Sekarang (Live WIB)", 1096, 514, 15, MILK, DISPLAY, 700, w=248, align="center"),
        *[
            el
            for idx, label in enumerate([
                "Wi-Fi Cepat", "Stopkontak", "Area Smoking & AC",
                "Musala Bersih", "Area Parkir", "Ruang Meeting",
            ])
            for el in [
                r(80 + (idx % 3) * 426, 586 + (idx // 3) * 86, 426, 86, CREAM, f"Fac {label}", HAIRLINE_DARK),
                t(label, 102 + (idx % 3) * 426, 616 + (idx // 3) * 86, 19, INK, DISPLAY, 700),
            ]
        ],
        r(80, 790, 780, 250, MILK, "Maps Card", INK),
        r(80, 790, 780, 192, SAND, "Maps Embed Placeholder"),
        t("Google Maps Embed + Navigasi", 80, 874, 20, INK, DISPLAY, 700, w=780, align="center"),
        t("[ALAMAT LENGKAP KEDAI, KOTA]", 100, 998, 14, INK, BODY, 500),
        r(628, 992, 214, 38, ESPRESSO, "Open Maps CTA"),
        t("Buka di Google Maps →", 628, 1002, 13, MILK, BODY, 600, w=214, align="center"),
        r(888, 790, 472, 250, ESPRESSO, "Hours Panel"),
        t("Jam Operasional Harian", 914, 816, 22, MILK, DISPLAY, 700),
        t("Senin - Kamis: 08:00 - 22:00 WIB\nJumat: 08:00 - 23:00 WIB\nSabtu: 09:00 - 23:00 WIB\nMinggu: 09:00 - 22:00 WIB", 914, 864, 15, MILK_MUTED, BODY, 400, w=416),

        # 3. Ambience Gallery (Espresso)
        r(0, 1080, 1440, 380, ESPRESSO, "Gallery Band"),
        t("Galeri Ambience (Indoor / Outdoor / Bar + Lightbox)", 80, 1114, 36, MILK, DISPLAY, 700),
        r(80, 1178, 520, 240, ESPRESSO_DEEP, "Gal Photo 1", HAIRLINE_LIGHT),
        r(620, 1178, 360, 240, ESPRESSO_DEEP, "Gal Photo 2", HAIRLINE_LIGHT),
        r(1000, 1178, 360, 240, ESPRESSO_DEEP, "Gal Photo 3", HAIRLINE_LIGHT),

        # 4. Reservasi + Bulk Order + Promo + Loyalty (Cream + Espresso split)
        r(0, 1460, 1440, 460, CREAM, "Booking Band"),
        t("Reservasi Meja / Meeting & Bulk Order Literan", 80, 1496, 36, INK, DISPLAY, 700),
        r(80, 1564, 620, 310, MILK, "Reservasi Card", INK),
        t("Form Reservasi Meja & Ruang Meeting", 110, 1592, 22, INK, DISPLAY, 700),
        t("Area: Indoor AC / Outdoor / Ruang Meeting\nTanggal, Jam (WIB), Jumlah Tamu, Nama, No. WA\nSimpan riwayat draft booking lokal.", 110, 1640, 15, ROAST_SOFT, BODY, 400, w=560),
        r(740, 1564, 620, 310, MILK, "Bulk Card", INK),
        t("Kalkulator Bulk Order & Katering", 770, 1592, 22, INK, DISPLAY, 700),
        t("Paket: Literan 1L / Party Box 2L / Event Barista\nPilihan susu (Fresh / Oat / Soy), estimasi harga otomatis.", 770, 1640, 15, ROAST_SOFT, BODY, 400, w=560),

        # 5. Promo + Delivery + Loyalty + Google Reviews Slot
        r(0, 1920, 1440, 360, ESPRESSO, "Promo Band"),
        t("Promo, Delivery & Kartu Stamp Digital", 80, 1956, 34, MILK, DISPLAY, 700),
        r(80, 2020, 740, 120, ESPRESSO_DEEP, "Promo Card", HAIRLINE_LIGHT),
        t("Bundle Pagi & Paket Literan + GoFood / GrabFood / ShopeeFood", 108, 2056, 20, MILK, DISPLAY, 700),
        r(850, 2020, 510, 210, ESPRESSO_DEEP, "Loyalty Card", CARAMEL),
        t("Kartu Stamp Digital (0/8)", 880, 2048, 22, CARAMEL, DISPLAY, 700),
        t("Bertambah otomatis dari demo order pick-up.", 880, 2092, 14, MILK_MUTED, BODY, 400),
        r(1140, 2220, 220, 44, ESPRESSO_DEEP, "Floating WA", CARAMEL, 1.5),
        t("WhatsApp Cepat", 1140, 2232, 14, CREAM, BODY, 600, w=220, align="center"),
    ]

    cmds = [
        {"command": "page.add", "params": {"name": "Full Cafe v2 Modules"}},
        {
            "command": "node.create",
            "params": {
                "type": "frame",
                "name": "Caffeine Full Modules (1440)",
                "x": 0,
                "y": 0,
                "width": 1440,
                "height": 2280,
                "props": {"fills": [ESPRESSO]},
                "children": children,
            },
        },
        # Embed real gallery & best-seller photos into the new FigCraft page
        {"command": "image.place", "params": {"path": str(IMG_DIR / "drink-cappuccino.jpg"), "x": 80, "y": 214, "width": 300, "height": 120, "mode": "fill", "name": "Best Cappuccino Img"}},
        {"command": "image.place", "params": {"path": str(IMG_DIR / "drink-icedlatte.jpg"), "x": 404, "y": 214, "width": 300, "height": 120, "mode": "fill", "name": "Best Iced Latte Img"}},
        {"command": "image.place", "params": {"path": str(IMG_DIR / "drink-matcha.jpg"), "x": 728, "y": 214, "width": 300, "height": 120, "mode": "fill", "name": "Best Matcha Img"}},
        {"command": "image.place", "params": {"path": str(IMG_DIR / "food-croissant.jpg"), "x": 1052, "y": 214, "width": 300, "height": 120, "mode": "fill", "name": "Best Croissant Img"}},
        {"command": "image.place", "params": {"path": str(IMG_DIR / "ambience-bar.jpg"), "x": 80, "y": 1178, "width": 520, "height": 240, "mode": "fill", "name": "Ambience Bar Img"}},
        {"command": "image.place", "params": {"path": str(IMG_DIR / "ambience-indoor.jpg"), "x": 620, "y": 1178, "width": 360, "height": 240, "mode": "fill", "name": "Ambience Indoor Img"}},
        {"command": "image.place", "params": {"path": str(IMG_DIR / "ambience-outdoor.jpg"), "x": 1000, "y": 1178, "width": 360, "height": 240, "mode": "fill", "name": "Ambience Outdoor Img"}},
    ]

    OUT_SCRIPT.write_text(json.dumps(cmds, indent=2), encoding="utf-8")
    print(f"Wrote {len(cmds)} commands to {OUT_SCRIPT}")


if __name__ == "__main__":
    main()

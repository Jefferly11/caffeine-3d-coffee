"""
Generates a complete, editable FigCraft script (design/caffeine_script.json)
containing:
  - Variable collection "Caffeine Tokens" (brand & neutral colors)
  - Page 1: "Desktop 1440" (full editorial storefront matching Caffeine reference)
  - Page 2: "Mobile 390" (reflowed mobile layout)
  - Page 3: "Tokens & Components" (color palette, type scale, buttons)
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "public" / "images"
HERO_3D_IMG = ROOT / "design" / "hero-3d-capture.png"
OUT_SCRIPT = ROOT / "design" / "caffeine_script.json"

# Palette tokens (all verified WCAG AA+)
ESPRESSO = "#1B0F06"
ESPRESSO_DEEP = "#140A03"
ROAST_MID = "#3A2414"
ROAST_SOFT = "#4E3320"
CREAM = "#EFE2CB"
CARAMEL = "#D8AD83"
SAND = "#C9B199"
MILK = "#FBF6EE"
MILK_MUTED = "#DACBB7"
INK = "#160C05"
ACCENT_GOLD = "#E0A83C"
HAIRLINE_LIGHT = "#6E5A49"
HAIRLINE_DARK = "#5C4330"

DISPLAY_FONT = "Playfair Display"
BODY_FONT = "Source Serif 4"


def rect(x, y, w, h, fill, name="Rect", stroke=None, stroke_w=1, radius=0, rotation=0):
    props = {"fills": [fill] if fill else []}
    if stroke:
        props["strokes"] = [stroke]
        props["strokeWeight"] = stroke_w
    if radius:
        props["cornerRadius"] = radius
    if rotation:
        props["rotation"] = rotation
    return {
        "type": "rectangle",
        "name": name,
        "x": x,
        "y": y,
        "width": w,
        "height": h,
        "props": props,
    }


def ellipse(x, y, w, h, fill, name="Ellipse", stroke=None, stroke_w=1, opacity=1.0):
    props = {"fills": [fill] if fill else [], "opacity": opacity}
    if stroke:
        props["strokes"] = [stroke]
        props["strokeWeight"] = stroke_w
    return {
        "type": "ellipse",
        "name": name,
        "x": x,
        "y": y,
        "width": w,
        "height": h,
        "props": props,
    }


def text(
    chars,
    x,
    y,
    size,
    color=MILK,
    font=BODY_FONT,
    weight=400,
    w=None,
    align="left",
    line_height=None,
    name=None,
    opacity=1.0,
):
    props = {
        "fontFamily": font,
        "fontSize": size,
        "fontWeight": weight,
        "fills": [color],
        "textAlign": align,
        "opacity": opacity,
    }
    if line_height is not None:
        props["lineHeight"] = line_height
    node = {
        "type": "text",
        "name": name or chars[:24],
        "x": x,
        "y": y,
        "text": chars,
        "props": props,
    }
    if w is not None:
        node["width"] = w
        node["props"]["textAutoResize"] = "height"
    return node


def build_commands() -> list[dict]:
    cmds: list[dict] = []

    def add_cmd(command: str, params: dict):
        cmds.append({"command": command, "params": params})

    # 1. Design Token Variable Collection
    add_cmd("variable.createCollection", {"name": "Caffeine Tokens"})
    tokens = [
        ("color/espresso", ESPRESSO),
        ("color/cream", CREAM),
        ("color/caramel", CARAMEL),
        ("color/sand", SAND),
        ("color/milk", MILK),
        ("color/milk-muted", MILK_MUTED),
        ("color/ink", INK),
        ("color/accent-gold", ACCENT_GOLD),
    ]
    for name, hex_val in tokens:
        add_cmd(
            "variable.create",
            {
                "collection": "Caffeine Tokens",
                "name": name,
                "type": "color",
                "value": hex_val,
            },
        )

    # Rename default page to Desktop 1440
    add_cmd("page.rename", {"name": "Desktop 1440"})

    # ==========================================================
    # PAGE 1: DESKTOP 1440px (Editorial Storefront)
    # ==========================================================
    desk_h = 4680
    desk_children: list[dict] = [
        # --- BAND 1: HERO (Espresso 0..840) ---
        rect(0, 0, 1440, 840, ESPRESSO, name="Hero Background"),
        # Stacked watermark behind 3D cup
        text("Caffeine", 700, 145, 136, MILK, DISPLAY_FONT, 700, w=700, align="center", opacity=0.06, name="Watermark 1"),
        text("Caffeine", 700, 290, 136, MILK, DISPLAY_FONT, 700, w=700, align="center", opacity=0.06, name="Watermark 2"),
        text("Caffeine", 700, 435, 136, MILK, DISPLAY_FONT, 700, w=700, align="center", opacity=0.06, name="Watermark 3"),
        # Framed Editorial Navbar
        rect(110, 32, 1220, 64, ESPRESSO_DEEP, name="Navbar Frame", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Caffeine", 142, 46, 26, MILK, DISPLAY_FONT, 700, name="Brand Wordmark"),
        text("Home", 500, 54, 15, MILK, BODY_FONT, 500, name="Nav Home"),
        text("Menu", 610, 54, 15, MILK_MUTED, BODY_FONT, 400, name="Nav Menu"),
        text("About Us", 715, 54, 15, MILK_MUTED, BODY_FONT, 400, name="Nav About"),
        text("Roast Notes", 845, 54, 15, MILK_MUTED, BODY_FONT, 400, name="Nav Roast Notes"),
        text("Bag (0)", 1185, 54, 15, MILK, BODY_FONT, 500, name="Nav Bag"),
        rect(1262, 52, 1, 22, HAIRLINE_LIGHT, name="Nav Divider"),
        text("Search", 1276, 54, 14, MILK_MUTED, BODY_FONT, 400, name="Nav Search"),
        # Hero Left Copy
        text(
            "Discover The\nArt Of Perfect\nCoffee",
            110,
            195,
            72,
            MILK,
            DISPLAY_FONT,
            700,
            w=600,
            line_height=78,
            name="Hero Title",
        ),
        text(
            "Rich small-batch espresso, silky milk pours, and chilled seasonal blends. Rotate the 3D cup to inspect each roast finish before ordering from our house bar.",
            110,
            456,
            18,
            MILK_MUTED,
            BODY_FONT,
            400,
            w=500,
            line_height=29,
            name="Hero Subtitle",
        ),
        # Hero CTAs
        rect(110, 578, 198, 52, MILK, name="Hero CTA Primary"),
        text("Order Coffee  →", 110, 594, 16, INK, BODY_FONT, 600, w=198, align="center", name="Hero CTA Label"),
        rect(324, 578, 188, 52, None, name="Hero CTA Secondary", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("View Brew Guide", 324, 594, 16, MILK, BODY_FONT, 500, w=188, align="center", name="Hero Secondary Label"),
        # Hero honest metrics
        rect(110, 676, 460, 1, HAIRLINE_LIGHT, name="Metrics Hairline"),
        text("6", 110, 700, 32, MILK, DISPLAY_FONT, 600, name="Metric 1 Value"),
        text("House Drinks", 110, 744, 14, MILK_MUTED, BODY_FONT, 400, name="Metric 1 Label"),
        text("3", 270, 700, 32, MILK, DISPLAY_FONT, 600, name="Metric 2 Value"),
        text("Single Origins", 270, 744, 14, MILK_MUTED, BODY_FONT, 400, name="Metric 2 Label"),
        text("Hot & Iced", 425, 700, 30, MILK, DISPLAY_FONT, 600, name="Metric 3 Value"),
        text("3D Cup Views", 425, 744, 14, MILK_MUTED, BODY_FONT, 400, name="Metric 3 Label"),
        # 3D Cup Studio Placeholder Box + Controls Bar
        rect(755, 140, 575, 480, None, name="3D Cup Viewport Frame", stroke=HAIRLINE_LIGHT, stroke_w=1),
        rect(755, 628, 575, 142, ESPRESSO_DEEP, name="3D Controls Bar", stroke=HAIRLINE_LIGHT, stroke_w=1),
        rect(775, 646, 128, 44, CARAMEL, name="Cup Tab Active"),
        text("Cappuccino", 775, 659, 14, INK, BODY_FONT, 600, w=128, align="center", name="Cup Tab Label 1"),
        rect(911, 646, 128, 44, None, name="Cup Tab 2", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Espresso", 911, 659, 14, MILK_MUTED, BODY_FONT, 400, w=128, align="center", name="Cup Tab Label 2"),
        rect(1047, 646, 128, 44, None, name="Cup Tab 3", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Americano", 1047, 659, 14, MILK_MUTED, BODY_FONT, 400, w=128, align="center", name="Cup Tab Label 3"),
        rect(1183, 646, 128, 44, None, name="Cup Tab 4", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Iced Latte", 1183, 659, 14, MILK_MUTED, BODY_FONT, 400, w=128, align="center", name="Cup Tab Label 4"),
        text("Glaze:", 775, 709, 14, MILK_MUTED, BODY_FONT, 400, name="Glaze Label"),
        ellipse(830, 704, 28, 28, "#F4EDE1", name="Glaze Swatch Cream", stroke=ACCENT_GOLD, stroke_w=2),
        ellipse(868, 704, 28, 28, "#26170E", name="Glaze Swatch Espresso", stroke=HAIRLINE_LIGHT, stroke_w=1),
        ellipse(906, 704, 28, 28, "#C7AE94", name="Glaze Swatch Sandstone", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Velvet microfoam & tulip pour. Drag to orbit 360°, scroll to zoom.", 775, 740, 13, MILK_MUTED, BODY_FONT, 400, w=535, name="3D Caption"),

        # --- BAND 2: EDITORIAL STORIES (Cream 840..1920) ---
        rect(0, 840, 1440, 1080, CREAM, name="Stories Background"),
        ellipse(-140, 900, 520, 320, "#D9C7AA", name="Bean Motif Left", opacity=0.35),
        ellipse(1060, 1520, 560, 340, "#D9C7AA", name="Bean Motif Right", opacity=0.35),
        # Story 1 frame outline
        rect(108, 956, 540, 405, None, name="Story 1 Accent Outline", stroke=INK, stroke_w=1.5, rotation=-5),
        rect(124, 972, 540, 405, SAND, name="Story 1 Image Holder"),
        text("Coffee Heaven", 760, 1048, 52, INK, DISPLAY_FONT, 700, w=520, name="Story 1 Heading"),
        text(
            "We pull every shot from freshly rested lots roasted in small drums each week. Balanced extraction brings forward milk chocolate sweetness and toasted nut aroma without harsh bitterness.",
            760,
            1132,
            17,
            ROAST_SOFT,
            BODY_FONT,
            400,
            w=480,
            line_height=29,
            name="Story 1 Body",
        ),
        rect(760, 1265, 210, 52, ESPRESSO, name="Story 1 CTA"),
        text("See House Menu  →", 760, 1281, 16, MILK, BODY_FONT, 500, w=210, align="center", name="Story 1 CTA Label"),
        # Story 2 (reversed)
        text("Barista's Pour", 124, 1522, 52, INK, DISPLAY_FONT, 700, w=520, name="Story 2 Heading"),
        text(
            "Texture decides how a coffee feels on the palate. Steamed milk is stretched silky around sixty degrees for warm cups, while chilled drinks pour espresso straight over dense crystal ice.",
            124,
            1606,
            17,
            ROAST_SOFT,
            BODY_FONT,
            400,
            w=480,
            line_height=29,
            name="Story 2 Body",
        ),
        rect(124, 1739, 214, 52, ESPRESSO, name="Story 2 CTA"),
        text("Read Brew Ratios  →", 124, 1755, 16, MILK, BODY_FONT, 500, w=214, align="center", name="Story 2 CTA Label"),
        rect(770, 1440, 540, 405, None, name="Story 2 Accent Outline", stroke=INK, stroke_w=1.5, rotation=5),
        rect(754, 1456, 540, 405, SAND, name="Story 2 Image Holder"),

        # --- BAND 3: BEST SELLING ITEM (Caramel 1920..2860) ---
        rect(0, 1920, 1440, 940, CARAMEL, name="Menu Background"),
        text("Best Selling Item", 320, 2005, 52, INK, DISPLAY_FONT, 700, w=800, align="center", name="Menu Heading"),
        text(
            "Select a drink category below, inspect tasting notes or 3D previews, and add your preferred cup size directly to the pickup bag.",
            380,
            2082,
            17,
            ROAST_MID,
            BODY_FONT,
            400,
            w=680,
            align="center",
            line_height=27,
            name="Menu Subtitle",
        ),
        # Tabs
        text("All", 495, 2170, 17, INK, BODY_FONT, 600, name="Tab All"),
        rect(490, 2201, 34, 2.5, ESPRESSO, name="Tab Active Underline"),
        text("Black", 575, 2170, 17, ROAST_MID, BODY_FONT, 400, name="Tab Black"),
        text("Espresso", 665, 2170, 17, ROAST_MID, BODY_FONT, 400, name="Tab Espresso"),
        text("Latte", 785, 2170, 17, ROAST_MID, BODY_FONT, 400, name="Tab Latte"),
        text("Iced", 875, 2170, 17, ROAST_MID, BODY_FONT, 400, name="Tab Iced"),
        rect(420, 2203, 600, 1, HAIRLINE_DARK, name="Tabs Baseline"),
        # Carousel Arrows
        rect(628, 2762, 48, 48, SAND, name="Menu Arrow Prev", stroke=INK, stroke_w=1),
        text("←", 628, 2773, 18, INK, BODY_FONT, 600, w=48, align="center", name="Menu Arrow Prev Text"),
        text("1 / 2", 686, 2775, 15, INK, BODY_FONT, 500, w=68, align="center", name="Menu Page Indicator"),
        rect(764, 2762, 48, 48, ESPRESSO, name="Menu Arrow Next"),
        text("→", 764, 2773, 18, MILK, BODY_FONT, 600, w=48, align="center", name="Menu Arrow Next Text"),

        # --- BAND 4: ROAST & ORIGIN NOTES (Cream 2860..3560) ---
        rect(0, 2860, 1440, 700, CREAM, name="Roast Notes Background"),
        ellipse(400, 3360, 640, 310, "#D9C7AA", name="Bean Motif Center", opacity=0.32),
        text("Roast & Origin Notes", 320, 2945, 50, INK, DISPLAY_FONT, 700, w=800, align="center", name="Roast Notes Heading"),
        rect(226, 3235, 48, 48, SAND, name="Roast Prev", stroke=INK, stroke_w=1),
        text("←", 226, 3246, 18, INK, BODY_FONT, 600, w=48, align="center", name="Roast Prev Text"),
        rect(1166, 3235, 48, 48, ESPRESSO, name="Roast Next"),
        text("→", 1166, 3246, 18, MILK, BODY_FONT, 600, w=48, align="center", name="Roast Next Text"),
        rect(320, 3090, 800, 335, ESPRESSO, name="Roast Note Card"),
        ellipse(678, 3048, 84, 84, CARAMEL, name="Roast Emblem Circle", stroke=MILK, stroke_w=4),
        text("GH", 678, 3072, 26, INK, DISPLAY_FONT, 700, w=84, align="center", name="Roast Emblem Code"),
        text(
            "\"Sweet cedar aroma settles into dark cocoa and candied orange peel as the cup cools from first sip to finish.\"",
            385,
            3176,
            21,
            MILK,
            BODY_FONT,
            400,
            w=670,
            align="center",
            line_height=34,
            name="Roast Quote",
        ),
        text("Wet-hulled   ·   Medium roast   ·   1,450 masl", 385, 3272, 14, CARAMEL, BODY_FONT, 500, w=670, align="center", name="Roast Specs"),
        text("Gayo Highlands", 385, 3318, 28, MILK, DISPLAY_FONT, 700, w=670, align="center", name="Roast Title"),
        text("Aceh, Sumatra", 385, 3360, 15, MILK_MUTED, BODY_FONT, 400, w=670, align="center", name="Roast Origin"),

        # --- BAND 5: NEWSLETTER (Caramel 3560..3900) ---
        rect(0, 3560, 1440, 340, CARAMEL, name="Newsletter Background"),
        text("Stay Up To Date On\nNew Roasts And Releases.", 110, 3672, 44, INK, DISPLAY_FONT, 700, w=580, line_height=54, name="Newsletter Title"),
        text(
            "Join the seasonal release list for small-batch harvest drops and weekend cuppings.",
            820,
            3656,
            16,
            ROAST_MID,
            BODY_FONT,
            400,
            w=480,
            line_height=26,
            name="Newsletter Copy",
        ),
        rect(820, 3732, 442, 54, SAND, name="Newsletter Input", stroke=HAIRLINE_DARK, stroke_w=1),
        text("Enter Your Email Address", 840, 3748, 15, ROAST_MID, BODY_FONT, 400, name="Newsletter Placeholder"),
        rect(1262, 3732, 62, 54, ESPRESSO, name="Newsletter Submit"),
        text("→", 1262, 3745, 20, MILK, BODY_FONT, 600, w=62, align="center", name="Newsletter Arrow"),

        # --- BAND 6: FOOTER (Espresso 3900..4680) ---
        rect(0, 3900, 1440, 780, ESPRESSO, name="Footer Background"),
        rect(110, 3900, 1220, 680, None, name="Footer Outer Frame", stroke=HAIRLINE_LIGHT, stroke_w=1),
        rect(516, 3900, 1, 680, HAIRLINE_LIGHT, name="Footer Divider 1"),
        rect(923, 3900, 1, 680, HAIRLINE_LIGHT, name="Footer Divider 2"),
        rect(0, 4580, 1440, 1, HAIRLINE_LIGHT, name="Footer Bottom Divider"),
        # Col 1 Brand
        rect(154, 3972, 318, 120, SAND, name="Footer Brand Box", stroke=MILK, stroke_w=1),
        text("Caffeine", 154, 4005, 44, INK, DISPLAY_FONT, 700, w=318, align="center", name="Footer Brand Wordmark"),
        text(
            "Small-batch coffee crafted with care, paired with an interactive 3D cup studio.",
            154,
            4130,
            16,
            MILK_MUTED,
            BODY_FONT,
            400,
            w=310,
            line_height=27,
            name="Footer Tagline",
        ),
        # Col 2 Contact
        text("Contact Us", 564, 3972, 26, MILK, DISPLAY_FONT, 700, name="Footer Contact Heading"),
        text("Email: hello@caffeine-studio.example", 564, 4032, 16, MILK_MUTED, BODY_FONT, 400, name="Footer Email"),
        text("Phone: [CAFE PHONE]", 564, 4072, 16, MILK_MUTED, BODY_FONT, 400, name="Footer Phone"),
        text("Bar Hours: [OPENING HOURS]", 564, 4112, 16, MILK_MUTED, BODY_FONT, 400, name="Footer Hours"),
        text("Address: [STREET ADDRESS, CITY]", 564, 4152, 16, MILK_MUTED, BODY_FONT, 400, name="Footer Address"),
        # Col 3 Video & Social
        rect(972, 3972, 310, 175, ESPRESSO_DEEP, name="Footer Roast Banner", stroke=CREAM, stroke_w=1),
        ellipse(1103, 4035, 48, 48, CREAM, name="Footer Play Button"),
        text("▶", 1105, 4046, 16, INK, BODY_FONT, 700, w=48, align="center", name="Footer Play Glyph"),
        text("Follow Us", 972, 4185, 22, MILK, DISPLAY_FONT, 700, name="Footer Follow Heading"),
        ellipse(972, 4235, 44, 44, CARAMEL, name="Social P"),
        text("P", 972, 4247, 15, INK, DISPLAY_FONT, 700, w=44, align="center", name="Social P Glyph"),
        ellipse(1028, 4235, 44, 44, CARAMEL, name="Social IG"),
        text("IG", 1028, 4248, 13, INK, BODY_FONT, 700, w=44, align="center", name="Social IG Glyph"),
        ellipse(1084, 4235, 44, 44, CARAMEL, name="Social X"),
        text("X", 1084, 4248, 14, INK, BODY_FONT, 700, w=44, align="center", name="Social X Glyph"),
        ellipse(1140, 4235, 44, 44, CARAMEL, name="Social F"),
        text("f", 1140, 4247, 16, INK, DISPLAY_FONT, 700, w=44, align="center", name="Social F Glyph"),
        # Copyright
        text(
            "Caffeine Coffee Studio · Interactive 3D storefront prototype",
            0,
            4618,
            14,
            MILK_MUTED,
            BODY_FONT,
            400,
            w=1440,
            align="center",
            name="Copyright Bar",
        ),
    ]

    # Add the 3 Best Selling Item cards (signature espresso-top + caramel-lower frame)
    cards = [
        ("Cappuccino", "Medium roast · 210 ml", "$4.75", 110),
        ("Americano", "Medium roast · 280 ml", "$3.90", 528),
        ("Espresso", "Dark roast · 60 ml", "$3.50", 946),
    ]
    for title, meta, price, cx in cards:
        cw = 384
        desk_children.extend([
            rect(cx, 2248, cw, 476, CARAMEL, name=f"Card {title}", stroke=HAIRLINE_DARK, stroke_w=1),
            rect(cx, 2248, cw, 195, ESPRESSO, name=f"Card Top {title}"),
            rect(cx + 22, 2270, cw - 44, 290, CREAM, name=f"Card Photo Frame {title}", stroke=CREAM, stroke_w=4),
            text(title, cx, 2576, 26, INK, DISPLAY_FONT, 700, w=cw, align="center", name=f"Card Title {title}"),
            text(meta, cx, 2615, 14, ROAST_MID, BODY_FONT, 400, w=cw, align="center", name=f"Card Meta {title}"),
            text(price, cx, 2642, 16, INK, BODY_FONT, 600, w=cw, align="center", name=f"Card Price {title}"),
            rect(cx, 2676, cw, 48, SAND, name=f"Card CTA {title}", stroke=HAIRLINE_DARK, stroke_w=1),
            text("Order Now", cx, 2690, 15, INK, BODY_FONT, 600, w=cw, align="center", name=f"Card CTA Label {title}"),
        ])

    add_cmd(
        "node.create",
        {
            "type": "frame",
            "name": "Caffeine Desktop (1440)",
            "x": 0,
            "y": 0,
            "width": 1440,
            "height": desk_h,
            "props": {"fills": [ESPRESSO]},
            "children": desk_children,
        },
    )

    # Embed real photographs directly into Desktop 1440 frame (root page coords match since frame is at 0,0)
    placements = [
        (HERO_3D_IMG if HERO_3D_IMG.exists() else IMG_DIR / "drink-cappuccino.jpg", 763, 148, 559, 464, "Hero 3D Cup Visual", "fit"),
        (IMG_DIR / "story-pour.jpg", 124, 972, 540, 405, "Photo: Coffee Heaven", "fill"),
        (IMG_DIR / "story-table.jpg", 754, 1456, 540, 405, "Photo: Barista Pour", "fill"),
        (IMG_DIR / "drink-cappuccino.jpg", 136, 2274, 332, 282, "Photo: Cappuccino", "fill"),
        (IMG_DIR / "drink-americano.jpg", 554, 2274, 332, 282, "Photo: Americano", "fill"),
        (IMG_DIR / "drink-espresso.jpg", 972, 2274, 332, 282, "Photo: Espresso", "fill"),
        (IMG_DIR / "roast-banner.jpg", 972, 3972, 310, 175, "Photo: Roast Banner", "fill"),
    ]
    for path, px, py, pw, ph, pname, pmode in placements:
        if path.exists():
            add_cmd(
                "image.place",
                {
                    "path": str(path),
                    "x": px,
                    "y": py,
                    "width": pw,
                    "height": ph,
                    "mode": pmode,
                    "name": pname,
                },
            )
    # Re-add play badge on top of footer roast banner so it stays visible above placed photo
    add_cmd("node.create", {
        "type": "ellipse",
        "name": "Footer Play Badge Overlay",
        "x": 1103,
        "y": 4035,
        "width": 48,
        "height": 48,
        "props": {"fills": [CREAM]},
    })
    add_cmd("node.create", {
        "type": "text",
        "name": "Footer Play Icon Overlay",
        "x": 1105,
        "y": 4047,
        "width": 48,
        "text": "▶",
        "props": {"fontFamily": BODY_FONT, "fontSize": 16, "fontWeight": 700, "fills": [INK], "textAlign": "center"},
    })

    # ==========================================================
    # PAGE 2: MOBILE 390px (True Reflow State)
    # ==========================================================
    add_cmd("page.add", {"name": "Mobile 390"})
    mob_children: list[dict] = [
        rect(0, 0, 390, 960, ESPRESSO, name="Mob Hero BG"),
        rect(20, 18, 350, 56, ESPRESSO_DEEP, name="Mob Navbar", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Caffeine", 36, 32, 22, MILK, DISPLAY_FONT, 700, name="Mob Brand"),
        text("Bag  ·  Menu", 268, 36, 14, MILK, BODY_FONT, 500, name="Mob Nav Actions"),
        text("Discover The\nArt Of Perfect\nCoffee", 24, 108, 44, MILK, DISPLAY_FONT, 700, w=342, align="center", line_height=48, name="Mob H1"),
        text(
            "Small-batch espresso, silky milk pours, and an interactive 3D cup preview.",
            24,
            274,
            15,
            MILK_MUTED,
            BODY_FONT,
            400,
            w=342,
            align="center",
            line_height=24,
            name="Mob Subtitle",
        ),
        rect(95, 344, 200, 48, MILK, name="Mob Hero CTA"),
        text("Order Coffee →", 95, 359, 15, INK, BODY_FONT, 600, w=200, align="center", name="Mob CTA Label"),
        rect(24, 424, 342, 300, ESPRESSO_DEEP, name="Mob 3D Viewport", stroke=HAIRLINE_LIGHT, stroke_w=1),
        rect(24, 734, 342, 100, ESPRESSO_DEEP, name="Mob 3D Controls", stroke=HAIRLINE_LIGHT, stroke_w=1),
        rect(38, 748, 152, 36, CARAMEL, name="Mob Tab 1"),
        text("Cappuccino", 38, 758, 13, INK, BODY_FONT, 600, w=152, align="center", name="Mob Tab 1 Text"),
        rect(200, 748, 152, 36, None, name="Mob Tab 2", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Espresso", 200, 758, 13, MILK_MUTED, BODY_FONT, 400, w=152, align="center", name="Mob Tab 2 Text"),
        rect(38, 792, 152, 36, None, name="Mob Tab 3", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Americano", 38, 802, 13, MILK_MUTED, BODY_FONT, 400, w=152, align="center", name="Mob Tab 3 Text"),
        rect(200, 792, 152, 36, None, name="Mob Tab 4", stroke=HAIRLINE_LIGHT, stroke_w=1),
        text("Iced Latte", 200, 802, 13, MILK_MUTED, BODY_FONT, 400, w=152, align="center", name="Mob Tab 4 Text"),
        text("6\nDrinks", 24, 864, 18, MILK, DISPLAY_FONT, 600, w=104, align="center", line_height=24, name="Mob Metric 1"),
        text("3\nOrigins", 143, 864, 18, MILK, DISPLAY_FONT, 600, w=104, align="center", line_height=24, name="Mob Metric 2"),
        text("Hot & Iced\n3D Cup", 262, 864, 16, MILK, DISPLAY_FONT, 600, w=104, align="center", line_height=24, name="Mob Metric 3"),
        # Mobile menu band
        rect(0, 960, 390, 560, CARAMEL, name="Mob Menu Band"),
        text("Best Selling Item", 24, 998, 32, INK, DISPLAY_FONT, 700, w=342, align="center", name="Mob Menu Heading"),
        rect(24, 1068, 342, 408, CARAMEL, name="Mob Product Card", stroke=HAIRLINE_DARK, stroke_w=1),
        rect(24, 1068, 342, 155, ESPRESSO, name="Mob Card Top"),
        rect(48, 1090, 294, 240, CREAM, name="Mob Card Photo Frame"),
        text("Cappuccino", 24, 1348, 22, INK, DISPLAY_FONT, 700, w=342, align="center", name="Mob Card Title"),
        text("Medium roast · $4.75", 24, 1384, 14, ROAST_MID, BODY_FONT, 400, w=342, align="center", name="Mob Card Price"),
        rect(24, 1428, 342, 48, SAND, name="Mob Order Bar", stroke=HAIRLINE_DARK, stroke_w=1),
        text("Order Now", 24, 1443, 15, INK, BODY_FONT, 600, w=342, align="center", name="Mob Order Bar Text"),
    ]
    add_cmd(
        "node.create",
        {
            "type": "frame",
            "name": "Caffeine Mobile (390)",
            "x": 0,
            "y": 0,
            "width": 390,
            "height": 1520,
            "props": {"fills": [ESPRESSO]},
            "children": mob_children,
        },
    )
    add_cmd(
        "image.place",
        {
            "path": str(HERO_3D_IMG if HERO_3D_IMG.exists() else IMG_DIR / "drink-cappuccino.jpg"),
            "x": 32,
            "y": 432,
            "width": 326,
            "height": 284,
            "mode": "fit",
            "name": "Mob Hero 3D Visual",
        },
    )
    add_cmd(
        "image.place",
        {
            "path": str(IMG_DIR / "drink-cappuccino.jpg"),
            "x": 52,
            "y": 1094,
            "width": 286,
            "height": 232,
            "mode": "fill",
            "name": "Mob Product Photo",
        },
    )

    # ==========================================================
    # PAGE 3: DESIGN TOKENS & SYSTEM SHEET
    # ==========================================================
    add_cmd("page.add", {"name": "Tokens & System"})
    swatches = [
        ("Espresso", "#1B0F06", "17.47:1 w/ Milk"),
        ("Cream", "#EFE2CB", "15.07:1 w/ Ink"),
        ("Caramel", "#D8AD83", "9.39:1 w/ Ink"),
        ("Sand", "#C9B199", "9.40:1 w/ Ink"),
        ("Milk", "#FBF6EE", "17.47:1 w/ Espresso"),
        ("Ink", "#160C05", "15.07:1 w/ Cream"),
        ("Gold Focus", "#E0A83C", "Focus Indicator"),
    ]
    sheet_children: list[dict] = [
        text("Caffeine: Design System & Tokens", 64, 56, 42, INK, DISPLAY_FONT, 700, name="Sheet Heading"),
        text("Editorial specialty coffee palette verified to WCAG AA+ contrast ratios.", 64, 114, 17, ROAST_SOFT, BODY_FONT, 400, name="Sheet Sub"),
        text("Color Palette", 64, 176, 22, INK, DISPLAY_FONT, 700, name="Section Palette"),
    ]
    for i, (label, hex_code, contrast) in enumerate(swatches):
        sx = 64 + i * 168
        sheet_children.extend([
            rect(sx, 222, 148, 128, hex_code, name=f"Swatch {label}", stroke=HAIRLINE_DARK, stroke_w=1),
            text(label, sx, 362, 15, INK, DISPLAY_FONT, 700, name=f"Swatch Name {label}"),
            text(hex_code, sx, 386, 13, ROAST_MID, BODY_FONT, 600, name=f"Swatch Hex {label}"),
            text(contrast, sx, 406, 12, ROAST_SOFT, BODY_FONT, 400, name=f"Swatch Contrast {label}"),
        ])

    sheet_children.extend([
        text("Typography Scale", 64, 476, 22, INK, DISPLAY_FONT, 700, name="Section Type"),
        text("Display / Playfair Display Bold, 72px Hero", 64, 524, 50, INK, DISPLAY_FONT, 700, name="Type H1"),
        text("Section Title / Playfair Display Bold, 52px", 64, 602, 36, INK, DISPLAY_FONT, 700, name="Type H2"),
        text("Card Title / Playfair Display Bold, 26px", 64, 660, 26, INK, DISPLAY_FONT, 700, name="Type H3"),
        text("Body / Source Serif 4 Regular, 17px, line-height 1.62. Built for warm editorial reading across dark roast and latte cream surfaces.", 64, 710, 17, ROAST_SOFT, BODY_FONT, 400, w=820, name="Type Body"),
        text("Buttons & Sharp 0px Architectural Geometry", 64, 796, 22, INK, DISPLAY_FONT, 700, name="Section Buttons"),
        rect(64, 844, 210, 52, ESPRESSO, name="Btn Primary"),
        text("Order Coffee →", 64, 860, 15, MILK, BODY_FONT, 600, w=210, align="center", name="Btn Primary Text"),
        rect(294, 844, 210, 52, MILK, name="Btn Light", stroke=INK, stroke_w=1),
        text("View Brew Guide", 294, 860, 15, INK, BODY_FONT, 500, w=210, align="center", name="Btn Light Text"),
        rect(524, 844, 210, 52, SAND, name="Btn Order Bar", stroke=HAIRLINE_DARK, stroke_w=1),
        text("Order Now", 524, 860, 15, INK, BODY_FONT, 600, w=210, align="center", name="Btn Order Bar Text"),
    ])

    add_cmd(
        "node.create",
        {
            "type": "frame",
            "name": "Design System Sheet",
            "x": 0,
            "y": 0,
            "width": 1300,
            "height": 980,
            "props": {"fills": [CREAM]},
            "children": sheet_children,
        },
    )

    # Select Desktop 1440 as opening page
    add_cmd("page.select", {"index": 0})

    return cmds


def main():
    cmds = build_commands()
    OUT_SCRIPT.parent.mkdir(parents=True, exist_ok=True)
    OUT_SCRIPT.write_text(json.dumps(cmds, indent=2), encoding="utf-8")
    print(f"Wrote {len(cmds)} FigCraft commands to {OUT_SCRIPT}")


if __name__ == "__main__":
    main()

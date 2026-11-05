#!/usr/bin/env python3
"""
EcosHR — Ultra-Premium Corporate Brand Identity Generator
Generates clean vector SVGs and supersampled raster PNGs for all Android and Web assets.
"""

import os
import sys
import math
from PIL import Image, ImageDraw, ImageFilter

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

SVG_ICON = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Background Gradient: Deep Midnight Obsidian to Royal Navy -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B0F19" />
      <stop offset="50%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#1E1B4B" />
    </linearGradient>

    <!-- Subtle Outer Border Sheen -->
    <linearGradient id="borderSheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.6" />
      <stop offset="40%" stop-color="#818CF8" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#10B981" stop-opacity="0.5" />
    </linearGradient>

    <!-- Monogram E Gradient: Electric Cyan -> Royal Cobalt -> Vivid Violet -->
    <linearGradient id="monogramGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="35%" stop-color="#3B82F6" />
      <stop offset="70%" stop-color="#6366F1" />
      <stop offset="100%" stop-color="#8B5CF6" />
    </linearGradient>

    <!-- Middle Scan Wave Gradient -->
    <linearGradient id="scanWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#3B82F6" />
      <stop offset="60%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>

    <!-- Emerald Pulse Glow Filter -->
    <filter id="emeraldGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>

    <!-- Core Shadow Filter -->
    <filter id="coreShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#1E1B4B" flood-opacity="0.8" />
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#3B82F6" flood-opacity="0.25" />
    </filter>
  </defs>

  <!-- Base Squircle -->
  <rect x="24" y="24" width="464" height="464" rx="108" fill="url(#bgGrad)" />
  <rect x="24" y="24" width="464" height="464" rx="108" fill="none" stroke="url(#borderSheen)" stroke-width="2.5" />

  <!-- Ambient Radial Glow in Center -->
  <circle cx="256" cy="256" r="160" fill="#3B82F6" opacity="0.12" />

  <!-- Biometric Reticle Corners (Face ID Precision Brackets) -->
  <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" fill="none">
    <!-- Top-Left -->
    <path d="M 88 136 L 88 104 Q 88 88 104 88 L 136 88" />
    <!-- Top-Right -->
    <path d="M 376 88 L 408 88 Q 424 88 424 104 L 424 136" />
    <!-- Bottom-Left -->
    <path d="M 88 376 L 88 408 Q 88 424 104 424 L 136 424" />
    <!-- Bottom-Right -->
    <path d="M 424 376 L 424 408 Q 424 424 408 424 L 376 424" />
  </g>

  <!-- The EcosHR Monogram 'E' Core -->
  <g filter="url(#coreShadow)">
    <!-- Vertical Backbone Pillar -->
    <rect x="148" y="140" width="56" height="232" rx="28" fill="url(#monogramGrad)" />

    <!-- Top Wing -->
    <path d="M 188 140 L 340 140 C 355.46 140 368 152.54 368 168 C 368 183.46 355.46 196 340 196 L 188 196 Z" fill="url(#monogramGrad)" />

    <!-- Bottom Wing -->
    <path d="M 188 316 L 340 316 C 355.46 316 368 328.54 368 344 C 368 359.46 355.46 372 340 372 L 188 372 Z" fill="url(#monogramGrad)" />

    <!-- Middle Biometric Scan Wing (Slightly shorter, glowing scan bar) -->
    <path d="M 188 228 L 296 228 C 311.46 228 324 240.54 324 256 C 324 271.46 311.46 284 296 284 L 188 284 Z" fill="url(#scanWaveGrad)" />
  </g>

  <!-- Biometric Verification Pulse Beacon -->
  <!-- Outer Pulse Ring -->
  <circle cx="372" cy="256" r="24" fill="none" stroke="#10B981" stroke-width="2" opacity="0.35" />
  <circle cx="372" cy="256" r="15" fill="#10B981" opacity="0.2" />
  <!-- Core Glowing Emerald Dot -->
  <circle cx="372" cy="256" r="9" fill="#10B981" filter="url(#emeraldGlow)" />
  <circle cx="372" cy="256" r="4" fill="#FFFFFF" opacity="0.9" />

  <!-- Subtle Laser Scan Line across middle bar -->
  <line x1="140" y1="256" x2="330" y2="256" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.5" />
</svg>
'''

SVG_LOGO_FULL = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 180" width="720" height="180">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bgGradFull" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B0F19" />
      <stop offset="100%" stop-color="#1E1B4B" />
    </linearGradient>

    <!-- Monogram Gradient -->
    <linearGradient id="monoFull" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="40%" stop-color="#3B82F6" />
      <stop offset="100%" stop-color="#8B5CF6" />
    </linearGradient>

    <linearGradient id="scanWaveFull" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#3B82F6" />
      <stop offset="60%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>

    <!-- HR Text Gradient -->
    <linearGradient id="hrTextGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#6366F1" />
    </linearGradient>
  </defs>

  <!-- Left Icon Container (140x140) -->
  <g transform="translate(20, 20)">
    <rect x="0" y="0" width="140" height="140" rx="34" fill="url(#bgGradFull)" />
    <rect x="0" y="0" width="140" height="140" rx="34" fill="none" stroke="#38BDF8" stroke-width="1.5" opacity="0.4" />
    
    <!-- Mini Brackets -->
    <g stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round" opacity="0.4" fill="none">
      <path d="M 22 36 L 22 26 Q 22 22 26 22 L 36 22" />
      <path d="M 104 22 L 114 22 Q 118 22 118 26 L 118 36" />
      <path d="M 22 104 L 22 114 Q 22 118 26 118 L 36 118" />
      <path d="M 118 104 L 118 114 Q 118 118 114 118 L 104 118" />
    </g>

    <!-- Monogram E -->
    <rect x="38" y="36" width="17" height="68" rx="8.5" fill="url(#monoFull)" />
    <path d="M 50 36 L 94 36 C 98.4 36 102 39.6 102 44 C 102 48.4 98.4 52 94 52 L 50 52 Z" fill="url(#monoFull)" />
    <path d="M 50 88 L 94 88 C 98.4 88 102 91.6 102 96 C 102 100.4 98.4 104 94 104 L 50 104 Z" fill="url(#monoFull)" />
    <path d="M 50 62 L 82 62 C 86.4 62 90 65.6 90 70 C 90 74.4 86.4 78 82 78 L 50 78 Z" fill="url(#scanWaveFull)" />

    <!-- Pulse Beacon -->
    <circle cx="103" cy="70" r="4" fill="#10B981" />
    <circle cx="103" cy="70" r="1.5" fill="#FFFFFF" />
  </g>

  <!-- Typography Right Side -->
  <g transform="translate(190, 0)">
    <!-- Brand Name: EcosHR -->
    <text x="0" y="98" font-family="'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif" font-weight="900" font-size="64" letter-spacing="-1.5">
      <tspan fill="#FFFFFF">Ecos</tspan><tspan fill="url(#hrTextGrad)">HR</tspan>
    </text>

    <!-- Subtitle / Tagline -->
    <text x="2" y="132" font-family="'Inter', -apple-system, sans-serif" font-weight="700" font-size="12" fill="#94A3B8" letter-spacing="4">
      ENTERPRISE SMART ATTENDANCE
    </text>

    <!-- Online Status Dot -->
    <circle cx="280" cy="68" r="4.5" fill="#10B981" />
  </g>
</svg>
'''

def render_high_res_icon(size=512):
    """
    Renders the official EcosHR corporate emblem at 4x supersampling (2048x2048)
    and downsamples with Lanczos filter for silky smooth, anti-aliased luxury quality.
    """
    scale = 4
    W = size * scale
    H = size * scale

    # Create RGBA image with dark gradient
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 1. Background Squircle
    margin = int(24 * scale)
    corner = int(108 * scale)
    bbox = [margin, margin, W - margin, H - margin]
    
    # Fill rounded rectangle with dark obsidian navy gradient
    for y in range(margin, H - margin):
        t = (y - margin) / (H - 2 * margin)
        # Gradient: #0B0F19 (11, 15, 25) -> #0F172A (15, 23, 42) -> #1E1B4B (30, 27, 75)
        if t < 0.5:
            f = t * 2
            r = int(11 + (15 - 11) * f)
            g = int(15 + (23 - 15) * f)
            b = int(25 + (42 - 25) * f)
        else:
            f = (t - 0.5) * 2
            r = int(15 + (30 - 15) * f)
            g = int(23 + (27 - 23) * f)
            b = int(42 + (75 - 42) * f)
        draw.line([(margin, y), (W - margin, y)], fill=(r, g, b, 255))

    # Mask to squircle shape
    mask = Image.new("L", (W, H), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle(bbox, radius=corner, fill=255)
    
    # Apply mask to background
    base_bg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    base_bg.paste(img, (0, 0), mask=mask)
    img = base_bg
    draw = ImageDraw.Draw(img)

    # Draw border sheen
    border_draw = ImageDraw.Draw(img)
    border_draw.rounded_rectangle(bbox, radius=corner, outline=(56, 189, 248, 140), width=int(2.5 * scale))

    # 2. Ambient glow in center
    cx, cy = W // 2, H // 2
    glow_radius = int(160 * scale)
    glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow_layer)
    glow_draw.ellipse([cx - glow_radius, cy - glow_radius, cx + glow_radius, cy + glow_radius], fill=(59, 130, 246, 35))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(int(40 * scale)))
    img = Image.alpha_composite(img, glow_layer)
    draw = ImageDraw.Draw(img)

    # 3. Biometric Precision Brackets (Face ID Corner Targets)
    bracket_color = (56, 189, 248, 90)
    bw = int(3 * scale)
    bl = int(48 * scale)
    pad = int(88 * scale)
    # Top-Left
    draw.line([(pad, pad + bl), (pad, pad)], fill=bracket_color, width=bw)
    draw.line([(pad, pad), (pad + bl, pad)], fill=bracket_color, width=bw)
    # Top-Right
    draw.line([(W - pad - bl, pad), (W - pad, pad)], fill=bracket_color, width=bw)
    draw.line([(W - pad, pad), (W - pad, pad + bl)], fill=bracket_color, width=bw)
    # Bottom-Left
    draw.line([(pad, H - pad - bl), (pad, H - pad)], fill=bracket_color, width=bw)
    draw.line([(pad, H - pad), (pad + bl, H - pad)], fill=bracket_color, width=bw)
    # Bottom-Right
    draw.line([(W - pad - bl, H - pad), (W - pad, H - pad)], fill=bracket_color, width=bw)
    draw.line([(W - pad, H - pad - bl), (W - pad, H - pad)], fill=bracket_color, width=bw)

    # 4. The Monogram 'E' Core
    # Vertical backbone pillar: x=148, y=140, w=56, h=232, rx=28
    vx = int(148 * scale)
    vy = int(140 * scale)
    vw = int(56 * scale)
    vh = int(232 * scale)
    vrx = int(28 * scale)

    # Top wing: x=188, y=140, w=172, h=56, rx=28
    tw_x = int(188 * scale)
    tw_y = int(140 * scale)
    tw_w = int(172 * scale)
    tw_h = int(56 * scale)
    tw_rx = int(28 * scale)

    # Bottom wing: x=188, y=316, w=172, h=56, rx=28
    bw_x = int(188 * scale)
    bw_y = int(316 * scale)
    bw_w = int(172 * scale)
    bw_h = int(56 * scale)
    bw_rx = int(28 * scale)

    # Middle wing: x=188, y=228, w=128, h=56, rx=28
    mw_x = int(188 * scale)
    mw_y = int(228 * scale)
    mw_w = int(128 * scale)
    mw_h = int(56 * scale)
    mw_rx = int(28 * scale)

    # Render Monogram with gradient
    mono_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    mono_draw = ImageDraw.Draw(mono_layer)

    # Draw shapes
    mono_draw.rounded_rectangle([vx, vy, vx + vw, vy + vh], radius=vrx, fill=(59, 130, 246, 255))
    mono_draw.rounded_rectangle([tw_x, tw_y, tw_x + tw_w, tw_y + tw_h], radius=tw_rx, fill=(56, 189, 248, 255))
    mono_draw.rounded_rectangle([bw_x, bw_y, bw_x + bw_w, bw_y + bw_h], radius=bw_rx, fill=(99, 102, 241, 255))
    mono_draw.rounded_rectangle([mw_x, mw_y, mw_x + mw_w, mw_y + mw_h], radius=mw_rx, fill=(6, 182, 212, 255))

    # Apply soft shadow behind monogram
    shadow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow_layer)
    shadow_offset = int(12 * scale)
    shadow_draw.rounded_rectangle([vx, vy + shadow_offset, vx + vw, vy + vh + shadow_offset], radius=vrx, fill=(15, 23, 42, 180))
    shadow_draw.rounded_rectangle([tw_x, tw_y + shadow_offset, tw_x + tw_w, tw_y + tw_h + shadow_offset], radius=tw_rx, fill=(15, 23, 42, 180))
    shadow_draw.rounded_rectangle([bw_x, bw_y + shadow_offset, bw_x + bw_w, bw_y + bw_h + shadow_offset], radius=bw_rx, fill=(15, 23, 42, 180))
    shadow_draw.rounded_rectangle([mw_x, mw_y + shadow_offset, mw_x + mw_w, mw_y + mw_h + shadow_offset], radius=mw_rx, fill=(15, 23, 42, 180))
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(int(14 * scale)))
    img = Image.alpha_composite(img, shadow_layer)

    # Composite monogram
    img = Image.alpha_composite(img, mono_layer)
    draw = ImageDraw.Draw(img)

    # 5. Biometric Emerald Pulse Beacon
    pulse_cx = int(372 * scale)
    pulse_cy = int(256 * scale)
    
    # Outer ring
    outer_r = int(24 * scale)
    draw.ellipse([pulse_cx - outer_r, pulse_cy - outer_r, pulse_cx + outer_r, pulse_cy + outer_r], outline=(16, 185, 129, 90), width=int(2 * scale))

    # Emerald glow
    glow_r = int(16 * scale)
    draw.ellipse([pulse_cx - glow_r, pulse_cy - glow_r, pulse_cx + glow_r, pulse_cy + glow_r], fill=(16, 185, 129, 60))

    # Solid emerald core
    dot_r = int(9 * scale)
    draw.ellipse([pulse_cx - dot_r, pulse_cy - dot_r, pulse_cx + dot_r, pulse_cy + dot_r], fill=(16, 185, 129, 255))
    
    # Center white highlight
    hi_r = int(3.5 * scale)
    draw.ellipse([pulse_cx - hi_r, pulse_cy - hi_r, pulse_cx + hi_r, pulse_cy + hi_r], fill=(255, 255, 255, 230))

    # 6. Laser Scan Wave highlight
    line_y = int(256 * scale)
    draw.line([(vx, line_y), (mw_x + mw_w - int(10*scale), line_y)], fill=(255, 255, 255, 140), width=int(1.8 * scale))

    # Downsample using high-quality Lanczos filter
    final_img = img.resize((size, size), Image.Resampling.LANCZOS)
    return final_img

def main():
    workspace = r"d:\Jasurbek tegilmasin\hr platforma"

    # 1. Write SVGs
    with open(os.path.join(workspace, "public", "logo_icon.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_ICON.strip())

    with open(os.path.join(workspace, "public", "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_ICON.strip())

    with open(os.path.join(workspace, "public", "logo.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_LOGO_FULL.strip())

    print("✅ Vector SVGs written to public/")

    # 2. Render 512x512 Master PNG
    master_png = render_high_res_icon(512)

    # Save to mobile/assets
    mobile_assets = os.path.join(workspace, "mobile", "assets")
    os.makedirs(mobile_assets, exist_ok=True)
    master_png.save(os.path.join(mobile_assets, "logo.png"), "PNG")
    master_png.save(os.path.join(mobile_assets, "logo_icon.png"), "PNG")

    # Save to backend/static/uploads
    backend_uploads = os.path.join(workspace, "backend", "static", "uploads")
    os.makedirs(backend_uploads, exist_ok=True)
    master_png.save(os.path.join(backend_uploads, "logo.png"), "PNG")

    # 3. Render Android Mipmaps
    mipmap_configs = [
        ("mipmap-xxxhdpi", 192),
        ("mipmap-xxhdpi", 144),
        ("mipmap-xhdpi", 96),
        ("mipmap-hdpi", 72),
        ("mipmap-mdpi", 48),
    ]

    res_dir = os.path.join(workspace, "mobile", "android", "app", "src", "main", "res")
    for folder, size in mipmap_configs:
        dest_folder = os.path.join(res_dir, folder)
        os.makedirs(dest_folder, exist_ok=True)
        icon_img = render_high_res_icon(size)
        icon_path = os.path.join(dest_folder, "ic_launcher.png")
        icon_img.save(icon_path, "PNG")
        print(f"✅ Generated {folder}/ic_launcher.png ({size}x{size})")

    print("\n🎉 Barcha korporativ EcosHR logotiplari muvaffaqiyatli tayyorlandi!")

if __name__ == "__main__":
    main()

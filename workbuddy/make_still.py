# -*- coding: utf-8 -*-
"""复刻参考截图：粉紫粒子圣诞树 + 金色飘雪 + 花体标题。"""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1280, 720
OUT = r"D:\workbuddy\christmas-particle-effect\christmas_still.png"
FONT_SCRIPT = r"C:\Windows\Fonts\FRSCRIPT.TTF"
FONT_SCRIPT_FALLBACK = r"C:\Windows\Fonts\georgiai.ttf"
FONT_CN = r"C:\Windows\Fonts\msyh.ttc"
FONT_NUM = r"C:\Windows\Fonts\arial.ttf"

rng = np.random.default_rng(20261203)


def splat(buf, xs, ys, colors, alpha):
    """把带亮度的粒子累加进浮点画布。"""
    mask = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
    xs = xs[mask].astype(np.int32)
    ys = ys[mask].astype(np.int32)
    c = np.asarray(colors, dtype=np.float32)
    if c.ndim == 1:
        c = np.broadcast_to(c, (mask.size, 3))
    c = c[mask] * np.asarray(alpha, dtype=np.float32)[mask, None]
    np.add.at(buf, (ys, xs), c)


def load_font(path, size, fallback=None):
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    if fallback and os.path.exists(fallback):
        return ImageFont.truetype(fallback, size)
    return ImageFont.load_default()


# ---------- 1. 背景飘雪（金色，带景深） ----------
snow = np.zeros((H, W, 3), dtype=np.float32)
n_snow = 1800
sx = rng.uniform(0, W, n_snow)
sy = rng.uniform(0, H, n_snow)
depth = rng.random(n_snow)
bright = 20 + 170 * depth ** 2.2
sizes = 1.0 + 1.6 * depth
col = np.stack([np.full(n_snow, 255), 225 + 25 * depth, 175 + 60 * depth], axis=1)
splat(snow, sx, sy, col, bright / 255.0)
# 少量较大、更亮的近景雪点
nx = rng.uniform(0, W, 90)
ny = rng.uniform(0, H, 90)
splat(snow, nx, ny, (255, 240, 210), rng.uniform(0.5, 0.9, 90))
snow_img = Image.fromarray(np.clip(snow, 0, 255).astype(np.uint8))

# ---------- 2. 粒子树 / 地面光环 / 星星 ----------
tree = np.zeros((H, W, 3), dtype=np.float32)
cx, top_y, bot_y = 640.0, 175.0, 592.0
r_max = 205.0
turns = 4.6

# 2a. 树体弥散粒子（暗紫粉，锥形体积）
n_body = 26000
u = rng.random(n_body) ** 0.92
theta = rng.uniform(0, 2 * np.pi, n_body)
r = r_max * (u ** 0.88) * rng.uniform(0.32, 1.05, n_body)
px = cx + r * np.cos(theta)
py = top_y + (bot_y - top_y) * u + rng.normal(0, 7, n_body)
body_col = np.stack([205 + 45 * rng.random(n_body), 140 + 65 * rng.random(n_body), 195 + 50 * rng.random(n_body)], axis=1)
splat(tree, px, py, body_col, rng.uniform(0.22, 0.50, n_body))

# 2b. 螺旋亮带（粉白，5 圈左右）
n_band = 11000
u = rng.random(n_band) ** 0.98
theta = 2 * np.pi * turns * u + rng.normal(0, 0.085, n_band)
r = r_max * (u ** 0.88) + rng.normal(0, 5, n_band)
px = cx + r * np.cos(theta)
py = top_y + (bot_y - top_y) * u + rng.normal(0, 4, n_band)
flick = 0.55 + 0.45 * rng.random(n_band)
band_col = np.stack([255 * np.ones(n_band), 205 + 45 * flick, 235 + 20 * flick], axis=1)
splat(tree, px, py, band_col, flick * rng.uniform(0.38, 0.70, n_band))

# 2c. 每条螺旋的边缘高光点
for k in range(6):
    nk = 700
    uu = np.linspace(k / 6, min(1, (k + 1) / 6), nk)
    th = 2 * np.pi * turns * uu
    rr = r_max * (uu ** 0.88)
    px = cx + rr * np.cos(th) + rng.normal(0, 3, nk)
    py = top_y + (bot_y - top_y) * uu + rng.normal(0, 3, nk)
    splat(tree, px, py, (255, 225, 245), rng.uniform(0.25, 0.65, nk))

# 2d. 地面金色环形光晕（透视椭圆）
n_ground = 14000
ang = rng.uniform(0, 2 * np.pi, n_ground)
rad = 0.45 + 0.55 * rng.random(n_ground) ** 0.7
gx = cx + 460 * rad * np.cos(ang)
gy = 606 + 98 * rad * np.sin(ang)
fall = np.clip(1.30 - rad, 0.08, 1)
splat(tree, gx, gy, (255, 195, 115), fall * rng.uniform(0.28, 0.78, n_ground))
# 树底中心暖光
nb = 2600
bx = cx + rng.normal(0, 95, nb)
by = 596 + rng.normal(0, 22, nb)
splat(tree, bx, by, (255, 205, 140), rng.uniform(0.10, 0.35, nb))

# 2e. 顶部五角星
star_cx, star_cy, star_r = cx, 158.0, 22.0
pts = []
for i in range(10):
    a = -np.pi / 2 + i * np.pi / 5
    rr = star_r if i % 2 == 0 else star_r * 0.42
    pts.append((star_cx + rr * np.cos(a), star_cy + rr * np.sin(a)))
ns = 2200
t = rng.random(ns) * 10
seg = t.astype(int)
f = t - seg
p0, p1 = np.array(pts)[seg], np.array(pts)[(seg + 1) % 10]
sp = p0 * (1 - f[:, None]) + p1 * f[:, None]
sp += rng.normal(0, 1.6, (ns, 2))
splat(tree, sp[:, 0], sp[:, 1], (255, 235, 170), rng.uniform(0.45, 0.95, ns))
nh = 900
hx = star_cx + rng.normal(0, 26, nh)
hy = star_cy + rng.normal(0, 26, nh)
splat(tree, hx, hy, (255, 230, 165), rng.uniform(0.05, 0.22, nh))

# 辉光合成
blur = np.array(Image.fromarray(np.clip(tree, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), dtype=np.float32)
tree_final = np.clip(tree + blur * 0.85, 0, 255).astype(np.uint8)
base = Image.fromarray(np.clip(np.array(snow_img, dtype=np.float32) + tree_final, 0, 255).astype(np.uint8))

# ---------- 3. 文字 ----------
draw = ImageDraw.Draw(base)
f_script = load_font(FONT_SCRIPT, 52, FONT_SCRIPT_FALLBACK)
title = "Merry Christmas"
# 轻微投影 + 主字
draw.text((84, 84), title, font=f_script, fill=(120, 70, 105))
draw.text((81, 81), title, font=f_script, fill=(255, 226, 244))

base.save(OUT, quality=95)
print("saved:", OUT)

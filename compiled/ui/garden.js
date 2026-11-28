// Level 3: the garden. Same dog, same canvas, new backdrop and objects.
import { R, drawDog } from "./room.js";
import { drawSit } from "./kitchen.js";
const MUD = "#5A3A22";
const soilBits = [[-20, 4], [-12, 9], [10, 6], [16, 12], [22, 4], [-4, 14], [8, 16]];
const backdrop = (c, g) => {
    R(c, 0, 0, 240, 14, "#8FD3F4");
    R(c, 30, 4, 16, 4, "#FFFFFF");
    R(c, 34, 2, 8, 3, "#FFFFFF");
    R(c, 180, 6, 14, 3, "#FFFFFF");
    R(c, 0, 8, 240, 8, "#3E8E41");
    for (let x = 0; x < 240; x += 6)
        R(c, x, 8 + (x % 12 === 0 ? 0 : 2), 4, 3, "#58B957");
    // lawn
    for (let r = 0; r < 8; r++)
        R(c, 0, 42 + r * 12, 240, 12, r % 2 === 0 ? "#58B957" : "#4FAE52");
    for (let i = 0; i < 40; i++)
        R(c, (i * 37) % 236, 48 + ((i * 53) % 84), 1, 2, "#3E8E41");
    // fence
    R(c, 0, 14, 240, 28, "#3E8E41");
    for (let x = 0; x < 240; x += 10) {
        R(c, x, 16, 8, 26, "#C89B5E");
        R(c, x + 2, 14, 4, 2, "#C89B5E");
        R(c, x, 16, 1, 26, "#A97E45");
        R(c, x + 3, 28, 2, 2, "#8A5A33");
    }
    R(c, 0, 22, 240, 3, "#8A5A33");
    R(c, 0, 34, 240, 3, "#8A5A33");
    R(c, 0, 41, 240, 2, "#6E4526");
    // path
    R(c, 106, 43, 28, 92, "#B4804C");
    R(c, 108, 43, 24, 92, "#E3C79A");
    for (let y = 44; y < 135; y += 10) {
        R(c, 110, y, 9, 6, "#C9A66B");
        R(c, 121, y + 5, 9, 5, "#C9A66B");
    }
    // flower beds
    for (const bx of [16, 168]) {
        R(c, bx, 51, 56, 26, "#8A5A33");
        R(c, bx + 2, 53, 52, 22, "#5A3A22");
    }
    // mud
    for (const m of g.mud) {
        R(c, m.x - 9, m.y - 4, 18, 8, MUD);
        R(c, m.x - 6, m.y - 5, 12, 10, MUD);
        R(c, m.x - 4, m.y - 2, 5, 2, "#7A5233");
    }
    for (const h of g.holes) {
        R(c, h.x - 5, h.y - 3, 10, 6, "#7A5233");
        R(c, h.x - 3, h.y - 2, 6, 4, "#3E2A18");
        R(c, h.x + 5, h.y - 2, 4, 2, "#7A5233");
        R(c, h.x - 8, h.y + 2, 3, 1, "#5A3A22");
    }
    for (const p of g.prints)
        R(c, p.x, p.y, 2, 1, MUD);
    for (const p of g.piles)
        if (!p.scattered) {
            R(c, p.x - 7, p.y - 3, 14, 4, "#C86B2A");
            R(c, p.x - 5, p.y - 6, 10, 4, "#E0923A");
            R(c, p.x - 2, p.y - 8, 4, 3, "#F4B860");
        }
};
const drawFlower = (c, f) => {
    if (f.s === 0) {
        R(c, f.x, f.y - 8, 1, 8, "#3E8E41");
        R(c, f.x - 2, f.y - 11, 5, 4, f.c);
        R(c, f.x, f.y - 10, 1, 2, "#F4D06F");
        R(c, f.x - 3, f.y - 5, 3, 1, "#58B957");
    }
    else if (f.s === 1) {
        R(c, f.x, f.y - 5, 1, 5, "#3E8E41");
        R(c, f.x + 1, f.y - 6, 4, 1, "#3E8E41");
        R(c, f.x + 4, f.y - 8, 5, 4, f.c);
        R(c, f.x + 6, f.y - 7, 1, 2, "#F4D06F");
    }
    else {
        R(c, f.x - 1, f.y - 2, 4, 1, "#3E8E41");
        R(c, f.x - 4, f.y, 2, 1, f.c);
        R(c, f.x + 3, f.y + 1, 2, 1, f.c);
        R(c, f.x, f.y - 1, 2, 1, f.c);
        R(c, f.x - 6, f.y + 2, 2, 1, f.c);
    }
};
export const drawGarden = (c, w, t, won) => {
    const g = w.g;
    c.reset();
    c.scale(2, 2);
    if (w.shake > 0)
        c.translate(Math.round((Math.random() - 0.5) * 2 * w.shake), 0);
    backdrop(c, g);
    for (const f of g.flowers)
        drawFlower(c, f);
    for (const l of g.leaves)
        R(c, l.x, l.y, 2, 2, l.c);
    const items = [];
    const dg = w.dog;
    if (!won)
        items.push({
            y: dg.y, f: () => {
                drawDog(c, dg.x, dg.y, dg.dir, w.breed, dg.walk, dg.act, dg.actT);
                if (g.muddy > 0) {
                    c.save();
                    c.translate(Math.round(dg.x), Math.round(dg.y));
                    if (dg.dir < 0)
                        c.scale(-1, 1);
                    R(c, -11, -2, 2, 2, MUD);
                    R(c, -8, -2, 2, 2, MUD);
                    R(c, 2, -2, 2, 2, MUD);
                    R(c, 5, -2, 2, 2, MUD);
                    if (g.muddy > 4)
                        R(c, 15, -9, 2, 2, MUD);
                    c.restore();
                }
            },
        });
    for (const p of g.pots)
        items.push({
            y: p.y, f: () => {
                R(c, p.x - 7, p.y - 1, 15, 2, "#00000030");
                if (p.stage === 0) {
                    R(c, p.x - 5, p.y - 8, 10, 8, "#C8643B");
                    R(c, p.x - 6, p.y - 11, 12, 3, "#E07B4A");
                    R(c, p.x - 4, p.y - 15, 8, 4, "#58B957");
                    R(c, p.x - 1, p.y - 19, 3, 4, "#FF5E5B");
                }
                else {
                    R(c, p.x - 7, p.y - 8, 12, 8, "#C8643B");
                    R(c, p.x + 5, p.y - 9, 3, 10, "#E07B4A");
                    R(c, p.x + 8, p.y - 4, 9, 4, MUD);
                    R(c, p.x - 17, p.y - 6, 10, 2, "#3E8E41");
                    R(c, p.x - 15, p.y - 9, 4, 3, "#FF5E5B");
                    if (p.stage === 2)
                        for (const s of soilBits)
                            R(c, p.x + s[0], p.y + s[1] - 8, 2, 1, MUD);
                }
            },
        });
    const cn = g.can;
    items.push({
        y: cn.y, f: () => {
            R(c, cn.x - 7, cn.y - 1, 15, 2, "#00000030");
            if (!cn.spilled) {
                R(c, cn.x - 5, cn.y - 8, 10, 8, "#4BA3C7");
                R(c, cn.x - 5, cn.y - 9, 10, 1, "#8AD0EA");
                R(c, cn.x + 5, cn.y - 8, 5, 2, "#4BA3C7");
                R(c, cn.x + 9, cn.y - 10, 2, 3, "#4BA3C7");
                R(c, cn.x - 7, cn.y - 9, 2, 6, "#2F6F9F");
            }
            else {
                R(c, cn.x + 8, cn.y - 3, 18, 5, "#6EC3F0");
                R(c, cn.x + 12, cn.y - 2, 9, 2, "#A8E0F8");
                R(c, cn.x - 7, cn.y - 6, 10, 6, "#4BA3C7");
                R(c, cn.x + 3, cn.y - 5, 5, 2, "#4BA3C7");
            }
        },
    });
    for (const tl of g.tools)
        items.push({
            y: tl.y, f: () => {
                if (!tl.fallen) {
                    R(c, tl.x, tl.y - 24, 2, 22, "#8A5A33");
                    if (tl.kind === 0)
                        R(c, tl.x - 2, tl.y - 4, 6, 5, "#9AA5B1");
                    else {
                        R(c, tl.x - 3, tl.y - 4, 8, 2, "#6C7A89");
                        R(c, tl.x - 3, tl.y - 2, 1, 3, "#6C7A89");
                        R(c, tl.x, tl.y - 2, 1, 3, "#6C7A89");
                        R(c, tl.x + 3, tl.y - 2, 1, 3, "#6C7A89");
                    }
                }
                else {
                    R(c, tl.x - 10, tl.y - 1, 18, 2, "#8A5A33");
                    R(c, tl.x + 8, tl.y - 3, 4, 5, tl.kind === 0 ? "#9AA5B1" : "#6C7A89");
                }
            },
        });
    for (const b of g.bushes)
        items.push({
            y: b.y, f: () => {
                R(c, b.x - 11, b.y - 1, 22, 2, "#00000030");
                if (!b.chewed) {
                    R(c, b.x - 10, b.y - 12, 20, 12, "#2F7D3A");
                    R(c, b.x - 7, b.y - 16, 14, 6, "#3E8E41");
                    R(c, b.x - 4, b.y - 10, 2, 2, "#58B957");
                    R(c, b.x + 3, b.y - 7, 2, 2, "#58B957");
                    R(c, b.x + 5, b.y - 12, 2, 2, "#E63946");
                }
                else {
                    R(c, b.x - 10, b.y - 8, 20, 8, "#2F7D3A");
                    R(c, b.x - 6, b.y - 11, 6, 3, "#3E8E41");
                    R(c, b.x + 2, b.y - 12, 1, 5, "#8A5A33");
                    R(c, b.x + 6, b.y - 10, 1, 4, "#8A5A33");
                }
            },
        });
    const gn = g.gnome;
    items.push({
        y: gn.y, f: () => {
            R(c, gn.x - 6, gn.y - 1, 13, 2, "#00000030");
            if (gn.stage === 0) {
                R(c, gn.x - 4, gn.y - 8, 8, 8, "#4C8DF5");
                R(c, gn.x - 3, gn.y - 12, 6, 4, "#FFFFFF");
                R(c, gn.x - 2, gn.y - 14, 4, 2, "#F4C9A0");
                R(c, gn.x - 3, gn.y - 18, 6, 4, "#E63946");
                R(c, gn.x - 1, gn.y - 21, 2, 3, "#E63946");
            }
            else if (gn.stage === 1) {
                R(c, gn.x - 9, gn.y - 6, 12, 6, "#4C8DF5");
                R(c, gn.x - 12, gn.y - 6, 4, 5, "#FFFFFF");
                R(c, gn.x + 3, gn.y - 7, 6, 4, "#E63946");
            }
            else {
                R(c, gn.x - 9, gn.y - 4, 6, 4, "#4C8DF5");
                R(c, gn.x - 3, gn.y - 3, 4, 3, "#FFFFFF");
                R(c, gn.x + 4, gn.y - 2, 5, 3, "#E63946");
                R(c, gn.x + 10, gn.y, 3, 2, "#F4C9A0");
            }
        },
    });
    const bn = g.bench;
    items.push({
        y: bn.y, f: () => {
            R(c, bn.x - 19, bn.y - 1, 38, 2, "#00000030");
            R(c, bn.x - 16, bn.y - 6, 3, 6, "#8A5A33");
            R(c, bn.x + 13, bn.y - 6, 3, 6, "#8A5A33");
            R(c, bn.x - 18, bn.y - 10, 36, 4, "#C48A52");
            R(c, bn.x - 16, bn.y - 21, 2, 11, "#8A5A33");
            R(c, bn.x + 14, bn.y - 21, 2, 11, "#8A5A33");
            R(c, bn.x - 18, bn.y - 20, 36, 3, "#C48A52");
            R(c, bn.x - 18, bn.y - 15, 36, 3, "#C48A52");
        },
    });
    const bl = w.ball;
    items.push({
        y: bl.y, f: () => {
            R(c, bl.x - 3, bl.y - 1, 6, 2, "#00000040");
            R(c, bl.x - 2, bl.y - 7, 4, 7, "#E64A4A");
            R(c, bl.x - 3, bl.y - 6, 6, 5, "#E64A4A");
            R(c, bl.x - 3, bl.y - 4, 6, 1, "#FFFFFF");
            R(c, bl.x - 2, bl.y - 6, 1, 1, "#FFFFFF");
        },
    });
    items.sort((a, b) => a.y - b.y);
    for (const it of items)
        it.f();
    if (won) {
        drawSit(c, 78, 124, w.breed, t);
        c.save();
        c.translate(78, 124);
        c.scale(3, 3);
        R(c, -4, -15, 3, 3, MUD);
        R(c, -8, -6, 3, 2, MUD);
        R(c, 3, -12, 2, 2, MUD);
        R(c, 0, -26, 3, 2, MUD);
        R(c, 1, -2, 3, 2, MUD);
        R(c, 9, -23, 2, 2, MUD);
        R(c, -11, -3, 3, 3, MUD);
        c.restore();
    }
    for (const b of g.butterflies)
        if (!b.caught) {
            const up = Math.floor(t * 10 + b.t) % 2;
            const by = Math.round(b.y - 12 + Math.sin(t * 5 + b.t) * 2);
            R(c, b.x - 3, by - up * 2, 3, 3, b.c);
            R(c, b.x + 1, by - up * 2, 3, 3, b.c);
            R(c, b.x, by, 1, 3, "#2A2326");
        }
    for (const p of w.particles)
        R(c, p.x, p.y, p.s, p.s, p.c);
    c.font = "bold 8px Inter";
    c.textAlign = "center";
    for (const p of w.pops) {
        c.fillStyle = "#000000AA";
        c.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
        c.fillStyle = p.c;
        c.fillText(p.text, Math.round(p.x), Math.round(p.y));
    }
    c.update();
};

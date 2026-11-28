// Level 2: the kitchen. Same dog, same canvas, new backdrop and objects.
import { R, drawDog, breeds } from "./room.js";
const itemCols = ["#9AA5B1", "#8AD0EA", "#E63946", "#4E5A66"];
const trashBits = [[-14, -1, "#F4F0E6", 3, 3], [-10, 3, "#E9C46A", 4, 2], [-18, 1, "#E76F51", 2, 2], [-12, -5, "#FFFFFF", 3, 3], [-20, 5, "#8AB17D", 2, 2], [-6, 6, "#D4D4D4", 3, 2]];
const backdrop = (c) => {
    R(c, 0, 0, 240, 62, "#F6E7C1");
    for (let i = 0; i < 20; i++)
        for (let j = 0; j < 3; j++)
            R(c, i * 12 + (j % 2) * 6 + 3, 4 + j * 10, 2, 2, "#EBD6A4");
    // backsplash
    R(c, 0, 32, 240, 14, "#FFF6E0");
    for (let x = 0; x < 240; x += 10)
        R(c, x, 32, 1, 14, "#DCCBA6");
    R(c, 0, 39, 240, 1, "#DCCBA6");
    // window
    R(c, 100, 5, 36, 25, "#FFF6E0");
    R(c, 102, 7, 32, 21, "#8FD3F4");
    R(c, 117, 7, 2, 21, "#FFF6E0");
    R(c, 102, 16, 32, 2, "#FFF6E0");
    R(c, 105, 10, 8, 3, "#FFFFFF");
    // upper cabinets
    R(c, 8, 4, 80, 22, "#3B7A75");
    for (let i = 0; i < 4; i++) {
        R(c, 9 + i * 20, 5, 19, 20, "#5BAF9F");
        R(c, 12 + i * 20, 17, 2, 5, "#F2E3C6");
    }
    // counter and lower cabinets
    R(c, 4, 44, 134, 4, "#8A5A33");
    R(c, 4, 44, 134, 1, "#B4804C");
    R(c, 4, 48, 134, 14, "#4E9A94");
    for (let i = 0; i < 6; i++) {
        R(c, 4 + i * 22, 48, 1, 14, "#3B7A75");
        R(c, 12 + i * 22, 52, 4, 2, "#F2E3C6");
    }
    // small kitchen objects on the counter
    R(c, 14, 36, 9, 8, "#E64A4A");
    R(c, 23, 38, 3, 2, "#E64A4A");
    R(c, 16, 34, 5, 2, "#B3402A");
    R(c, 36, 38, 12, 6, "#C9D1D8");
    R(c, 38, 36, 3, 2, "#8C9AA8");
    R(c, 43, 36, 3, 2, "#8C9AA8");
    R(c, 62, 40, 14, 4, "#DDB677");
    R(c, 64, 37, 4, 3, "#F4A261");
    R(c, 69, 38, 4, 2, "#58B957");
    R(c, 90, 40, 18, 4, "#E9D8A6");
    // fridge
    R(c, 191, 5, 38, 58, "#9FB6C2");
    R(c, 193, 7, 34, 54, "#E6F1F5");
    R(c, 193, 28, 34, 2, "#9FB6C2");
    R(c, 197, 14, 2, 9, "#7A8A94");
    R(c, 197, 34, 2, 14, "#7A8A94");
    R(c, 206, 12, 5, 5, "#E63946");
    R(c, 214, 38, 6, 4, "#F4A261");
    R(c, 208, 40, 4, 5, "#4BA3C7");
    // floor
    for (let r = 0; r < 7; r++)
        for (let q = 0; q < 20; q++)
            R(c, q * 12, 62 + r * 12, 12, 12, (r + q) % 2 === 0 ? "#F2E3C6" : "#E3C79A");
    R(c, 0, 62, 240, 2, "#8A5A33");
};
const shelfUnit = (c, k) => {
    R(c, 142, 26, 46, 36, "#8A5A33");
    R(c, 144, 28, 42, 32, "#5E3A1E");
    R(c, 144, 45, 42, 2, "#A87442");
    R(c, 144, 59, 42, 2, "#A87442");
    for (const it of k.items)
        if (!it.fallen)
            drawItem(c, it.x, it.y, it.kind, false);
};
const drawItem = (c, x, y, kind, fallen) => {
    const col = itemCols[kind];
    if (fallen) {
        R(c, x - 5, y - 4, 10, 4, col);
        R(c, x - 4, y - 4, 8, 1, "#FFFFFF66");
        R(c, x + 6, y - 1, 2, 1, col);
        R(c, x - 9, y, 2, 1, col);
        R(c, x + 3, y + 1, 2, 1, "#FFFFFF");
        return;
    }
    if (kind === 0) {
        R(c, x - 4, y - 7, 9, 7, col);
        R(c, x - 5, y - 8, 11, 1, "#6C7A89");
        R(c, x + 5, y - 6, 3, 1, col);
    }
    else if (kind === 1) {
        R(c, x - 3, y - 9, 7, 9, col);
        R(c, x - 3, y - 10, 7, 2, "#E9C46A");
    }
    else if (kind === 2) {
        R(c, x - 3, y - 5, 6, 5, col);
        R(c, x + 3, y - 4, 2, 3, col);
    }
    else {
        R(c, x - 6, y - 3, 12, 3, col);
        R(c, x + 6, y - 2, 5, 1, col);
    }
};
const drawFood = (c, x, y, kind, chew) => {
    if (kind === 0) {
        R(c, x - 5, y - 3, chew ? 6 : 10, 3, "#C0392B");
        R(c, x - 4, y - 4, chew ? 4 : 8, 1, "#E5594A");
    }
    else {
        R(c, x - 4, y - 4, chew ? 5 : 8, 4, "#F4D06F");
        R(c, x - 1, y - 3, 2, 2, "#E0A800");
    }
    if (chew)
        R(c, x + 4, y - 1, 1, 1, "#F4D06F");
};
const drawBox = (c, x, y, stage) => {
    R(c, x - 9, y - 1, 19, 2, "#00000030");
    if (stage === 0) {
        R(c, x - 8, y - 12, 16, 12, "#C89B5E");
        R(c, x - 8, y - 13, 16, 2, "#DDB677");
        R(c, x - 1, y - 13, 2, 13, "#E9D8A6");
        R(c, x - 8, y - 6, 16, 1, "#A97E45");
    }
    else if (stage === 1) {
        R(c, x - 8, y - 11, 16, 11, "#C89B5E");
        R(c, x - 10, y - 17, 6, 4, "#DDB677");
        R(c, x + 4, y - 16, 6, 3, "#DDB677");
        R(c, x + 2, y - 9, 6, 5, "#6B4D2A");
    }
    else {
        R(c, x - 9, y - 3, 18, 3, "#C89B5E");
        R(c, x - 12, y - 5, 5, 2, "#DDB677");
        R(c, x + 8, y - 6, 5, 2, "#DDB677");
        R(c, x - 4, y - 6, 4, 3, "#A97E45");
        R(c, x + 12, y + 1, 4, 2, "#C89B5E");
        R(c, x - 15, y + 2, 4, 2, "#DDB677");
    }
};
export const drawSit = (c, x, y, breed, t) => {
    const b = breeds[breed];
    const bob = Math.floor(t * 4) % 2;
    const wag = Math.floor(t * 8) % 2;
    const hb = -bob;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(3, 3);
    R(c, -12, -1, 26, 2, "#00000030");
    R(c, -13, -4 - wag, 3, 2, b.body);
    R(c, -14, -6 - wag, 2, 3, b.body);
    R(c, -10, -9, 9, 9, b.body);
    R(c, -4, -2, 7, 2, b.tan);
    R(c, -5, -20, 8, 13, b.body);
    R(c, 1, -17, 3, 9, b.tan);
    R(c, 2, -8, 3, 8, b.tan);
    R(c, 2, -2, 5, 2, b.tan);
    R(c, -5, -19, 9, 2, "#E64A4A");
    R(c, 2, -17, 2, 2, "#FFC83D");
    R(c, -2, -28 + hb, 10, 9, b.body);
    R(c, 7, -25 + hb, 6, 4, b.tan);
    R(c, 12, -26 + hb, 2, 2, b.dark);
    R(c, 4, -26 + hb, 2, 2, "#FFFFFF");
    R(c, 5, -26 + hb, 1, 2, "#111111");
    R(c, -4, -27 + hb, 4, 9, b.dark);
    R(c, 8, -21 + hb, 4, 1, "#EE7C94");
    R(c, 1, -31 + hb, 5, 3, "#FFC83D");
    R(c, 2, -34 + hb, 3, 3, "#FF5E5B");
    R(c, 3, -36 + hb, 1, 2, "#FFFFFF");
    R(c, 6, -6, 8, 3, "#C0392B");
    R(c, 7, -7, 6, 1, "#E5594A");
    c.restore();
    if (Math.floor(t * 5) % 2 === 0) {
        R(c, x + 40, y - 90, 3, 3, "#FFC83D");
        R(c, x - 40, y - 70, 3, 3, "#FFFFFF");
    }
    else {
        R(c, x + 46, y - 60, 3, 3, "#FFFFFF");
        R(c, x - 34, y - 95, 3, 3, "#FFC83D");
    }
};
export const drawKitchen = (c, w, t, won) => {
    const k = w.k;
    c.reset();
    c.scale(2, 2);
    if (w.shake > 0)
        c.translate(Math.round((Math.random() - 0.5) * 2 * w.shake), 0);
    backdrop(c);
    shelfUnit(c, k);
    // mat
    const m = k.mat;
    R(c, m.x - 22, m.y - 10, 44, 20, "#2F6F9F");
    R(c, m.x - 20, m.y - 8, 40, 16, "#4BA3C7");
    for (let i = 0; i < 5; i++)
        R(c, m.x - 16 + i * 8, m.y - 3, 4, 6, "#F4D06F");
    if (m.stage >= 1) {
        R(c, m.x + 10, m.y - 10, 12, 4, "#2F6F9F");
        R(c, m.x + 12, m.y - 9, 8, 2, "#8AD0EA");
    }
    if (m.stage >= 2) {
        R(c, m.x - 10, m.y - 2, 8, 5, "#1E3A52");
        R(c, m.x - 9, m.y - 1, 6, 3, "#C9A66B");
    }
    if (m.stage >= 3) {
        R(c, m.x - 26, m.y - 4, 4, 2, "#4BA3C7");
        R(c, m.x + 22, m.y + 3, 5, 2, "#F4D06F");
        R(c, m.x + 2, m.y + 12, 4, 2, "#4BA3C7");
        R(c, m.x + 2, m.y + 2, 9, 5, "#1E3A52");
    }
    for (const it of k.items)
        if (it.fallen)
            drawItem(c, it.x, it.y, it.kind, true);
    k.bowls.forEach((b) => b.kib.forEach((p, i) => R(c, p.x, p.y, 2, 2, i % 2 === 0 ? "#B5651D" : "#8A4B14")));
    if (k.bin.tipped)
        for (const b of trashBits)
            R(c, k.bin.x + b[0], k.bin.y + b[1], b[3], b[4], b[2]);
    const items = [];
    const dg = w.dog;
    if (!won)
        items.push({ y: dg.y, f: () => drawDog(c, dg.x, dg.y, dg.dir, w.breed, dg.walk, dg.act, dg.actT) });
    if (dg.carry >= 0 && !won) {
        const f = k.foods[dg.carry];
        items.push({ y: dg.y + 1, f: () => drawFood(c, dg.x + dg.dir * 14, dg.y - 3, f.kind, f.chew) });
    }
    const bn = k.bin;
    items.push({
        y: bn.y, f: () => {
            R(c, bn.x - 8, bn.y - 1, 17, 2, "#00000030");
            if (!bn.tipped) {
                R(c, bn.x - 5, bn.y - 14, 10, 14, "#8C9AA8");
                R(c, bn.x - 6, bn.y - 16, 12, 3, "#5A6672");
                R(c, bn.x - 3, bn.y - 12, 1, 10, "#C9D1D8");
                R(c, bn.x + 1, bn.y - 12, 1, 10, "#C9D1D8");
            }
            else {
                R(c, bn.x - 7, bn.y - 10, 14, 10, "#8C9AA8");
                R(c, bn.x - 9, bn.y - 9, 3, 8, "#2F3740");
                R(c, bn.x + 7, bn.y - 11, 3, 12, "#5A6672");
                R(c, bn.x + 11, bn.y - 3, 5, 3, "#5A6672");
            }
        },
    });
    for (const b of k.bowls)
        items.push({
            y: b.y, f: () => {
                R(c, b.x - 6, b.y - 1, 13, 2, "#00000030");
                R(c, b.x - 5, b.y - (b.spilled ? 3 : 4), 11, b.spilled ? 3 : 4, "#E64A4A");
                R(c, b.x - 5, b.y - (b.spilled ? 3 : 4), 11, 1, "#FF8A8A");
                if (!b.spilled)
                    R(c, b.x - 4, b.y - 6, 9, 2, "#B5651D");
            },
        });
    for (const b of k.bags)
        items.push({
            y: b.y, f: () => {
                R(c, b.x - 8, b.y - 1, 16, 2, "#00000030");
                if (!b.spilled) {
                    R(c, b.x - 6, b.y - 13, 12, 13, b.c);
                    R(c, b.x - 6, b.y - 13, 12, 2, "#00000022");
                    R(c, b.x - 3, b.y - 18, 3, 6, "#58B957");
                    R(c, b.x + 1, b.y - 17, 3, 5, "#F4A261");
                    R(c, b.x - 1, b.y - 11, 3, 4, "#FFFFFF66");
                }
                else {
                    R(c, b.x - 8, b.y - 8, 14, 8, b.c);
                    R(c, b.x - 8, b.y - 8, 14, 1, "#00000022");
                    R(c, b.x + 8, b.y - 3, 4, 4, "#E63946");
                    R(c, b.x + 13, b.y - 1, 3, 3, "#F4D06F");
                    R(c, b.x - 13, b.y - 2, 5, 2, "#F4A261");
                    R(c, b.x + 2, b.y + 1, 5, 2, "#58B957");
                }
            },
        });
    for (const b of k.boxes)
        items.push({ y: b.y, f: () => drawBox(c, b.x, b.y, b.stage) });
    for (const ch of k.chairs)
        items.push({
            y: ch.y, f: () => {
                R(c, ch.x - 6, ch.y - 1, 13, 2, "#00000030");
                R(c, ch.x - 5, ch.y - 8, 2, 8, "#8A5A33");
                R(c, ch.x + 3, ch.y - 8, 2, 8, "#8A5A33");
                R(c, ch.x - 6, ch.y - 11, 13, 3, "#C95A41");
                R(c, ch.face === 1 ? ch.x - 6 : ch.x + 4, ch.y - 22, 3, 11, "#A5472F");
            },
        });
    items.push({
        y: 99, f: () => {
            R(c, 99, 98, 62, 2, "#00000030");
            R(c, 102, 85, 3, 13, "#8A5A33");
            R(c, 155, 85, 3, 13, "#8A5A33");
            R(c, 100, 72, 60, 10, "#C48A52");
            R(c, 100, 72, 60, 1, "#DDB677");
            R(c, 100, 82, 60, 3, "#8A5A33");
            R(c, 126, 74, 8, 4, "#FFF6E0");
        },
    });
    k.foods.forEach((f, i) => {
        if (dg.carry === i)
            return;
        items.push({ y: f.y < 90 ? 100 : f.y, f: () => drawFood(c, f.x, f.y, f.kind, f.chew) });
    });
    items.sort((a, b) => a.y - b.y);
    for (const it of items)
        it.f();
    if (won)
        drawSit(c, 62, 124, w.breed, t);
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

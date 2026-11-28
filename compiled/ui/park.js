// Level 4: the dog park. Own canvas, same dachshund sprite, new backdrop, objects and five other dogs.
import { R, drawDog } from "./room.js";
import { drawSit } from "./kitchen.js";
export const parkStage = new Canvas(480, 270);
export const DIG_PATCH = { x0: 176, y0: 98, x1: 226, y1: 126 };
export const dogNames = ["Golden", "Fluffy", "Corgi", "Grey", "Dalmatian"];
const kinds = [
    { s: 1.15, body: "#E0A94A", fluff: "#F4CB7A", ear: "#B9822E" },
    { s: 0.7, body: "#FFFFFF", fluff: "#EEF0FA", ear: "#DADCEC" },
    { s: 0.85, body: "#E58F3E", fluff: "#FFFFFF", ear: "#C26E22" },
    { s: 1.4, body: "#8A94A0", fluff: "#AEB7C2", ear: "#5E6872" },
    { s: 1.1, body: "#FFFFFF", fluff: "#FFFFFF", ear: "#2A2326" },
];
export const newPark = (breed) => {
    const pup = (kind, x, y) => ({ kind, x, y, dir: 1, walk: 0, mv: false, mode: "idle", t: 1, tx: x, ty: y, met: false, toy: -1 });
    const toy = (x, y, kind) => ({ x, y, vx: 0, vy: 0, kind, carried: false, got: false, thrown: false });
    return {
        breed,
        dog: { x: 120, y: 84, dir: 1, walk: 0, act: "", actT: 0, carry: -1 },
        dogs: [pup(0, 50, 82), pup(1, 190, 72), pup(2, 150, 116), pup(3, 210, 112), pup(4, 80, 122)],
        toys: [toy(60, 104, 0), toy(150, 112, 0), toy(100, 78, 1), toy(190, 74, 0)],
        knocks: [
            { x: 40, y: 80, kind: 0, down: false }, { x: 54, y: 90, kind: 0, down: false }, { x: 196, y: 88, kind: 0, down: false },
            { x: 78, y: 72, kind: 1, down: false }, { x: 160, y: 72, kind: 1, down: false }, { x: 220, y: 64, kind: 2, down: false },
        ],
        bowls: [{ x: 30, y: 118, tx: 30, ty: 118, spilled: false }, { x: 100, y: 126, tx: 100, ty: 126, spilled: false }],
        holes: [],
        particles: [],
        pops: [],
        shake: 0,
    };
};
const backdrop = (c) => {
    R(c, 0, 0, 240, 16, "#8FD3F4");
    R(c, 70, 5, 18, 4, "#FFFFFF");
    R(c, 75, 3, 9, 3, "#FFFFFF");
    R(c, 150, 8, 16, 3, "#FFFFFF");
    for (let r = 0; r < 8; r++)
        R(c, 0, 42 + r * 12, 240, 12, r % 2 === 0 ? "#5CBF5A" : "#52B452");
    for (let i = 0; i < 40; i++)
        R(c, (i * 37) % 236, 48 + ((i * 53) % 84), 1, 2, "#3E8E41");
    // far hedge and fence
    R(c, 0, 14, 240, 28, "#3E8E41");
    for (let x = 0; x < 240; x += 6)
        R(c, x, 14 + (x % 12 === 0 ? 0 : 2), 4, 3, "#58B957");
    for (let x = 0; x < 240; x += 10) {
        R(c, x, 26, 8, 16, "#D9B07A");
        R(c, x, 26, 1, 16, "#B4804C");
        R(c, x + 2, 24, 4, 2, "#D9B07A");
    }
    R(c, 0, 30, 240, 2, "#8A5A33");
    R(c, 0, 38, 240, 2, "#8A5A33");
    R(c, 0, 41, 240, 2, "#6E4526");
    // gate
    R(c, 106, 18, 28, 25, "#8A5A33");
    R(c, 108, 20, 24, 23, "#B4804C");
    R(c, 119, 20, 2, 23, "#8A5A33");
    R(c, 108, 28, 24, 2, "#8A5A33");
    R(c, 108, 36, 24, 2, "#8A5A33");
    R(c, 110, 16, 20, 3, "#8A5A33");
    // paths
    R(c, 106, 43, 28, 92, "#B4804C");
    R(c, 108, 43, 24, 92, "#E3C79A");
    R(c, 36, 64, 72, 10, "#B4804C");
    R(c, 36, 65, 72, 8, "#E3C79A");
    R(c, 132, 64, 72, 10, "#B4804C");
    R(c, 132, 65, 72, 8, "#E3C79A");
    for (let y = 46; y < 135; y += 10) {
        R(c, 111, y, 8, 5, "#C9A66B");
        R(c, 121, y + 5, 8, 4, "#C9A66B");
    }
    // digging patch
    const d = DIG_PATCH;
    R(c, d.x0 - 2, d.y0 - 2, d.x1 - d.x0 + 4, d.y1 - d.y0 + 4, "#8A5A33");
    R(c, d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0, "#C99A5E");
    for (let i = 0; i < 14; i++)
        R(c, d.x0 + 3 + ((i * 17) % 44), d.y0 + 3 + ((i * 11) % 22), 2, 1, "#A97E45");
    R(c, d.x0 + 2, d.y0 - 12, 2, 10, "#8A5A33");
    R(c, d.x0 - 2, d.y0 - 16, 16, 6, "#F2E3C6");
    R(c, d.x0, d.y0 - 14, 3, 2, "#8A5A33");
    R(c, d.x0 + 5, d.y0 - 14, 6, 2, "#8A5A33");
    // agility: weave poles and tunnel
    for (let i = 0; i < 6; i++) {
        R(c, 140 + i * 8, 84, 2, 12, "#FFFFFF");
        R(c, 140 + i * 8, 88, 2, 2, "#4C8DF5");
        R(c, 140 + i * 8, 93, 2, 2, "#4C8DF5");
    }
    R(c, 14, 100, 30, 12, "#3B6FD0");
    R(c, 16, 98, 26, 3, "#4C8DF5");
    R(c, 14, 104, 6, 8, "#1B2F6B");
    R(c, 38, 104, 6, 8, "#1B2F6B");
    R(c, 26, 100, 2, 12, "#2A4FA0");
    // benches (decor)
    for (const bx of [30, 200]) {
        R(c, bx - 14, 53, 28, 2, "#00000030");
        R(c, bx - 12, 48, 2, 6, "#6E4526");
        R(c, bx + 10, 48, 2, 6, "#6E4526");
        R(c, bx - 14, 46, 28, 3, "#C48A52");
        R(c, bx - 14, 38, 28, 2, "#C48A52");
        R(c, bx - 14, 42, 28, 2, "#C48A52");
        R(c, bx - 12, 38, 2, 9, "#6E4526");
        R(c, bx + 10, 38, 2, 9, "#6E4526");
    }
    // trees and bushes
    for (const tx of [66, 172, 236, 4]) {
        R(c, tx - 3, 26, 6, 26, "#7A4A26");
        R(c, tx - 3, 26, 2, 26, "#5E3A1E");
        R(c, tx - 15, 4, 30, 24, "#2F7D3A");
        R(c, tx - 11, 0, 22, 8, "#3E8E41");
        R(c, tx - 8, 8, 5, 4, "#58B957");
        R(c, tx + 3, 15, 5, 4, "#58B957");
        R(c, tx - 12, 20, 4, 3, "#58B957");
        R(c, tx - 10, 51, 20, 2, "#00000030");
    }
    for (const bx of [92, 150, 18]) {
        R(c, bx - 8, 40, 16, 10, "#2F7D3A");
        R(c, bx - 5, 37, 10, 6, "#3E8E41");
        R(c, bx + 2, 41, 2, 2, "#E63946");
    }
};
const drawPup = (c, d, kind, t, hop, excited) => {
    const k = kinds[kind];
    const lh = kind === 2 ? 2 : 4;
    const step = d.mv ? Math.floor(d.walk * 8) % 2 : 0;
    const wag = Math.floor(t * (excited ? 14 : 6)) % 2;
    c.save();
    c.translate(Math.round(d.x), Math.round(d.y - hop));
    c.scale(d.dir < 0 ? -k.s : k.s, k.s);
    R(c, -9, -1 + hop / k.s, 18, 2, "#00000030");
    R(c, -6, -lh - (step ? 1 : 0), 2, lh, k.ear);
    R(c, -2, -lh - (step ? 0 : 1), 2, lh, k.ear);
    R(c, 1, -lh - (step ? 0 : 1), 2, lh, k.ear);
    R(c, 4, -lh - (step ? 1 : 0), 2, lh, k.ear);
    R(c, -7, -lh - 6, 14, 7, k.body);
    R(c, 3, -lh - 5, 4, 5, k.fluff);
    if (kind === 0 || kind === 1) {
        R(c, -8, -lh - 7, 1, 6, k.fluff);
        R(c, -6, -lh - 7, 10, 1, k.fluff);
        R(c, -7, -lh, 12, 1, k.fluff);
    }
    if (kind === 4) {
        R(c, -5, -lh - 5, 2, 2, "#111111");
        R(c, 0, -lh - 4, 2, 2, "#111111");
        R(c, -3, -lh - 1, 2, 1, "#111111");
        R(c, 3, -lh - 6, 2, 1, "#111111");
    }
    R(c, -9, -lh - 8 - wag, 2, 4, k.body);
    R(c, 5, -lh - 11, 7, 7, k.body);
    R(c, 10, -lh - 8, 3, 3, k.fluff);
    R(c, 12, -lh - 8, 1, 1, "#111111");
    R(c, 9, -lh - 10, 1, 1, "#111111");
    if (kind === 2)
        R(c, 5, -lh - 16, 3, 6, k.ear);
    else
        R(c, 4, -lh - 11, 3, 6, k.ear);
    if (kind === 1)
        R(c, 6, -lh - 12, 5, 1, k.fluff);
    if (kind === 4)
        R(c, 6, -lh - 10, 2, 2, "#111111");
    c.restore();
};
const drawKnock = (c, k) => {
    const { x, y } = k;
    if (k.kind === 0) {
        if (!k.down) {
            R(c, x - 3, y - 2, 7, 2, "#F4A261");
            R(c, x - 2, y - 6, 5, 4, "#FF7A3D");
            R(c, x - 1, y - 9, 3, 3, "#FF7A3D");
            R(c, x - 2, y - 5, 5, 1, "#FFFFFF");
        }
        else {
            R(c, x - 6, y - 3, 8, 4, "#FF7A3D");
            R(c, x + 2, y - 4, 3, 6, "#F4A261");
            R(c, x - 4, y - 2, 1, 2, "#FFFFFF");
        }
    }
    else if (k.kind === 1) {
        if (!k.down) {
            R(c, x - 8, y - 9, 2, 9, "#8A5A33");
            R(c, x + 7, y - 9, 2, 9, "#8A5A33");
            R(c, x - 8, y - 8, 17, 2, "#E63946");
            R(c, x - 8, y - 4, 17, 2, "#FFFFFF");
        }
        else {
            R(c, x - 11, y - 3, 2, 5, "#8A5A33");
            R(c, x - 9, y - 2, 17, 2, "#E63946");
            R(c, x - 3, y + 1, 17, 2, "#FFFFFF");
            R(c, x + 12, y - 4, 2, 5, "#8A5A33");
        }
    }
    else {
        R(c, k.x - 6, y - 1, 13, 2, "#00000030");
        if (!k.down) {
            R(c, x - 5, y - 12, 10, 12, "#3E8E6A");
            R(c, x - 6, y - 14, 12, 3, "#2A6A4C");
            R(c, x - 3, y - 10, 1, 8, "#6FC4A0");
        }
        else {
            R(c, x - 6, y - 9, 12, 9, "#3E8E6A");
            R(c, x - 8, y - 8, 3, 7, "#1E3A30");
            R(c, x + 7, y - 3, 3, 3, "#F4F0E6");
            R(c, x + 11, y - 1, 3, 2, "#E9C46A");
            R(c, x + 4, y + 2, 4, 2, "#8AB17D");
        }
    }
};
const drawToy = (c, x, y, kind) => {
    if (kind === 0) {
        R(c, x - 3, y - 1, 6, 2, "#00000030");
        R(c, x - 2, y - 5, 5, 5, "#C8F03C");
        R(c, x - 2, y - 3, 5, 1, "#FFFFFF");
        R(c, x - 1, y - 5, 1, 1, "#FFFFFF");
    }
    else {
        R(c, x - 4, y - 3, 9, 2, "#F4F0E6");
        R(c, x - 5, y - 4, 2, 2, "#F4F0E6");
        R(c, x - 5, y - 2, 2, 2, "#F4F0E6");
        R(c, x + 4, y - 4, 2, 2, "#F4F0E6");
        R(c, x + 4, y - 2, 2, 2, "#F4F0E6");
    }
};
export const drawPark = (c, w, t, won) => {
    const p = w;
    c.reset();
    c.scale(2, 2);
    if (p.shake > 0)
        c.translate(Math.round((Math.random() - 0.5) * 2 * p.shake), 0);
    backdrop(c);
    for (const h of p.holes) {
        R(c, h.x - 5, h.y - 3, 10, 6, "#7A5233");
        R(c, h.x - 3, h.y - 2, 6, 4, "#3E2A18");
        R(c, h.x + 5, h.y - 2, 4, 2, "#7A5233");
        R(c, h.x - 8, h.y + 2, 3, 1, "#5A3A22");
    }
    for (const b of p.bowls)
        if (b.spilled) {
            R(c, b.x - 9, b.y - 1, 21, 3, "#8AD0EA");
            R(c, b.x - 6, b.y - 2, 11, 1, "#BDE8F8");
        }
    const items = [];
    const dg = p.dog;
    if (!won)
        items.push({ y: dg.y, f: () => drawDog(c, dg.x, dg.y, dg.dir, p.breed, dg.walk, dg.act, dg.actT) });
    if (!won)
        p.dogs.forEach((d) => items.push({ y: d.y, f: () => drawPup(c, d, d.kind, t + d.kind, 0, d.mode !== "idle" || d.met) }));
    for (const k of p.knocks)
        items.push({ y: k.y, f: () => drawKnock(c, k) });
    for (const b of p.bowls)
        items.push({
            y: b.y, f: () => {
                R(c, b.x - 6, b.y - 1, 13, 2, "#00000030");
                if (!b.spilled) {
                    R(c, b.x - 5, b.y - 4, 11, 4, "#4BA3C7");
                    R(c, b.x - 4, b.y - 5, 9, 2, "#8AD0EA");
                }
                else {
                    R(c, b.x - 4, b.y - 5, 8, 4, "#4BA3C7");
                    R(c, b.x - 3, b.y - 5, 6, 1, "#8AD0EA");
                }
            },
        });
    for (const s of p.toys)
        items.push({
            y: s.carried ? dg.y + 1 : s.y, f: () => {
                if (s.carried)
                    drawToy(c, dg.x + dg.dir * 12, dg.y - 2, s.kind);
                else
                    drawToy(c, s.x, s.y, s.kind);
            },
        });
    items.sort((a, b) => a.y - b.y);
    for (const it of items)
        it.f();
    if (won) {
        drawSit(c, 62, 124, p.breed, t);
        const spots = [[12, 126], [112, 124], [28, 133], [100, 133], [120, 131]];
        p.dogs.forEach((d, i) => {
            const hop = Math.abs(Math.sin(t * 7 + i * 1.3)) * 5;
            drawPup(c, { x: spots[i][0], y: spots[i][1], dir: i % 2 === 0 ? 1 : -1, walk: 0, mv: false }, d.kind, t + i, hop, true);
        });
        for (let i = 0; i < 14; i++) {
            const fx = (i * 41 + Math.floor(t * 30)) % 236;
            const fy = (i * 23 + Math.floor(t * 40) + i * 9) % 100;
            R(c, fx, fy, 2, 2, ["#FFC83D", "#FF5E5B", "#4C8DF5", "#58B957", "#F48FB8"][i % 5]);
        }
    }
    for (const q of p.particles)
        R(c, q.x, q.y, q.s, q.s, q.c);
    c.font = "bold 8px Inter";
    c.textAlign = "center";
    for (const q of p.pops) {
        c.fillStyle = "#000000AA";
        c.fillText(q.text, Math.round(q.x) + 1, Math.round(q.y) + 1);
        c.fillStyle = q.c;
        c.fillText(q.text, Math.round(q.x), Math.round(q.y));
    }
    c.update();
};
drawPark(parkStage, newPark(0), 0, false);

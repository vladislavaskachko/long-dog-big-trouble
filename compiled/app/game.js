import { newWorld, drawRoom, stage, CARPET } from "../ui/room.js";
import { drawKitchen } from "../ui/kitchen.js";
import { drawGarden } from "../ui/garden.js";
let w = newWorld(0);
let phase = "title";
let breed = 0;
let level = 0;
const unlocked = signal(false).stored("kitchen-unlocked");
const gardenUnlocked = signal(false).stored("garden-unlocked");
let printCd = 0;
let mx = 0, my = 0;
let score = 0, chaos = 0, combo = 0, lastAct = 0;
let msg = "", msgT = 0;
let kicks = 0, kickCd = 0, winAt = 0;
const snapshot = () => ({
    phase, breed, level, unlocked: unlocked.value, gardenUnlocked: gardenUnlocked.value, score, chaos: Math.min(100, Math.round(chaos)), combo, message: msg, carrying: w.dog.carry >= 0,
});
export const data = signal(snapshot());
let lastKey = "";
const sync = () => {
    const s = snapshot();
    const key = `${s.phase}|${s.breed}|${s.level}|${s.unlocked}|${s.gardenUnlocked}|${s.score}|${s.chaos}|${s.combo}|${s.message}|${s.carrying}`;
    if (key !== lastKey) {
        lastKey = key;
        data.value = s;
    }
};
// ---- effects
const burst = (x, y, cols, n, speed) => {
    for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
        w.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.6, life: 0.6 + Math.random() * 0.4, max: 1, c: cols[i % cols.length], s: Math.random() < 0.4 ? 2 : 1, g: 160 });
    }
};
const award = (pts, label, x, y, extra = 0) => {
    const now = Date.now();
    combo = now - lastAct < 3500 && combo > 0 ? combo + 1 : 1;
    lastAct = now;
    const gain = pts * 10 + extra + (combo - 1) * 5;
    score += gain;
    chaos += pts;
    msg = label + (combo >= 2 ? ` COMBO x${combo}!` : "");
    msgT = 2;
    w.pops.push({ x, y: y - 14, t: 1, text: `+${gain}`, c: "#FFC83D" });
    w.shake = Math.max(w.shake, pts >= 7 ? 1.5 : 0);
};
// ---- world helpers
const mouth = () => w.dog.x + w.dog.dir * 14;
const near = (x, y) => Math.hypot(mouth() - x, (w.dog.y - y) * 1.2);
const LIMIT = 19;
const dropBook = () => {
    const i = w.books.findIndex((b) => !b.fallen);
    if (i < 0)
        return false;
    const b = w.books[i];
    b.fallen = true;
    b.tx = 148 + i * 12;
    b.ty = 54 + (i % 2) * 6;
    burst(b.x + 2, b.y, [b.c, "#FFFFFF", "#F2E3C6"], 8, 40);
    award(4, "BOOK DROPPED!", b.x, b.y);
    return true;
};
const pullCushion = (i) => {
    const m = w.cushions[i];
    m.off = true;
    m.tx = i === 0 ? 26 : 54;
    m.ty = i === 0 ? 66 : 82;
    burst(m.x + 8, m.y + 4, [m.c, m.l, "#FFFFFF"], 12, 50);
    award(8, "CUSHION PULLED!", m.x + 8, m.y);
};
const tearBox = () => {
    const b = w.box;
    b.stage++;
    burst(b.x, b.y - 8, ["#C89B5E", "#DDB677", "#A97E45"], 16, 60);
    award(7, b.stage === 1 ? "BOX TORN!" : "BOX SHREDDED!", b.x, b.y - 10);
};
const tipBin = () => {
    w.bin.tipped = true;
    burst(w.bin.x - 8, w.bin.y - 6, ["#F4F0E6", "#E9C46A", "#E76F51", "#8AB17D"], 16, 60);
    award(12, "TRASH BIN TIPPED!", w.bin.x, w.bin.y - 12);
};
const knockPlant = () => {
    w.plant.stage = 1;
    burst(w.plant.x, w.plant.y - 8, ["#5A3A22", "#58B957", "#3E8E41"], 14, 50);
    award(5, "PLANT KNOCKED OVER!", w.plant.x, w.plant.y - 14);
};
const scatterSoil = () => {
    const from = w.plant.stage;
    w.plant.stage = 2;
    burst(w.plant.x + 8, w.plant.y - 4, ["#5A3A22", "#7A5233", "#3E2A18"], 26, 80);
    award(from === 0 ? 12 : 7, "SOIL EVERYWHERE!", w.plant.x, w.plant.y - 14);
};
const grab = (i) => {
    w.dog.carry = i;
    w.dog.carryT = 0;
    const s = w.slippers[i];
    if (!s.got) {
        s.got = true;
        award(4, "SLIPPER SNATCHED!", s.x, s.y);
    }
};
const kickBall = (power) => {
    const b = w.ball;
    b.vx = w.dog.dir * power + mx * 20;
    b.vy = my * power * 0.6;
    kicks++;
    if (kicks <= 10)
        award(1, "BALL!", b.x, b.y - 6);
    else
        award(0, "BALL!", b.x, b.y - 6, 5);
};
const slide = (m, minY = 54) => {
    m.tx = Math.max(14, Math.min(226, m.x + w.dog.dir * 18));
    m.ty = Math.max(minY, Math.min(128, m.y + my * 10));
    burst(m.x, m.y, ["#F2E3C6"], 4, 20);
};
// ---- kitchen
const KMIN = 68;
const fallPos = [[146, 70], [160, 68], [176, 72], [184, 68]];
const nearKShelf = () => w.dog.y <= 80 && w.dog.x > 128 && w.dog.x < 196;
const spillBowl = (i) => {
    const b = w.k.bowls[i];
    if (b.spilled)
        return;
    b.spilled = true;
    for (let n = 0; n < 16; n++)
        b.kib.push({ x: Math.round(b.x + (Math.random() - 0.5) * 38 + w.dog.dir * 8), y: Math.round(Math.max(68, Math.min(130, b.y + (Math.random() - 0.5) * 9 - 2))) });
    burst(b.x, b.y - 4, ["#B5651D", "#8A4B14", "#D08A3C"], 16, 55);
    award(6, "KIBBLE EVERYWHERE!", b.x, b.y - 8);
};
const pushBowl = (i) => { slide(w.k.bowls[i], KMIN); spillBowl(i); };
const tipKBin = () => {
    const b = w.k.bin;
    b.tipped = true;
    burst(b.x - 8, b.y - 6, ["#F4F0E6", "#E9C46A", "#E76F51", "#8AB17D"], 16, 60);
    award(12, "TRASH BIN TIPPED!", b.x, b.y - 12);
};
const spillBag = (i) => {
    const b = w.k.bags[i];
    b.spilled = true;
    burst(b.x, b.y - 8, ["#E63946", "#F4A261", "#58B957", "#F4D06F"], 16, 55);
    award(7, "GROCERIES EVERYWHERE!", b.x, b.y - 12);
};
const dragBag = (i) => {
    const b = w.k.bags[i];
    slide(b, KMIN);
    if (!b.moved) {
        b.moved = true;
        award(3, "BAG DRAGGED!", b.x, b.y - 12);
    }
};
const tearKBox = (i) => {
    const b = w.k.boxes[i];
    b.stage++;
    burst(b.x, b.y - 8, ["#C89B5E", "#DDB677", "#A97E45"], 16, 60);
    award(7, b.stage === 1 ? "BOX TORN!" : "BOX SHREDDED!", b.x, b.y - 10);
};
const pushChair = (i) => {
    const ch = w.k.chairs[i];
    slide(ch, KMIN);
    if (!ch.moved) {
        ch.moved = true;
        award(3, "CHAIR SHOVED!", ch.x, ch.y - 22);
    }
};
const dropKItem = () => {
    const i = w.k.items.findIndex((it) => !it.fallen);
    if (i < 0)
        return;
    const it = w.k.items[i];
    it.fallen = true;
    it.tx = fallPos[i][0];
    it.ty = fallPos[i][1];
    burst(it.x, it.y - 4, ["#FFFFFF", "#9AA5B1", "#E63946"], 10, 50);
    award(4, "CRASH!", it.x, it.y - 10);
};
const grabFood = (i) => {
    w.dog.carry = i;
    w.dog.carryT = 0;
    const f = w.k.foods[i];
    if (!f.got) {
        f.got = true;
        award(4, "FOOD STOLEN!", f.x, f.y - 6);
    }
};
// ---- garden
const hurtFlower = (i, dig) => {
    const f = w.g.flowers[i];
    if (f.s >= 2)
        return;
    const from = f.s;
    f.s = dig ? 2 : f.s + 1;
    burst(f.x, f.y - 6, [f.c, "#FFFFFF", "#58B957"], 10, 45);
    award(f.s - from === 2 ? 5 : f.s === 1 ? 2 : 3, f.s === 1 ? "FLOWER BENT!" : "FLOWERS EVERYWHERE!", f.x, f.y - 12);
};
const addLeaves = (x, y, n) => {
    const cols = ["#E0923A", "#C86B2A", "#58B957", "#F4B860"];
    for (let i = 0; i < n; i++)
        w.g.leaves.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 24, c: cols[i % 4] });
    if (w.g.leaves.length > 70)
        w.g.leaves.splice(0, w.g.leaves.length - 70);
};
const tipPot = (i) => {
    const p = w.g.pots[i];
    if (p.stage > 0)
        return;
    p.stage = 1;
    burst(p.x, p.y - 8, ["#5A3A22", "#58B957", "#FF5E5B"], 14, 50);
    award(6, "POT KNOCKED OVER!", p.x, p.y - 14);
};
const scatterPot = (i) => {
    const p = w.g.pots[i];
    if (p.stage >= 2)
        return;
    const from = p.stage;
    p.stage = 2;
    burst(p.x + 6, p.y - 4, ["#5A3A22", "#7A5233", "#3E2A18"], 24, 80);
    award(from === 0 ? 10 : 4, "SOIL EVERYWHERE!", p.x, p.y - 14);
};
const spillCan = () => {
    const cn = w.g.can;
    if (cn.spilled)
        return;
    cn.spilled = true;
    burst(cn.x + 8, cn.y - 4, ["#6EC3F0", "#A8E0F8", "#FFFFFF"], 18, 55);
    award(8, "WATER EVERYWHERE!", cn.x, cn.y - 12);
};
const dropTool = (i) => {
    const tl = w.g.tools[i];
    if (tl.fallen)
        return;
    tl.fallen = true;
    tl.ty = tl.y + 14;
    burst(tl.x, tl.y - 10, ["#9AA5B1", "#8A5A33"], 8, 40);
    award(4, "CLATTER!", tl.x, tl.y - 14);
};
const chewBush = (i) => {
    const b = w.g.bushes[i];
    if (b.chewed)
        return;
    b.chewed = true;
    addLeaves(b.x, b.y - 4, 16);
    burst(b.x, b.y - 8, ["#58B957", "#3E8E41", "#E63946"], 14, 50);
    award(7, "BUSH CHEWED!", b.x, b.y - 18);
};
const scatterPile = (i) => {
    const p = w.g.piles[i];
    if (p.scattered)
        return;
    p.scattered = true;
    addLeaves(p.x, p.y - 3, 18);
    award(6, "LEAVES EVERYWHERE!", p.x, p.y - 10);
};
const gnomeHit = (smash) => {
    const g = w.g.gnome;
    if (g.stage >= 2 || (!smash && g.stage >= 1))
        return;
    const from = g.stage;
    g.stage = smash ? 2 : 1;
    burst(g.x, g.y - 8, ["#4C8DF5", "#E63946", "#FFFFFF"], 12, 50);
    award(smash ? (from === 0 ? 8 : 5) : 5, smash ? "GNOME SMASHED!" : "GNOME DOWN!", g.x, g.y - 20);
};
const catchFly = (i) => {
    const b = w.g.butterflies[i];
    b.caught = true;
    burst(b.x, b.y - 10, [b.c, "#FFFFFF"], 8, 40);
    award(4, "BUTTERFLY CAUGHT!", b.x, b.y - 18);
};
const makeHole = (pts) => {
    const d = w.dog;
    const hx = Math.max(14, Math.min(226, Math.round(mouth())));
    const hy = Math.max(56, Math.min(128, Math.round(d.y - 1)));
    w.g.holes.push({ x: hx, y: hy });
    if (w.g.holes.length > 10)
        w.g.holes.shift();
    w.g.muddy = 10;
    digs++;
    burst(hx, hy, ["#7A5233", "#5A3A22", "#C58B52"], 16, 70);
    if (!pts)
        return;
    if (digs <= 4)
        award(5, "HOLE DUG!", hx, hy - 4);
    else
        award(0, "DIG DIG DIG!", hx, hy - 4, 30);
};
const gardenCands = (mode) => {
    const g = w.g;
    const c = [];
    if (mode !== "dig") {
        g.flowers.forEach((f, i) => c.push({ d: near(f.x, f.y), run: () => hurtFlower(i, false) }));
        g.butterflies.forEach((b, i) => { if (!b.caught)
            c.push({ d: near(b.x, b.y) + 4, run: () => catchFly(i) }); });
        c.push({ d: near(w.ball.x, w.ball.y) - 3, run: () => kickBall(mode === "push" ? 130 : 60) });
        g.piles.forEach((p, i) => c.push({ d: near(p.x, p.y), run: () => scatterPile(i) }));
        g.tools.forEach((t, i) => c.push({ d: near(t.x, t.y), run: () => dropTool(i) }));
    }
    if (mode === "bite") {
        g.bushes.forEach((b, i) => c.push({ d: near(b.x, b.y), run: () => chewBush(i) }));
        c.push({ d: near(g.gnome.x, g.gnome.y), run: () => gnomeHit(true) });
        c.push({ d: near(g.can.x, g.can.y), run: spillCan });
        g.pots.forEach((p, i) => c.push({ d: near(p.x, p.y), run: () => tipPot(i) }));
    }
    else if (mode === "push") {
        g.pots.forEach((p, i) => c.push({ d: near(p.x, p.y), run: () => (p.stage === 0 ? tipPot(i) : slide(p, 56)) }));
        c.push({ d: near(g.can.x, g.can.y), run: spillCan });
        c.push({ d: near(g.gnome.x, g.gnome.y), run: () => gnomeHit(false) });
        c.push({
            d: near(g.bench.x, g.bench.y), run: () => {
                slide(g.bench, 56);
                if (!g.bench.moved) {
                    g.bench.moved = true;
                    award(3, "BENCH SHOVED!", g.bench.x, g.bench.y - 22);
                }
            },
        });
    }
    else {
        g.flowers.forEach((f, i) => c.push({ d: near(f.x, f.y), run: () => { hurtFlower(i, true); makeHole(false); } }));
        g.pots.forEach((p, i) => c.push({ d: near(p.x, p.y), run: () => scatterPot(i) }));
        g.piles.forEach((p, i) => c.push({ d: near(p.x, p.y), run: () => scatterPile(i) }));
        c.push({ d: 18.5, run: () => makeHole(true) });
    }
    return c;
};
const gardenUpdate = (dt, mag, now) => {
    const g = w.g;
    const d = w.dog;
    // ball
    const b = w.ball;
    kickCd -= dt;
    const bd = Math.hypot(mouth() - 4 * d.dir - b.x, (d.y - b.y) * 1.3);
    if (mag > 0.3 && bd < 8 && kickCd <= 0) {
        kickCd = 0.45;
        kickBall(75);
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const fr = Math.pow(0.12, dt);
    b.vx *= fr;
    b.vy *= fr;
    if (Math.abs(b.vx) < 2)
        b.vx = 0;
    if (Math.abs(b.vy) < 2)
        b.vy = 0;
    if (b.x < 6) {
        b.x = 6;
        b.vx = Math.abs(b.vx) * 0.7;
    }
    if (b.x > 234) {
        b.x = 234;
        b.vx = -Math.abs(b.vx) * 0.7;
    }
    if (b.y > 132) {
        b.y = 132;
        b.vy = -Math.abs(b.vy) * 0.7;
    }
    if (b.y < 52) {
        b.y = 52;
        b.vy = Math.abs(b.vy) * 0.7;
    }
    // movers
    const ease = Math.min(1, dt * 9);
    const movers = [...g.pots, g.can, ...g.tools, g.gnome, g.bench];
    for (const m of movers) {
        m.x += (m.tx - m.x) * ease;
        m.y += (m.ty - m.y) * ease;
    }
    // butterflies: wander, flee from the dog
    for (const f of g.butterflies) {
        if (f.caught)
            continue;
        f.t += dt;
        const dist = Math.hypot(f.x - d.x, f.y - d.y);
        let sp = 16;
        if (dist < 30) {
            f.a = Math.atan2(f.y - d.y, f.x - d.x);
            sp = 46;
        }
        else
            f.a += (Math.random() - 0.5) * dt * 10;
        f.x += Math.cos(f.a) * sp * dt;
        f.y += Math.sin(f.a) * sp * dt;
        if (f.x < 12 || f.x > 228) {
            f.a = Math.PI - f.a;
            f.x = Math.max(12, Math.min(228, f.x));
        }
        if (f.y < 48 || f.y > 112) {
            f.a = -f.a;
            f.y = Math.max(48, Math.min(112, f.y));
        }
    }
    // leaves drift on the wind and scatter from the dog
    for (const l of g.leaves) {
        l.vx += Math.sin(now / 700 + l.y * 0.1) * 10 * dt;
        const dd = Math.hypot(l.x - d.x, l.y - d.y);
        if (dd < 12 && mag > 0.2) {
            l.vx += (l.x - d.x) * 6 * dt * 10;
            l.vy += (l.y - d.y) * 3 * dt * 10;
        }
        const damp = Math.pow(0.45, dt);
        l.vx *= damp;
        l.vy *= damp;
        l.x = Math.max(8, Math.min(232, l.x + l.vx * dt));
        l.y = Math.max(46, Math.min(132, l.y + l.vy * dt));
    }
    // mud
    for (const m of g.mud) {
        if (Math.hypot(d.x - m.x, (d.y - m.y) * 1.5) < 10) {
            g.muddy = 8;
            if (!m.hit) {
                m.hit = true;
                award(3, "MUDDY PAWS!", d.x, d.y - 14);
            }
        }
    }
    if (g.muddy > 0) {
        g.muddy -= dt;
        printCd -= dt;
        if (mag > 0.3 && printCd <= 0) {
            printCd = 0.18;
            g.prints.push({ x: Math.round(d.x + (Math.random() * 6 - 3)), y: Math.round(d.y) });
            if (g.prints.length > 40)
                g.prints.shift();
        }
    }
};
const nearMat = () => Math.abs(w.dog.x - w.k.mat.x) < 26 && Math.abs(w.dog.y - w.k.mat.y) < 13;
const nearSofa = () => w.dog.y <= 78 && w.dog.x < 100;
const nearShelf = () => w.dog.y <= 70 && w.dog.x > 136;
const pick = (cands) => {
    let best = null;
    for (const c of cands)
        if (c.d <= LIMIT && (!best || c.d < best.d))
            best = c;
    return best;
};
const doBite = () => {
    const d = w.dog;
    d.act = "bite";
    d.actT = 0.3;
    if (d.carry >= 0) {
        d.carry = -1;
        return;
    }
    const c = [];
    if (w.level === 2) {
        const p = pick(gardenCands("bite"));
        if (p)
            p.run();
        return;
    }
    if (w.level === 1) {
        const k = w.k;
        k.foods.forEach((f, i) => c.push({ d: near(f.x, f.y), run: () => grabFood(i) }));
        k.bowls.forEach((b, i) => { if (!b.spilled)
            c.push({ d: near(b.x, b.y), run: () => spillBowl(i) }); });
        if (!k.bin.tipped)
            c.push({ d: near(k.bin.x, k.bin.y), run: tipKBin });
        k.bags.forEach((b, i) => { if (!b.spilled)
            c.push({ d: near(b.x, b.y), run: () => spillBag(i) }); });
        k.boxes.forEach((b, i) => { if (b.stage < 2)
            c.push({ d: near(b.x, b.y), run: () => tearKBox(i) }); });
        if (nearKShelf() && k.items.some((it) => !it.fallen))
            c.push({ d: 8, run: dropKItem });
        if (nearMat())
            c.push({ d: 12, run: () => slide(k.mat, KMIN) });
        const p = pick(c);
        if (p)
            p.run();
        return;
    }
    w.slippers.forEach((s, i) => c.push({ d: near(s.x, s.y), run: () => grab(i) }));
    w.cushions.forEach((m, i) => { if (!m.off && nearSofa())
        c.push({ d: Math.abs(d.x - (m.x + 8)) * 0.6, run: () => pullCushion(i) }); });
    if (w.box.stage < 2)
        c.push({ d: near(w.box.x, w.box.y), run: tearBox });
    if (!w.bin.tipped)
        c.push({ d: near(w.bin.x, w.bin.y), run: tipBin });
    if (w.plant.stage === 0)
        c.push({ d: near(w.plant.x, w.plant.y), run: knockPlant });
    if (nearShelf() && w.books.some((b) => !b.fallen))
        c.push({ d: 8, run: () => { dropBook(); } });
    c.push({ d: near(w.ball.x, w.ball.y), run: () => kickBall(60) });
    const p = pick(c);
    if (p)
        p.run();
};
const doPush = () => {
    const d = w.dog;
    d.act = "push";
    d.actT = 0.3;
    const c = [];
    if (w.level === 2) {
        const p = pick(gardenCands("push"));
        if (p)
            p.run();
        return;
    }
    if (w.level === 1) {
        const k = w.k;
        k.bowls.forEach((b, i) => c.push({ d: near(b.x, b.y), run: () => pushBowl(i) }));
        if (!k.bin.tipped)
            c.push({ d: near(k.bin.x, k.bin.y), run: tipKBin });
        k.bags.forEach((b, i) => c.push({ d: near(b.x, b.y), run: () => dragBag(i) }));
        k.boxes.forEach((b) => c.push({ d: near(b.x, b.y), run: () => slide(b, KMIN) }));
        k.chairs.forEach((ch, i) => c.push({ d: near(ch.x, ch.y), run: () => pushChair(i) }));
        if (nearKShelf() && k.items.some((it) => !it.fallen))
            c.push({ d: 8, run: dropKItem });
        const p = pick(c);
        if (p)
            p.run();
        return;
    }
    c.push({ d: near(w.ball.x, w.ball.y) - 3, run: () => kickBall(130) });
    if (!w.bin.tipped)
        c.push({ d: near(w.bin.x, w.bin.y), run: tipBin });
    if (w.plant.stage === 0)
        c.push({ d: near(w.plant.x, w.plant.y), run: knockPlant });
    c.push({ d: near(w.box.x, w.box.y), run: () => slide(w.box) });
    w.slippers.forEach((s, i) => { if (d.carry !== i)
        c.push({ d: near(s.x, s.y), run: () => slide(s) }); });
    w.cushions.forEach((m, i) => { if (!m.off && nearSofa())
        c.push({ d: Math.abs(d.x - (m.x + 8)) * 0.6, run: () => pullCushion(i) }); });
    if (nearShelf() && w.books.some((b) => !b.fallen))
        c.push({ d: 8, run: () => { dropBook(); } });
    const p = pick(c);
    if (p)
        p.run();
};
const doDig = () => {
    const d = w.dog;
    d.act = "dig";
    d.actT = 0.5;
    burst(mouth(), d.y - 1, ["#7A5233", "#5A3A22", "#C58B52"], 8, 45);
    const c = [];
    if (w.level === 2) {
        const p = pick(gardenCands("dig"));
        if (p)
            p.run();
        return;
    }
    if (w.level === 1) {
        if (nearMat()) {
            c.push({
                d: 6, run: () => {
                    const m = w.k.mat;
                    digs++;
                    burst(mouth(), d.y - 2, ["#4BA3C7", "#F4D06F", "#2F6F9F"], 12, 55);
                    if (m.stage < 3) {
                        m.stage++;
                        award(5, m.stage === 3 ? "MAT SHREDDED!" : "MAT DUG!", m.x, m.y - 8);
                    }
                    else
                        award(0, "DIG DIG DIG!", m.x, m.y - 8, 30);
                },
            });
        }
        const p = pick(c);
        if (p)
            p.run();
        return;
    }
    if (d.x > CARPET.x0 - 2 && d.x < CARPET.x1 + 2 && d.y > CARPET.y0 && d.y < CARPET.y1 + 4) {
        c.push({
            d: 6, run: () => {
                const hx = Math.max(CARPET.x0 + 6, Math.min(CARPET.x1 - 6, mouth()));
                const hy = Math.max(CARPET.y0 + 4, Math.min(CARPET.y1 - 4, d.y - 2));
                w.holes.push({ x: Math.round(hx), y: Math.round(hy) });
                if (w.holes.length > 8)
                    w.holes.shift();
                digs++;
                burst(hx, hy, ["#F4D06F", "#D9566A", "#7B2D5B"], 14, 60);
                if (digs <= 3)
                    award(6, digs === 3 ? "CARPET RUINED!" : "CARPET DUG!", hx, hy);
                else
                    award(0, "DIG DIG DIG!", hx, hy, 30);
            },
        });
    }
    if (w.plant.stage < 2)
        c.push({ d: near(w.plant.x, w.plant.y), run: scatterSoil });
    const p = pick(c);
    if (p)
        p.run();
};
let digs = 0;
// ---- simulation
const solid = (x, y) => x < 10 || x > 230 || y < 50 || y > 131 || (x < 98 && y < 58) || (x > 142 && x < 226 && y < 52);
const solidK = (x, y) => x < 10 || x > 230 || y < 66 || y > 131;
const solidG = (x, y) => x < 10 || x > 230 || y < 52 || y > 131;
const sol = (x, y) => (w.level === 0 ? solid(x, y) : w.level === 1 ? solidK(x, y) : solidG(x, y));
const blocked = (x, y) => sol(x, y) || sol(x - 7, y) || sol(x + 7, y);
const update = (dt, now) => {
    const d = w.dog;
    const mag = Math.min(1, Math.hypot(mx, my));
    if (mag > 0.15) {
        const sp = 58 * mag;
        const nx = d.x + mx * 58 * dt;
        const ny = d.y + my * 0.8 * 58 * dt;
        if (!blocked(nx, d.y))
            d.x = nx;
        if (!blocked(d.x, ny))
            d.y = ny;
        if (Math.abs(mx) > 0.2)
            d.dir = mx > 0 ? 1 : -1;
        d.walk += dt * sp * 0.22;
    }
    if (d.actT > 0) {
        d.actT -= dt;
        if (d.actT <= 0)
            d.act = "";
    }
    if (d.carry >= 0) {
        const s = w.level === 0 ? w.slippers[d.carry] : w.k.foods[d.carry];
        s.x = d.x + d.dir * 14;
        s.y = d.y;
        s.tx = s.x;
        s.ty = s.y;
        d.carryT += dt;
        if (d.carryT > 1.4 && s.chew === 0) {
            s.chew = 1;
            burst(s.x, s.y - 4, w.level === 0 ? ["#FFFFFF", "#E85D9B"] : ["#C0392B", "#F4D06F", "#FFFFFF"], 12, 45);
            award(4, w.level === 0 ? "CHOMP CHOMP!" : "NOM NOM NOM!", s.x, s.y);
        }
    }
    const ease = Math.min(1, dt * 9);
    if (w.level === 1) {
        const k = w.k;
        const movers = [...k.bowls, ...k.bags, ...k.boxes, ...k.chairs, ...k.items, k.mat];
        for (const m of movers) {
            m.x += (m.tx - m.x) * ease;
            m.y += (m.ty - m.y) * ease;
        }
        k.foods.forEach((f, i) => { if (w.dog.carry !== i) {
            f.x += (f.tx - f.x) * ease;
            f.y += (f.ty - f.y) * ease;
        } });
    }
    else if (w.level === 2) {
        gardenUpdate(dt, mag, now);
    }
    else {
        // ball
        const b = w.ball;
        kickCd -= dt;
        const bd = Math.hypot(mouth() - 4 * d.dir - b.x, (d.y - b.y) * 1.3);
        if (mag > 0.3 && bd < 8 && kickCd <= 0) {
            kickCd = 0.45;
            kickBall(75);
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const f = Math.pow(0.12, dt);
        b.vx *= f;
        b.vy *= f;
        if (Math.abs(b.vx) < 2)
            b.vx = 0;
        if (Math.abs(b.vy) < 2)
            b.vy = 0;
        if (b.x < 6) {
            b.x = 6;
            b.vx = Math.abs(b.vx) * 0.7;
        }
        if (b.x > 234) {
            b.x = 234;
            b.vx = -Math.abs(b.vx) * 0.7;
        }
        if (b.y > 132) {
            b.y = 132;
            b.vy = -Math.abs(b.vy) * 0.7;
        }
        const minY = b.x < 98 ? 58 : b.x > 142 && b.x < 226 ? 52 : 48;
        if (b.y < minY) {
            b.y = minY;
            b.vy = Math.abs(b.vy) * 0.7;
        }
        // eased movers
        for (const m of [...w.cushions, ...w.books, w.box]) {
            m.x += (m.tx - m.x) * ease;
            m.y += (m.ty - m.y) * ease;
        }
        w.slippers.forEach((s, i) => { if (w.dog.carry !== i) {
            s.x += (s.tx - s.x) * ease;
            s.y += (s.ty - s.y) * ease;
        } });
    }
    // combo and messages
    if (combo > 0 && now - lastAct > 3500)
        combo = 0;
    if (msgT > 0) {
        msgT -= dt;
        if (msgT <= 0)
            msg = "";
    }
    if (chaos >= 100 && winAt === 0) {
        winAt = now + 1000;
        msg = "TOTAL CHAOS!";
        msgT = 3;
    }
    if (winAt > 0 && now >= winAt) {
        phase = "won";
        mx = 0;
        my = 0;
        w.dog.carry = -1;
        if (w.level === 0)
            unlocked.value = true;
        if (w.level === 1)
            gardenUnlocked.value = true;
    }
};
const fx = (dt) => {
    for (const p of w.particles) {
        p.life -= dt;
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
    }
    w.particles = w.particles.filter((p) => p.life > 0);
    for (const p of w.pops) {
        p.t -= dt;
        p.y -= 12 * dt;
    }
    w.pops = w.pops.filter((p) => p.t > 0);
    w.shake = Math.max(0, w.shake - dt * 8);
};
let last = Date.now();
let started = false;
const tick = () => {
    const now = Date.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (phase === "play")
        update(dt, now);
    if (phase === "won" && Math.random() < 0.6) {
        const cols = ["#FFC83D", "#FF5E5B", "#5BD98A", "#4BA3C7", "#F48FB8"];
        w.particles.push({ x: Math.random() * 240, y: 0, vx: (Math.random() - 0.5) * 20, vy: 10, life: 3, max: 3, c: cols[Math.floor(Math.random() * 5)], s: 2, g: 25 });
    }
    fx(dt);
    if (w.level === 0)
        drawRoom(stage, w, now / 1000);
    else if (w.level === 1)
        drawKitchen(stage, w, now / 1000, phase === "won");
    else
        drawGarden(stage, w, now / 1000, phase === "won");
    sync();
};
export const startGame = () => {
    if (started)
        return;
    started = true;
    last = Date.now();
    setInterval(tick, 33);
};
const reset = () => {
    w = newWorld(breed, level);
    score = 0;
    chaos = 0;
    combo = 0;
    msg = "";
    msgT = 0;
    kicks = 0;
    digs = 0;
    printCd = 0;
    winAt = 0;
    mx = 0;
    my = 0;
    lastAct = 0;
};
export const actions = {
    play: () => { phase = "pick"; },
    pick: (b) => { breed = b; w.breed = b; },
    level: (i) => {
        if (i === 1 && !unlocked.value) {
            toast("Finish Level 1 to unlock the kitchen");
            return;
        }
        if (i === 2 && !gardenUnlocked.value) {
            toast("Finish Level 2 to unlock the garden");
            return;
        }
        level = i;
        reset();
    },
    next: () => { level = Math.min(2, level + 1); reset(); phase = "play"; },
    start: () => { reset(); phase = "play"; },
    move: (x, y) => { mx = x; my = y; },
    bite: () => { if (phase === "play")
        doBite(); },
    push: () => { if (phase === "play")
        doPush(); },
    dig: () => { if (phase === "play")
        doDig(); },
    again: () => { reset(); phase = "play"; },
    menu: () => { reset(); phase = "pick"; },
};

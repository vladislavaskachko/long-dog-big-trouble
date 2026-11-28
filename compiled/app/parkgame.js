// Level 4: the dog park. Own world, own canvas, own loop; the app wires it in beside the other levels.
import { newPark, drawPark, parkStage, DIG_PATCH, dogNames } from "../ui/park.js";
export const parkUnlocked = signal(false).stored("park-unlocked");
export const parkSel = signal(false);
export const parkRun = signal(false);
export const parkSnap = signal({ phase: "play", breed: 0, score: 0, chaos: 0, combo: 0, message: "", carrying: false });
let w = newPark(0);
let phase = "play";
let breed = 0;
let gen = 0;
let tm = 0;
let mx = 0, my = 0;
let score = 0, chaos = 0, combo = 0, lastAct = 0;
let msg = "", msgT = 0;
let counts = {};
let cdGroup = 0, cdPack = 0;
let lastKey = "";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sol = (x, y) => x < 10 || x > 230 || y < 52 || y > 131;
const blocked = (x, y) => sol(x, y) || sol(x - 7, y) || sol(x + 7, y);
const mouth = () => w.dog.x + w.dog.dir * 14;
const dist = (x, y) => Math.hypot(mouth() - x, (w.dog.y - y) * 1.2);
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
    w.shake = Math.max(w.shake, pts >= 6 ? 1.5 : 0);
};
const capped = (key, max, pts, label, x, y) => {
    const n = (counts[key] ?? 0) + 1;
    counts[key] = n;
    if (n <= max)
        award(pts, label, x, y);
    else
        award(0, label, x, y, 10);
};
const say = (x, y, text) => { w.pops.push({ x, y: y - 16, t: 1, text, c: "#FFFFFF" }); };
const nearest = (c, lim) => c.filter((x) => x.d < lim).sort((a, b) => a.d - b.d)[0];
const dispatchFetch = (ti) => {
    const t = w.toys[ti];
    const cand = w.dogs
        .filter((p) => p.mode !== "flee" && p.mode !== "fetch")
        .map((p) => ({ p, d: Math.hypot(p.x - t.x, p.y - t.y) }))
        .filter((o) => o.d < 150)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
    for (const o of cand) {
        o.p.mode = "fetch";
        o.p.toy = ti;
        o.p.t = 6;
    }
    if (cand.length > 0)
        say(cand[0].p.x, cand[0].p.y, "WOOF!");
};
const grab = (i) => {
    const t = w.toys[i], d = w.dog;
    t.carried = true;
    d.carry = i;
    burst(t.x, t.y - 3, ["#FFFFFF", "#C8F03C"], 6, 30);
    if (!t.got) {
        t.got = true;
        award(3, "TOY STOLEN!", t.x, t.y);
    }
};
const throwToy = () => {
    const d = w.dog;
    const i = d.carry;
    if (i < 0)
        return;
    const t = w.toys[i];
    t.carried = false;
    d.carry = -1;
    t.x = d.x + d.dir * 12;
    t.y = d.y;
    t.vx = d.dir * 140 + mx * 20;
    t.vy = my * 50;
    t.thrown = true;
    dispatchFetch(i);
    capped("throw", 4, 1, "TOY THROWN!", t.x, t.y);
};
const kick = (i) => {
    const t = w.toys[i], d = w.dog;
    t.vx = d.dir * 150 + mx * 20;
    t.vy = my * 60;
    t.thrown = true;
    dispatchFetch(i);
    capped("kick", 3, 2, "KICKED!", t.x, t.y);
};
const knock = (k) => {
    k.down = true;
    if (k.kind === 0) {
        burst(k.x, k.y - 5, ["#FF7A3D", "#FFFFFF"], 10, 50);
        award(4, "CONE KNOCKED!", k.x, k.y);
    }
    else if (k.kind === 1) {
        burst(k.x, k.y - 5, ["#E63946", "#FFFFFF", "#8A5A33"], 12, 55);
        award(5, "HURDLE DOWN!", k.x, k.y);
    }
    else {
        burst(k.x, k.y - 6, ["#F4F0E6", "#E9C46A", "#8AB17D", "#3E8E6A"], 16, 60);
        award(6, "TRASH SPILLED!", k.x, k.y);
    }
};
const pushBowl = (b) => {
    b.tx = clamp(b.x + w.dog.dir * 18, 14, 226);
    b.ty = clamp(b.y + my * 8, 56, 130);
    burst(b.x, b.y - 4, ["#8AD0EA", "#BDE8F8"], 8, 40);
    if (!b.spilled) {
        b.spilled = true;
        award(5, "WATER EVERYWHERE!", b.x, b.y - 6);
    }
};
const bark = () => {
    const d = w.dog;
    d.act = "bark";
    d.actT = 0.4;
    say(d.x + d.dir * 10, d.y - 8, "WOOF!");
    let n = 0;
    for (const p of w.dogs) {
        if (p.mode !== "flee" && Math.hypot(p.x - d.x, p.y - d.y) < 95) {
            p.mode = "chase";
            p.t = 5;
            n++;
        }
    }
    if (n > 0)
        capped("invite", 4, 3, "COME CHASE ME!", d.x, d.y - 8);
};
const bite = () => {
    if (phase !== "play")
        return;
    const d = w.dog;
    d.act = "bite";
    d.actT = 0.35;
    if (d.carry >= 0) {
        throwToy();
        return;
    }
    const c = [];
    w.toys.forEach((t, i) => { if (!t.carried)
        c.push({ d: dist(t.x, t.y), run: () => grab(i) }); });
    w.knocks.forEach((k) => { if (!k.down)
        c.push({ d: dist(k.x, k.y), run: () => knock(k) }); });
    w.bowls.forEach((b) => c.push({ d: dist(b.x, b.y), run: () => pushBowl(b) }));
    const p = nearest(c, 18);
    if (p)
        p.run();
    else
        bark();
};
const push = () => {
    if (phase !== "play")
        return;
    const d = w.dog;
    d.act = "push";
    d.actT = 0.35;
    const c = [];
    w.toys.forEach((t, i) => { if (!t.carried)
        c.push({ d: dist(t.x, t.y), run: () => kick(i) }); });
    w.knocks.forEach((k) => { if (!k.down)
        c.push({ d: dist(k.x, k.y), run: () => knock(k) }); });
    w.bowls.forEach((b) => c.push({ d: dist(b.x, b.y), run: () => pushBowl(b) }));
    w.dogs.forEach((p) => c.push({
        d: dist(p.x, p.y) * 0.8, run: () => {
            p.mode = "flee";
            p.t = 2.5;
            say(p.x, p.y, "TAG!");
            capped("chase", 4, 2, "CHASE!", p.x, p.y);
        },
    }));
    const p = nearest(c, 22);
    if (p)
        p.run();
};
const dig = () => {
    if (phase !== "play")
        return;
    const d = w.dog;
    d.act = "dig";
    d.actT = 0.5;
    const hx = clamp(mouth(), 14, 226), hy = d.y;
    w.holes.push({ x: Math.round(hx), y: Math.round(hy) });
    if (w.holes.length > 10)
        w.holes.shift();
    burst(hx, hy - 1, ["#7A5233", "#5A3A22", "#C58B52"], 12, 55);
    const P = DIG_PATCH;
    if (hx > P.x0 - 6 && hx < P.x1 + 6 && hy > P.y0 - 6 && hy < P.y1 + 6)
        capped("dighole", 5, 3, "DIGGING AREA!", hx, hy);
    else
        capped("diggrass", 3, 2, "HOLE IN THE GRASS!", hx, hy);
    for (const p of w.dogs)
        if (p.mode === "idle" && Math.hypot(p.x - d.x, p.y - d.y) < 50) {
            p.mode = "follow";
            p.t = 6;
        }
};
const moveTo = (p, tx, ty, sp, dt) => {
    const dx = tx - p.x, dy = ty - p.y, l = Math.hypot(dx, dy);
    if (l < 1.5) {
        p.mv = false;
        return l;
    }
    const s = Math.min(l, sp * dt);
    p.x = clamp(p.x + dx / l * s, 12, 228);
    p.y = clamp(p.y + dy / l * s, 54, 130);
    if (Math.abs(dx) > 1)
        p.dir = dx > 0 ? 1 : -1;
    p.walk += dt * sp * 0.22;
    p.mv = true;
    return l;
};
const updatePal = (p, dt) => {
    const d = w.dog;
    const dd = Math.hypot(p.x - d.x, p.y - d.y);
    p.t -= dt;
    if (p.mode === "idle") {
        if (p.t <= 0) {
            p.tx = clamp(p.x + (Math.random() - 0.5) * 60, 14, 226);
            p.ty = clamp(p.y + (Math.random() - 0.5) * 30, 56, 128);
            p.t = 2 + Math.random() * 3;
        }
        moveTo(p, p.tx, p.ty, 14, dt);
        if (dd < 38) {
            if (!p.met) {
                p.met = true;
                award(4, `${dogNames[p.kind].toUpperCase()} SAYS HI!`, p.x, p.y - 10);
            }
            p.mode = "follow";
            p.t = 8;
        }
    }
    else if (p.mode === "follow") {
        if (dd > 24)
            moveTo(p, d.x - d.dir * 10, d.y + 2, dd > 70 ? 54 : 34, dt);
        else
            p.mv = false;
        if (p.t <= 0 && dd > 70) {
            p.mode = "idle";
            p.t = 1;
        }
        else if (p.t <= 0)
            p.t = 3;
    }
    else if (p.mode === "chase") {
        moveTo(p, d.x, d.y, 52, dt);
        if (dd < 13) {
            say(p.x, p.y, "<3");
            p.mode = "follow";
            p.t = 6;
        }
        if (p.t <= 0) {
            p.mode = "follow";
            p.t = 5;
        }
    }
    else if (p.mode === "flee") {
        const l = Math.max(1, dd);
        moveTo(p, clamp(p.x + (p.x - d.x) / l * 40, 14, 226), clamp(p.y + (p.y - d.y) / l * 40, 56, 128), 55, dt);
        if (p.t <= 0) {
            p.mode = "chase";
            p.t = 4;
        }
    }
    else {
        const ti = p.toy;
        const t = ti >= 0 ? w.toys[ti] : undefined;
        if (!t || t.carried || p.t <= 0) {
            p.mode = "follow";
            p.t = 5;
            return;
        }
        const l = moveTo(p, t.x, t.y, 62, dt);
        if (l < 6 && Math.hypot(t.vx, t.vy) < 14) {
            t.x = p.x;
            t.y = p.y;
            t.vx = (d.x - p.x) * 2.5;
            t.vy = (d.y - p.y) * 2.5;
            capped("fetch", 5, 3, "FETCH!", p.x, p.y - 8);
            for (const o of w.dogs)
                if (o.mode === "fetch" && o.toy === ti) {
                    o.mode = "follow";
                    o.t = 6;
                }
        }
    }
};
const update = (dt) => {
    const d = w.dog;
    tm += dt;
    if (Date.now() - lastAct > 3500)
        combo = 0;
    if (phase === "play") {
        const mag = Math.min(1, Math.hypot(mx, my));
        if (mag > 0.15) {
            const nx = d.x + mx * 58 * dt;
            const ny = d.y + my * 0.8 * 58 * dt;
            if (!blocked(nx, d.y))
                d.x = nx;
            if (!blocked(d.x, ny))
                d.y = ny;
            if (Math.abs(mx) > 0.2)
                d.dir = mx > 0 ? 1 : -1;
            d.walk += dt * 58 * mag * 0.22;
        }
        if (d.actT > 0) {
            d.actT -= dt;
            if (d.actT <= 0)
                d.act = "";
        }
        if (d.carry >= 0) {
            const t = w.toys[d.carry];
            t.x = d.x + d.dir * 14;
            t.y = d.y;
            t.vx = 0;
            t.vy = 0;
        }
        w.dogs.forEach((p) => updatePal(p, dt));
        cdGroup -= dt;
        cdPack -= dt;
        const active = w.dogs.filter((p) => (p.mode === "chase" || p.mode === "follow" || p.mode === "fetch") && Math.hypot(p.x - d.x, p.y - d.y) < 90);
        if (active.length >= 3 && cdGroup <= 0) {
            cdGroup = 8;
            capped("group", 3, 6, "GROUP CHASE!", d.x, d.y - 10);
        }
        const close = w.dogs.filter((p) => Math.hypot(p.x - d.x, p.y - d.y) < 28);
        if (close.length >= 2 && cdPack <= 0) {
            cdPack = 7;
            capped("pack", 3, 5, "PLAYING WITH THE PACK!", d.x, d.y - 10);
        }
    }
    // toys
    const f = Math.max(0, 1 - 2.5 * dt);
    for (const t of w.toys) {
        if (t.carried)
            continue;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        t.vx *= f;
        t.vy *= f;
        if (t.x < 12 || t.x > 228) {
            t.vx = -t.vx;
            t.x = clamp(t.x, 12, 228);
        }
        if (t.y < 54 || t.y > 130) {
            t.vy = -t.vy;
            t.y = clamp(t.y, 54, 130);
        }
        if (Math.abs(t.vx) < 3 && Math.abs(t.vy) < 3) {
            t.vx = 0;
            t.vy = 0;
            t.thrown = false;
        }
    }
    const ease = Math.min(1, dt * 9);
    for (const b of w.bowls) {
        b.x += (b.tx - b.x) * ease;
        b.y += (b.ty - b.y) * ease;
    }
    for (const p of w.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.g * dt;
        p.life -= dt;
    }
    w.particles = w.particles.filter((p) => p.life > 0);
    for (const p of w.pops) {
        p.y -= 20 * dt;
        p.t -= dt;
    }
    w.pops = w.pops.filter((p) => p.t > 0);
    if (w.shake > 0)
        w.shake = Math.max(0, w.shake - dt * 6);
    if (msgT > 0) {
        msgT -= dt;
        if (msgT <= 0)
            msg = "";
    }
    if (phase === "play" && chaos >= 100) {
        phase = "won";
        mx = 0;
        my = 0;
        msg = "";
        burst(d.x, d.y - 8, ["#FFC83D", "#FF5E5B", "#4C8DF5", "#58B957"], 30, 90);
    }
};
const sync = () => {
    const s = { phase, breed, score, chaos: Math.min(100, Math.round(chaos)), combo, message: msg, carrying: w.dog.carry >= 0 };
    const k = JSON.stringify(s);
    if (k !== lastKey) {
        lastKey = k;
        parkSnap.value = s;
    }
};
const loop = (g, last) => {
    if (g !== gen)
        return;
    const now = Date.now();
    update(Math.min(0.05, (now - last) / 1000));
    drawPark(parkStage, w, tm, phase === "won");
    sync();
    setTimeout(() => loop(g, now), 33);
};
export const parkApi = {
    start(b) {
        gen++;
        w = newPark(b);
        breed = b;
        phase = "play";
        tm = 0;
        mx = 0;
        my = 0;
        score = 0;
        chaos = 0;
        combo = 0;
        lastAct = 0;
        msg = "";
        msgT = 0;
        counts = {};
        cdGroup = 0;
        cdPack = 0;
        lastKey = "";
        sync();
        parkRun.value = true;
        loop(gen, Date.now());
    },
    stop() {
        gen++;
        parkRun.value = false;
    },
    move(x, y) { mx = x; my = y; },
    bite,
    push,
    dig,
};

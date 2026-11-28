// The living room: world state, pixel-art drawing. One dog sprite, three palettes.
export const breeds = [
    { name: "Red / Rusty", body: "#B8552B", dark: "#7E3318", tan: "#E0925A" },
    { name: "Black & Tan", body: "#2A2326", dark: "#120E10", tan: "#C07A3C" },
    { name: "Coffee & Tan", body: "#5E3B29", dark: "#3A2216", tan: "#CFA06A" },
]

export type Particle = { x: number, y: number, vx: number, vy: number, life: number, max: number, c: string, s: number, g: number }
export type Pop = { x: number, y: number, t: number, text: string, c: string }
export type Mover = { x: number, y: number, tx: number, ty: number }
export type Kitchen = {
    bowls: (Mover & { spilled: boolean, kib: { x: number, y: number }[] })[]
    bin: { x: number, y: number, tipped: boolean }
    bags: (Mover & { spilled: boolean, moved: boolean, c: string })[]
    boxes: (Mover & { stage: number })[]
    chairs: (Mover & { moved: boolean, face: number })[]
    items: (Mover & { fallen: boolean, kind: number })[]
    foods: (Mover & { kind: number, chew: number, got: boolean })[]
    mat: Mover & { stage: number }
}
const mv = (x: number, y: number) => ({ x, y, tx: x, ty: y })
export const newKitchen = (): Kitchen => ({
    bowls: [{ ...mv(70, 124), spilled: false, kib: [] }, { ...mv(84, 124), spilled: false, kib: [] }],
    bin: { x: 208, y: 102, tipped: false },
    bags: [{ ...mv(118, 118), spilled: false, moved: false, c: "#D9B382" }, { ...mv(134, 124), spilled: false, moved: false, c: "#7FB7BE" }],
    boxes: [{ ...mv(160, 120), stage: 0 }, { ...mv(182, 126), stage: 0 }],
    chairs: [{ ...mv(92, 98), moved: false, face: 1 }, { ...mv(168, 98), moved: false, face: -1 }],
    items: [{ ...mv(152, 44), fallen: false, kind: 0 }, { ...mv(170, 44), fallen: false, kind: 1 }, { ...mv(154, 58), fallen: false, kind: 2 }, { ...mv(172, 58), fallen: false, kind: 3 }],
    foods: [{ ...mv(116, 80), kind: 0, chew: 0, got: false }, { ...mv(142, 80), kind: 1, chew: 0, got: false }],
    mat: { ...mv(40, 106), stage: 0 },
})

export type Garden = {
    flowers: { x: number, y: number, c: string, s: number }[]
    pots: (Mover & { stage: number })[]
    can: Mover & { spilled: boolean }
    tools: (Mover & { fallen: boolean, kind: number })[]
    bushes: { x: number, y: number, chewed: boolean }[]
    gnome: Mover & { stage: number }
    bench: Mover & { moved: boolean }
    piles: { x: number, y: number, scattered: boolean }[]
    leaves: { x: number, y: number, vx: number, vy: number, c: string }[]
    mud: { x: number, y: number, hit: boolean }[]
    butterflies: { x: number, y: number, a: number, c: string, caught: boolean, t: number }[]
    holes: { x: number, y: number }[]
    prints: { x: number, y: number }[]
    muddy: number
}
const flowerCols = ["#FF5E5B", "#F4A261", "#F48FB8", "#FFFFFF", "#9B5DE5"]
export const newGarden = (): Garden => ({
    flowers: [22, 34, 46, 58, 176, 188, 200, 212].map((x, i) => ({ x, y: i % 2 === 0 ? 62 : 71, c: flowerCols[i % 5], s: 0 })),
    pots: [{ ...mv(46, 124), stage: 0 }, { ...mv(86, 128), stage: 0 }, { ...mv(184, 128), stage: 0 }],
    can: { ...mv(70, 102), spilled: false },
    tools: [{ ...mv(84, 48), fallen: false, kind: 0 }, { ...mv(96, 48), fallen: false, kind: 1 }],
    bushes: [{ x: 94, y: 84, chewed: false }, { x: 146, y: 84, chewed: false }],
    gnome: { ...mv(162, 98), stage: 0 },
    bench: { ...mv(205, 108), moved: false },
    piles: [{ x: 40, y: 96, scattered: false }, { x: 140, y: 118, scattered: false }],
    leaves: [],
    mud: [{ x: 64, y: 112, hit: false }, { x: 138, y: 94, hit: false }, { x: 214, y: 124, hit: false }],
    butterflies: [
        { x: 80, y: 60, a: 0, c: "#FFC83D", caught: false, t: 0 },
        { x: 150, y: 74, a: 2, c: "#F48FB8", caught: false, t: 1 },
        { x: 120, y: 100, a: 4, c: "#8AD0EA", caught: false, t: 2 },
    ],
    holes: [],
    prints: [],
    muddy: 0,
})

export type World = {
    level: number
    k: Kitchen
    g: Garden
    breed: number
    dog: { x: number, y: number, dir: number, walk: number, act: string, actT: number, carry: number, carryT: number }
    bin: { x: number, y: number, tipped: boolean }
    cushions: (Mover & { off: boolean, c: string, l: string })[]
    books: (Mover & { sx: number, sy: number, fallen: boolean, c: string })[]
    plant: { x: number, y: number, stage: number }
    slippers: { x: number, y: number, tx: number, ty: number, chew: number, got: boolean, c: string, l: string }[]
    box: Mover & { stage: number }
    ball: { x: number, y: number, vx: number, vy: number }
    holes: { x: number, y: number }[]
    particles: Particle[]
    pops: Pop[]
    shake: number
}

export const CARPET = { x0: 68, y0: 68, x1: 172, y1: 124 }
const bookCols = ["#E63946", "#457B9D", "#F4A261", "#2A9D8F", "#9B5DE5", "#F2C14E"]
const bookPos = [[156, 34], [162, 34], [168, 34], [157, 46], [164, 46], [171, 46]]

export const newWorld = (breed: number, level = 0): World => ({
    level,
    k: newKitchen(),
    g: newGarden(),
    breed,
    dog: { x: 120, y: level === 1 ? 112 : 86, dir: 1, walk: 0, act: "", actT: 0, carry: -1, carryT: 0 },
    bin: { x: 205, y: 100, tipped: false },
    cushions: [
        { x: 22, y: 34, tx: 22, ty: 34, off: false, c: "#F2C14E", l: "#FFE08A" },
        { x: 56, y: 34, tx: 56, ty: 34, off: false, c: "#4BA3C7", l: "#8AD0EA" },
    ],
    books: bookPos.map((p, i) => ({ x: p[0], y: p[1], sx: p[0], sy: p[1], tx: p[0], ty: p[1], fallen: false, c: bookCols[i] })),
    plant: { x: 28, y: 90, stage: 0 },
    slippers: [
        { x: 108, y: 74, tx: 108, ty: 74, chew: 0, got: false, c: "#E85D9B", l: "#F48FB8" },
        { x: 96, y: 114, tx: 96, ty: 114, chew: 0, got: false, c: "#4C8DF5", l: "#8DB6FA" },
    ],
    box: { x: 150, y: 106, tx: 150, ty: 106, stage: 0 },
    ball: { x: 118, y: 98, vx: 0, vy: 0 },
    holes: [],
    particles: [],
    pops: [],
    shake: 0,
})

export const stage = new Canvas(480, 270, { pixelRatio: 2 })

export const R = (c: Canvas, x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), w, h)
}

export const drawDog = (c: Canvas, x: number, y: number, dir: number, breed: number, walk: number, act: string, actT: number) => {
    const b = breeds[breed]
    c.save()
    c.translate(Math.round(x), Math.round(y))
    if (dir < 0) c.scale(-1, 1)
    R(c, -13, -1, 28, 2, "#0000002e")
    const step = Math.floor(walk)
    const lift = (n: number) => ((step + n) % 2 === 0 ? 1 : 0)
    const digF = act === "dig" ? Math.floor(actT * 24) % 2 : 0
    const hy = act === "dig" || act === "push" ? 1 : 0
    const hx = act === "bite" ? 2 : act === "push" ? 1 : 0
    // legs
    R(c, -11, -3 + lift(0), 2, 3 - lift(0), b.tan)
    R(c, -8, -3 + lift(1), 2, 3 - lift(1), b.tan)
    R(c, 2 + digF * 2, -3 + lift(1) + digF, 2, 3 - lift(1) - digF, b.tan)
    R(c, 5, -3 + lift(0), 2, 3 - lift(0), b.tan)
    // body and belly
    R(c, -12, -8, 19, 5, b.body)
    R(c, -11, -3, 17, 1, b.dark)
    // tail
    const wag = step % 2 === 0 ? 0 : 1
    R(c, -14, -9 - wag, 3, 2, b.body)
    R(c, -15, -11 - wag, 2, 3, b.body)
    // neck, collar, head
    R(c, 5, -10 + hy, 5, 6, b.body)
    R(c, 6, -7 + hy, 2, 2, "#E64A4A")
    R(c, 8 + hx, -11 + hy, 5, 5, b.body)
    R(c, 12 + hx, -9 + hy, 4, 3, b.tan)
    R(c, 15 + hx, -9 + hy, 2, 2, b.dark)
    R(c, 10 + hx, -10 + hy, 1, 1, "#FFFFFF")
    R(c, 11 + hx, -10 + hy, 1, 1, "#111111")
    R(c, 10 + hx, -12 + hy, 2, 1, b.tan)
    R(c, 7 + hx, -10 + hy, 3, 5, b.dark)
    if (act === "bite") R(c, 12 + hx, -6 + hy, 3, 1, "#EE7C94")
    c.restore()
}

const drawSlipper = (c: Canvas, x: number, y: number, col: string, light: string, chew: number) => {
    R(c, x - 5, y - 1, 11, 1, "#00000040")
    R(c, x - 5, y - 3, 10, 3, col)
    R(c, x, y - 5, 5, 3, light)
    R(c, x + 4, y - 4, 2, 2, light)
    if (chew > 0) {
        R(c, x - 6, y - 3, 2, 2, "#2A1B1B")
        R(c, x + 2, y - 6, 3, 1, "#FFFFFF")
        R(c, x - 3, y - 4, 2, 1, "#FFFFFF")
    }
}

const drawCushion = (c: Canvas, m: { x: number, y: number, c: string, l: string, off: boolean }) => {
    R(c, m.x, m.y, 16, m.off ? 8 : 10, m.c)
    R(c, m.x + 1, m.y + 1, 14, 2, m.l)
    R(c, m.x + 7, m.y + 4, 2, 2, "#00000040")
    if (m.off) R(c, m.x + 1, m.y + 8, 15, 1, "#00000030")
}

const trashBits = [[-14, -1, "#F4F0E6", 3, 3], [-10, 3, "#E9C46A", 4, 2], [-18, 1, "#E76F51", 2, 2], [-12, -5, "#FFFFFF", 3, 3], [-20, 5, "#8AB17D", 2, 2], [-6, 6, "#D4D4D4", 3, 2], [-22, -2, "#F4F0E6", 2, 2]]
const soilBits = [[-20, 4], [-14, 9], [-8, 14], [10, 6], [16, 12], [22, 4], [26, 14], [-2, 18], [8, 20], [-24, 12], [20, 20], [-16, 20], [30, 8], [4, 10]]

const drawBackdrop = (c: Canvas) => {
    R(c, 0, 0, 240, 44, "#6FB7B0")
    for (let x = 0; x < 240; x += 12) {
        R(c, x + 4, 6, 2, 2, "#8BCBC4")
        R(c, x + 10, 16, 2, 2, "#8BCBC4")
    }
    R(c, 0, 30, 240, 14, "#4E9A94")
    R(c, 0, 29, 240, 1, "#F2E3C6")
    R(c, 0, 43, 240, 2, "#F2E3C6")
    R(c, 0, 45, 240, 90, "#C58B52")
    for (let r = 0; r < 10; r++) {
        const y = 45 + r * 9
        R(c, 0, y, 240, 1, "#A9733F")
        for (let k = 0; k < 6; k++) R(c, (r % 2) * 20 + k * 40, y, 1, 9, "#B27A45")
    }
    // window
    R(c, 99, 7, 36, 24, "#F4E7C8")
    R(c, 101, 9, 32, 20, "#8FD3F4")
    R(c, 116, 9, 2, 20, "#F4E7C8")
    R(c, 101, 18, 32, 2, "#F4E7C8")
    R(c, 104, 12, 8, 3, "#FFFFFF")
    R(c, 121, 22, 9, 3, "#FFFFFF")
    // picture over the sofa
    R(c, 38, 6, 24, 17, "#8A5A33")
    R(c, 40, 8, 20, 13, "#F2C14E")
    R(c, 40, 16, 20, 5, "#5BAF5B")
    R(c, 52, 10, 4, 4, "#FF8A3D")
    // carpet
    R(c, 68, 68, 104, 56, "#7B2D5B")
    R(c, 71, 71, 98, 50, "#D9566A")
    R(c, 74, 74, 92, 44, "#F4D06F")
    for (let i = 0; i < 6; i++) {
        R(c, 80 + i * 14, 92, 6, 4, "#7B2D5B")
        R(c, 83 + i * 14, 80, 2, 2, "#D9566A")
        R(c, 83 + i * 14, 108, 2, 2, "#D9566A")
    }
    for (let i = 0; i < 52; i += 4) {
        R(c, 66, 69 + i, 2, 2, "#F2E3C6")
        R(c, 172, 69 + i, 2, 2, "#F2E3C6")
    }
}

const drawSofa = (c: Canvas, w: World) => {
    R(c, 8, 24, 80, 22, "#C95A41")
    R(c, 12, 26, 72, 3, "#E4694F")
    R(c, 8, 40, 80, 16, "#E4694F")
    R(c, 14, 54, 68, 2, "#B84A36")
    R(c, 3, 32, 9, 25, "#B84A36")
    R(c, 84, 32, 9, 25, "#B84A36")
    R(c, 4, 33, 7, 3, "#E4694F")
    R(c, 85, 33, 7, 3, "#E4694F")
    R(c, 10, 56, 3, 3, "#5B3A22")
    R(c, 83, 56, 3, 3, "#5B3A22")
    for (const m of w.cushions) if (!m.off) drawCushion(c, m)
}

const drawShelf = (c: Canvas, w: World) => {
    R(c, 148, 8, 72, 42, "#8A5A33")
    R(c, 150, 10, 68, 38, "#5E3A1E")
    R(c, 150, 22, 68, 2, "#A87442")
    R(c, 150, 34, 68, 2, "#A87442")
    R(c, 150, 46, 68, 2, "#A87442")
    R(c, 148, 48, 72, 2, "#6E4526")
    // decor
    R(c, 156, 12, 5, 10, "#6C757D")
    R(c, 162, 14, 5, 8, "#E9C46A")
    R(c, 198, 26, 7, 8, "#4BA3C7")
    R(c, 199, 23, 5, 3, "#58B957")
    R(c, 180, 36, 5, 10, "#6C757D")
    R(c, 186, 38, 5, 8, "#8D99AE")
    for (const b of w.books) if (!b.fallen) {
        R(c, b.x, b.y - 10, 5, 10, b.c)
        R(c, b.x + 1, b.y - 8, 1, 6, "#FFFFFF55")
    }
}

type Item = { y: number, f: () => void }

export const drawRoom = (c: Canvas, w: World, t: number) => {
    c.reset()
    c.scale(2, 2)
    if (w.shake > 0) c.translate(Math.round((Math.random() - 0.5) * 2 * w.shake), 0)
    drawBackdrop(c)
    drawSofa(c, w)
    drawShelf(c, w)
    // holes in the carpet
    for (const h of w.holes) {
        R(c, h.x - 4, h.y - 2, 8, 5, "#6B2145")
        R(c, h.x - 3, h.y - 1, 6, 3, "#3A1020")
        R(c, h.x - 5, h.y - 3, 2, 1, "#F4D06F")
        R(c, h.x + 3, h.y + 2, 3, 1, "#D9566A")
    }
    if (w.holes.length >= 3) {
        R(c, 100, 90, 1, 6, "#3A1020")
        R(c, 101, 96, 6, 1, "#3A1020")
    }
    // flat things on the floor
    for (const b of w.books) if (b.fallen) {
        R(c, b.x, b.y, 10, 4, b.c)
        R(c, b.x + 1, b.y + 1, 8, 1, "#FFFFFF66")
    }
    for (const m of w.cushions) if (m.off) drawCushion(c, m)
    if (w.bin.tipped) for (const b of trashBits) R(c, w.bin.x + (b[0] as number), w.bin.y + (b[1] as number), b[3] as number, b[4] as number, b[2] as string)
    if (w.plant.stage === 2) for (const s of soilBits) R(c, w.plant.x + s[0], w.plant.y + s[1], 2, 1, "#5A3A22")
    w.slippers.forEach((s, i) => { if (w.dog.carry !== i) drawSlipper(c, s.x, s.y, s.c, s.l, s.chew) })

    const items: Item[] = []
    const dg = w.dog
    items.push({ y: dg.y, f: () => drawDog(c, dg.x, dg.y, dg.dir, w.breed, dg.walk, dg.act, dg.actT) })
    if (dg.carry >= 0) {
        const s = w.slippers[dg.carry]
        items.push({ y: dg.y + 1, f: () => drawSlipper(c, dg.x + dg.dir * 14, dg.y - 3, s.c, s.l, s.chew) })
    }
    const bn = w.bin
    items.push({
        y: bn.y, f: () => {
            R(c, bn.x - 8, bn.y - 1, 17, 2, "#00000030")
            if (!bn.tipped) {
                R(c, bn.x - 5, bn.y - 14, 10, 14, "#6C7A89")
                R(c, bn.x - 6, bn.y - 16, 12, 3, "#4E5A66")
                R(c, bn.x - 3, bn.y - 12, 1, 10, "#8C9AA8")
                R(c, bn.x + 1, bn.y - 12, 1, 10, "#8C9AA8")
            } else {
                R(c, bn.x - 7, bn.y - 10, 14, 10, "#6C7A89")
                R(c, bn.x - 9, bn.y - 9, 3, 8, "#2F3740")
                R(c, bn.x + 7, bn.y - 11, 3, 12, "#4E5A66")
                R(c, bn.x + 11, bn.y - 3, 5, 3, "#4E5A66")
            }
        },
    })
    const pl = w.plant
    items.push({
        y: pl.y, f: () => {
            R(c, pl.x - 7, pl.y - 1, 15, 2, "#00000030")
            if (pl.stage === 0) {
                R(c, pl.x - 5, pl.y - 8, 10, 8, "#C8643B")
                R(c, pl.x - 6, pl.y - 11, 12, 3, "#E07B4A")
                R(c, pl.x - 4, pl.y - 11, 8, 1, "#5A3A22")
                R(c, pl.x - 1, pl.y - 21, 2, 10, "#3E8E41")
                R(c, pl.x - 7, pl.y - 19, 6, 3, "#58B957")
                R(c, pl.x + 1, pl.y - 23, 7, 3, "#58B957")
                R(c, pl.x - 6, pl.y - 14, 5, 3, "#3E8E41")
                R(c, pl.x + 1, pl.y - 16, 6, 3, "#3E8E41")
            } else {
                R(c, pl.x - 7, pl.y - 8, 12, 8, "#C8643B")
                R(c, pl.x + 5, pl.y - 9, 3, 10, "#E07B4A")
                R(c, pl.x + 8, pl.y - 4, 9, 4, "#5A3A22")
                R(c, pl.x - 18, pl.y - 6, 11, 2, "#3E8E41")
                R(c, pl.x - 16, pl.y - 9, 5, 3, "#58B957")
                R(c, pl.x - 14, pl.y - 3, 5, 3, "#58B957")
            }
        },
    })
    const bx = w.box
    items.push({
        y: bx.y, f: () => {
            R(c, bx.x - 9, bx.y - 1, 19, 2, "#00000030")
            if (bx.stage === 0) {
                R(c, bx.x - 8, bx.y - 12, 16, 12, "#C89B5E")
                R(c, bx.x - 8, bx.y - 13, 16, 2, "#DDB677")
                R(c, bx.x - 1, bx.y - 13, 2, 13, "#E9D8A6")
                R(c, bx.x - 8, bx.y - 6, 16, 1, "#A97E45")
            } else if (bx.stage === 1) {
                R(c, bx.x - 8, bx.y - 11, 16, 11, "#C89B5E")
                R(c, bx.x - 10, bx.y - 17, 6, 4, "#DDB677")
                R(c, bx.x + 4, bx.y - 16, 6, 3, "#DDB677")
                R(c, bx.x + 2, bx.y - 9, 6, 5, "#6B4D2A")
                R(c, bx.x - 8, bx.y - 6, 5, 1, "#A97E45")
            } else {
                R(c, bx.x - 9, bx.y - 3, 18, 3, "#C89B5E")
                R(c, bx.x - 12, bx.y - 5, 5, 2, "#DDB677")
                R(c, bx.x + 8, bx.y - 6, 5, 2, "#DDB677")
                R(c, bx.x - 4, bx.y - 6, 4, 3, "#A97E45")
                R(c, bx.x + 12, bx.y + 1, 4, 2, "#C89B5E")
                R(c, bx.x - 15, bx.y + 2, 4, 2, "#DDB677")
            }
        },
    })
    const bl = w.ball
    items.push({
        y: bl.y, f: () => {
            R(c, bl.x - 3, bl.y - 1, 6, 2, "#00000040")
            R(c, bl.x - 2, bl.y - 7, 4, 7, "#E64A4A")
            R(c, bl.x - 3, bl.y - 6, 6, 5, "#E64A4A")
            R(c, bl.x - 3, bl.y - 4, 6, 1, "#FFFFFF")
            R(c, bl.x - 2, bl.y - 6, 1, 1, "#FFFFFF")
        },
    })
    items.sort((a, b) => a.y - b.y)
    for (const it of items) it.f()

    for (const p of w.particles) R(c, p.x, p.y, p.s, p.s, p.c)
    c.font = "bold 8px Inter"
    c.textAlign = "center"
    for (const p of w.pops) {
        c.fillStyle = "#000000AA"
        c.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1)
        c.fillStyle = p.c
        c.fillText(p.text, Math.round(p.x), Math.round(p.y))
    }
    c.update()
}

export const breedPreviews: Canvas[] = breeds.map((_b, i) => {
    const c = new Canvas(72, 40, { pixelRatio: 2 })
    c.scale(2, 2)
    drawDog(c, 18, 28, 1, i, 0, "", 0)
    c.update()
    return c
})

export const titleDog = (() => {
    const c = new Canvas(150, 70, { pixelRatio: 2 })
    c.scale(4, 4)
    drawDog(c, 16, 17, 1, 2, 0, "", 0)
    c.update()
    return c
})()

drawRoom(stage, newWorld(0), 0)

import { colors, type } from "../ui/tokens"
import { PrimaryButton, RoundAction, type Live } from "../ui/kit"
import { stage, breeds, breedPreviews, titleDog } from "../ui/room"
import { parkStage } from "../ui/park"

export type Data = {
    phase: "title" | "pick" | "play" | "won"
    breed: number
    level: number
    unlocked: boolean
    gardenUnlocked: boolean
    parkUnlocked?: boolean
    score: number
    chaos: number
    combo: number
    message: string
    carrying: boolean
}
export type Actions = {
    play(): void
    pick(breed: number): void
    level(i: number): void
    next(): void
    start(): void
    move(x: number, y: number): void
    bite(): void
    push(): void
    dig(): void
    again(): void
    menu(): void
}

const base: Data = { phase: "play", breed: 0, level: 0, unlocked: false, gardenUnlocked: false, score: 0, chaos: 0, combo: 0, message: "", carrying: false }
export const examples: Record<string, Data> = {
    "title": { ...base, phase: "title" },
    "pick": { ...base, phase: "pick" },
    "pick-unlocked": { ...base, phase: "pick", level: 1, unlocked: true, breed: 2 },
    "kitchen": { ...base, level: 1, unlocked: true, score: 420, chaos: 38, combo: 2, message: "KIBBLE EVERYWHERE! COMBO x2!" },
    "won-level1": { ...base, phase: "won", unlocked: true, score: 6480, chaos: 100, combo: 4 },
    "won-kitchen": { ...base, phase: "won", level: 1, unlocked: true, gardenUnlocked: true, score: 5200, chaos: 100, combo: 3 },
    "pick-garden": { ...base, phase: "pick", level: 2, unlocked: true, gardenUnlocked: true, breed: 1 },
    "garden": { ...base, level: 2, unlocked: true, gardenUnlocked: true, score: 610, chaos: 55, combo: 3, message: "SOIL EVERYWHERE! COMBO x3!" },
    "won-garden": { ...base, phase: "won", level: 2, unlocked: true, gardenUnlocked: true, score: 7300, chaos: 100, combo: 5 },
    "pick-park": { ...base, phase: "pick", level: 3, unlocked: true, gardenUnlocked: true, parkUnlocked: true, breed: 2 },
    "park": { ...base, level: 3, unlocked: true, gardenUnlocked: true, parkUnlocked: true, score: 480, chaos: 47, combo: 3, message: "GROUP CHASE! COMBO x3!" },
    "won-park": { ...base, phase: "won", level: 3, unlocked: true, gardenUnlocked: true, parkUnlocked: true, score: 6900, chaos: 100, combo: 4 },
    "playing": { ...base, score: 1250, chaos: 42, combo: 3, message: "CUSHION PULLED COMBO x3!" },
    "holding": { ...base, breed: 1, score: 340, chaos: 12, carrying: true, message: "SLIPPER SNATCHED" },
    "almost": { ...base, breed: 2, score: 5120, chaos: 93, combo: 5, message: "SOIL EVERYWHERE! COMBO x5!" },
}

const LevelCard = (i: number, label: () => string, data: Live<Data>, on: Actions) =>
    UIButton(UIText(label).style({ ...type.small, color: colors.text }))
        .named(`level${i}`)
        .style({
            height: 36, width: 112, borderRadius: 18, bgColor: colors.surface, border: `2px solid ${colors.border}`,
            $selected: { borderColor: colors.accent, bgColor: colors.accentSoft }, $locked: { opacity: 0.5 }, $pressed: { opacity: 0.85 },
        })
        .class({ selected: () => data.value.level === i, locked: () => (i === 1 && !data.value.unlocked) || (i === 2 && !data.value.gardenUnlocked) || (i === 3 && !data.value.parkUnlocked) })
        .onClick(() => on.level(i))

const Joystick = (on: Actions) => {
    const knob = UIBox().style({ position: "absolute", left: 36, top: 36, width: 40, height: 40, borderRadius: 20, bgColor: "#FFFFFFCC" })
    const R = 40
    const reset = () => { knob.style({ transform: "translate(0px, 0px)" }); on.move(0, 0) }
    return UIButton(knob)
        .named("joystick")
        .style({ position: "absolute", left: 20, bottom: 20, width: 112, height: 112, borderRadius: 56, bgColor: "#00000066", border: "3px solid #FFFFFF66" })
        .onTouchStart((ev) => {
            const ox = ev.clientX, oy = ev.clientY
            ev.track({
                claim: true,
                onMove: (p) => {
                    let dx = p.clientX - ox, dy = p.clientY - oy
                    const len = Math.hypot(dx, dy)
                    if (len > R) { dx = dx / len * R; dy = dy / len * R }
                    knob.style({ transform: `translate(${Math.round(dx)}px, ${Math.round(dy)}px)` })
                    on.move(dx / R, dy / R)
                },
                onEnd: reset,
                onCancel: reset,
            })
        })
}

const Hud = (data: Live<Data>, on: Actions) => UIRow(
    UIColumn(
        UIText("SCORE").style({ ...type.small, color: colors.textMuted }),
        UIText(() => String(data.value.score)).style({ ...type.bodyStrong, fontSize: 16, color: colors.accent }),
    ).style({ width: 80 }),
    UIColumn(
        UIRow(
            UIText("CHAOS").style({ ...type.small, color: colors.text }),
            UISpacer(),
            UIText(() => `${data.value.chaos}%`).style({ ...type.small, color: colors.text }),
        ),
        UIBox(
            UIBox().style({
                height: 10, borderRadius: 5,
                width: () => `${data.value.chaos}%`,
                bgColor: () => (data.value.chaos >= 70 ? colors.danger : colors.accent),
            }),
        ).style({ height: 10, borderRadius: 5, bgColor: "#FFFFFF33", mt: 2 }),
    ).style({ flexGrow: 1, flexShrink: 1 }),
    UIText(() => (data.value.combo >= 2 ? `x${data.value.combo}` : "")).style({ ...type.h2, color: colors.good, width: 44, textAlign: "center" }),
    UIButton(UIText("MENU").style({ ...type.small, color: colors.text }))
        .named("menu")
        .style({ height: 30, px: 10, borderRadius: 15, bgColor: "#FFFFFF22", $pressed: { opacity: 0.7 } })
        .onClick(on.menu),
).style({ position: "absolute", top: 6, left: 12, right: 12, alignItems: "center", gap: 10, px: 12, py: 6, borderRadius: 14, bgColor: "#140B26B3" })

const BreedCard = (i: number, data: Live<Data>, on: Actions) =>
    UIButton(
        UIImage(breedPreviews[i]).style({ width: 72, height: 40 }),
        UIText(breeds[i].name).style({ ...type.small, color: colors.text }),
    ).named(`breed${i}`)
        .style({
            flexDirection: "column", gap: 4, p: 8, width: 110, height: 78, borderRadius: 14, justifyContent: "center", alignItems: "center",
            bgColor: colors.surface, border: `2px solid ${colors.border}`, $selected: { borderColor: colors.accent, bgColor: colors.accentSoft }, $pressed: { opacity: 0.85 },
        })
        .class({ selected: () => data.value.breed === i })
        .onClick(() => on.pick(i))

export const View = (data: Live<Data>, on: Actions) => {
    const fit = () => {
        const rw = Math.min(device.width, device.height * 16 / 9)
        return { width: Math.round(rw), height: Math.round(rw * 9 / 16) }
    }
    const room = UIImage(stage).style(fit())
    const parkRoom = UIImage(parkStage).style(fit())
    device.addEventListener("resize", () => { room.style(fit()); parkRoom.style(fit()) })
    const playing = () => (data.value.phase === "play" ? "flex" : "none")
    return UIScreen(
        UIColumn(room).style({ flexGrow: 1, alignItems: "center", justifyContent: "center" }),
        UIColumn(parkRoom).style({
            position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center",
            display: () => (data.value.level === 3 && (data.value.phase === "play" || data.value.phase === "won") ? "flex" : "none"),
        }),
        Hud(data, on).style({ display: playing }),
        UIText(() => data.value.message).style({
            position: "absolute", top: 54, alignSelf: "center", px: 14, py: 4, borderRadius: 12, bgColor: "#140B26B3",
            ...type.bodyStrong, color: colors.accent, display: () => (data.value.phase === "play" && data.value.message !== "" ? "flex" : "none"),
        }),
        Joystick(on).style({ display: playing }),
        RoundAction("BITE", 68, "#E5484D").named("bite").style({ position: "absolute", right: 20, bottom: 92, display: playing }).onClick(on.bite),
        RoundAction("PUSH", 68, "#2F80ED").named("push").style({ position: "absolute", right: 100, bottom: 48, display: playing }).onClick(on.push),
        RoundAction("DIG", 68, "#8D5A2B").named("dig").style({ position: "absolute", right: 20, bottom: 14, display: playing }).onClick(on.dig),
        UIColumn(
            UIText("LONG DOG, BIG TROUBLE").style({ ...type.h1, color: colors.accent, textAlign: "center" }),
            UIText("Choose your dachshund and a place to wreck!").style({ ...type.body, color: colors.text, textAlign: "center" }),
            UIRow(BreedCard(0, data, on), BreedCard(1, data, on), BreedCard(2, data, on)).style({ gap: 10, justifyContent: "center" }),
            UIRow(
                LevelCard(0, () => "1  LIVING ROOM", data, on),
                LevelCard(1, () => (data.value.unlocked ? "2  KITCHEN" : "2  LOCKED"), data, on),
                LevelCard(2, () => (data.value.gardenUnlocked ? "3  GARDEN" : "3  LOCKED"), data, on),
                LevelCard(3, () => (data.value.parkUnlocked ? "4  DOG PARK" : "4  LOCKED"), data, on),
            ).style({ gap: 10, justifyContent: "center", flexWrap: "wrap" }),
            UIText("BITE: grab, tear, pull   PUSH: shove, tip, kick   DIG: carpet and soil").style({ ...type.small, color: colors.textMuted, textAlign: "center" }),
            PrimaryButton("START CHAOS").named("start").onClick(on.start).style({ alignSelf: "center" }),
        ).style({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, justifyContent: "center", alignItems: "stretch", gap: 12, px: 20, bgColor: "#140B26E6", display: () => (data.value.phase === "pick" ? "flex" : "none") }),
        UIColumn(
            UIColumn(UIImage(titleDog).style({ width: 150, height: 70 }))
                .style({ alignSelf: "center", bgColor: "#FFF1D6", borderRadius: 20, p: 8, mb: 4 }),
            UIText("LONG DOG,").style({ fontSize: 34, fontWeight: 700, color: colors.accent, textAlign: "center" }),
            UIText("BIG TROUBLE").style({ fontSize: 34, fontWeight: 700, color: colors.danger, textAlign: "center" }),
            UIText("One dachshund. One cozy flat.").style({ ...type.body, color: colors.text, textAlign: "center" }),
            PrimaryButton("PLAY").named("play").onClick(on.play).style({ alignSelf: "center", mt: 6 }),
        ).style({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, justifyContent: "center", alignItems: "stretch", gap: 2, px: 20, bgColor: "#140B26F2", display: () => (data.value.phase === "title" ? "flex" : "none") }),
        UIColumn(
            UIText(() => (data.value.level === 3 ? "PARK PARTY!" : data.value.level === 2 ? "GARDEN CHAOS!" : data.value.level === 1 ? "KITCHEN CHAOS!" : "CHAOS COMPLETE!")).style({ ...type.h1, color: colors.accent, textAlign: "center" }),
            UIText(() => (data.value.level === 3 ? "All the dogs love you. Best. Walk. Ever." : data.value.level === 2 ? "Dirty dog, happy dog." : data.value.level === 1 ? "Who, me? Best. Dog. Ever." : "The living room is ruined. Good dog!")).style({ ...type.body, color: colors.text, textAlign: "center" }),
            UIText("FINAL SCORE").style({ ...type.small, color: colors.textMuted, textAlign: "center", mt: 6 }),
            UIText(() => String(data.value.score)).style({ fontSize: 40, fontWeight: 700, color: colors.good, textAlign: "center" }),
            PrimaryButton("NEXT: THE KITCHEN").named("next").onClick(on.next)
                .style({ alignSelf: "center", mt: 6, display: () => (data.value.level === 0 ? "flex" : "none") }),
            PrimaryButton("NEXT: THE GARDEN").named("nextgarden").onClick(on.next)
                .style({ alignSelf: "center", mt: 6, display: () => (data.value.level === 1 ? "flex" : "none") }),
            PrimaryButton("PLAY AGAIN").named("again").onClick(on.again).style({ alignSelf: "center", mt: 6 }),
            UIButton(UIText("MENU").style({ ...type.small, color: colors.text })).named("wonmenu").onClick(on.menu)
                .style({ alignSelf: "center", height: 36, px: 24, borderRadius: 18, bgColor: "#FFFFFF22", $pressed: { opacity: 0.7 } }),
        ).style({
            position: "absolute", right: 0, top: 0, bottom: 0, justifyContent: "center", alignItems: "stretch", gap: 6, px: 20,
            left: () => (data.value.level === 3 ? "55%" : data.value.level === 2 ? "58%" : data.value.level === 1 ? "50%" : 0),
            bgColor: () => (data.value.level >= 1 ? "#140B26CC" : "#140B26E6"),
            display: () => (data.value.phase === "won" ? "flex" : "none"),
        }),
    ).style({ bgColor: colors.bg })
}

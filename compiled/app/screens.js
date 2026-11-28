import { View as GameView } from "../views/game.js";
import { data, actions, startGame } from "./game.js";
import { parkUnlocked, parkSel, parkRun, parkSnap, parkApi } from "./parkgame.js";
export const gameScreen = () => {
    startGame();
    // Finishing the garden opens the park.
    effect(() => {
        const b = data.value;
        if (b.phase === "won" && b.level === 2)
            parkUnlocked.value = true;
    });
    const merged = computed(() => {
        const b = data.value;
        const pu = parkUnlocked.value;
        if (parkRun.value) {
            const p = parkSnap.value;
            return { ...b, parkUnlocked: pu, phase: p.phase, level: 3, breed: p.breed, score: p.score, chaos: p.chaos, combo: p.combo, message: p.message, carrying: p.carrying };
        }
        if (parkSel.value && b.phase === "pick")
            return { ...b, parkUnlocked: pu, level: 3 };
        return { ...b, parkUnlocked: pu };
    });
    const acts = {
        ...actions,
        level: (i) => {
            if (i === 3) {
                if (parkUnlocked.value)
                    parkSel.value = true;
                return;
            }
            parkSel.value = false;
            actions.level(i);
        },
        start: () => {
            if (parkSel.value) {
                actions.move(0, 0);
                parkApi.start(data.value.breed);
            }
            else
                actions.start();
        },
        move: (x, y) => { if (parkRun.value)
            parkApi.move(x, y);
        else
            actions.move(x, y); },
        bite: () => { if (parkRun.value)
            parkApi.bite();
        else
            actions.bite(); },
        push: () => { if (parkRun.value)
            parkApi.push();
        else
            actions.push(); },
        dig: () => { if (parkRun.value)
            parkApi.dig();
        else
            actions.dig(); },
        again: () => { if (parkRun.value)
            parkApi.start(parkSnap.value.breed);
        else
            actions.again(); },
        menu: () => { if (parkRun.value)
            parkApi.stop();
        else
            actions.menu(); },
    };
    return GameView(merged, acts);
};

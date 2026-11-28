const palette = {
    bg: "#140B26", surface: "#2A1B4A", border: "#5B3FA0", text: "#FFF6E0", textMuted: "#BDAEE0",
    accent: "#FFC83D", accentSoft: "#4A3480", onAccent: "#2A1400", danger: "#FF5E5B", good: "#5BD98A",
}
export const colors: { [K in keyof typeof palette]: string } = theme({ ...palette, fontFamily: font("manrope") })
export const type = {
    h1: { fontSize: 28, fontWeight: 700 }, h2: { fontSize: 20, fontWeight: 700 },
    bodyStrong: { fontSize: 15, fontWeight: 700 }, body: { fontSize: 14, fontWeight: 500 }, small: { fontSize: 11, fontWeight: 700 },
}

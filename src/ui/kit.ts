import { colors, type } from "./tokens"

export type Live<T> = { readonly value: T }

export const PrimaryButton = (label: string) =>
    UIButton(UIText(label).style({ ...type.bodyStrong, color: colors.onAccent }))
        .style({ height: 46, px: 28, borderRadius: 23, bgColor: colors.accent, $pressed: { opacity: 0.8 } })

export const RoundAction = (label: string, size: number, color: string) =>
    UIButton(UIText(label).style({ ...type.small, fontSize: 12, color: "#FFFFFF" }))
        .style({ width: size, height: size, borderRadius: size / 2, bgColor: color, border: "3px solid #FFFFFFAA", opacity: 0.85, $pressed: { opacity: 1, transform: "scale(0.92)" } })

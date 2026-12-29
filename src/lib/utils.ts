import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { addDays, format, parseISO } from "date-fns";

export const cn = (...c: ClassValue[]) => twMerge(clsx(c));
export const uid = (p = "x") => p + Math.random().toString(36).slice(2, 9);
export const iso = (d: Date) => format(d, "yyyy-MM-dd");
export const today = () => iso(new Date());
export const daysFrom = (n: number) => iso(addDays(new Date(), n));
export const nice = (d: string, f = "d MMM") => format(parseISO(d), f);
export const pkr = (n: number) => "Rs " + Math.round(n).toLocaleString("en-US");
export const daysSince = (d: string | null) => (d ? Math.max(0, Math.round((Date.now() - parseISO(d).getTime()) / 864e5)) : Infinity);
export const listed = (l: string[]) => new Intl.ListFormat("en-GB").format(l);
export const plural = (n: number, w: string, p = w + "s") => `${n} ${n === 1 ? w : p}`;

export const COLORS: Record<string, string> = {
  White: "#ffffff", Ivory: "#efe8da", Cream: "#e9dfca", Beige: "#cfbfa6", Tan: "#b5875a", Brown: "#6e4b37", Black: "#23211f", Grey: "#8d8e90", Navy: "#2b3650", Blue: "#7a9cc0",
  Teal: "#3d7d80", Green: "#4c6b4c", Olive: "#6d6b45", Mustard: "#d0a13a", Orange: "#cf7347", Red: "#b9302f", Burgundy: "#6f2436", Pink: "#dda7a9", Purple: "#7b6a8e", Gold: "#c6a15b", Silver: "#bfc3c7",
};
export const NEUTRALS = ["White", "Ivory", "Cream", "Beige", "Tan", "Brown", "Black", "Grey", "Navy", "Gold", "Silver"];

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell/Shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KLOSET", template: "%s | KLOSET" },
  description: "Your wardrobe, your personal stylist, your fashion studio, all in one place.",
};
export const viewport: Viewport = { themeColor: "#F3F0EA" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}

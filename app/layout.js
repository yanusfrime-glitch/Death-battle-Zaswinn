import "./globals.css";
import Menu from "./Menu";
import { Bangers, Comic_Neue } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

const display = Bangers({ subsets: ["latin"], weight: "400", variable: "--f-display" });
const body = Comic_Neue({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-body" });
export const metadata = { title: "AI Death Battle Simulator" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <Menu />
        <Analytics />
      </body>
    </html>
  );
}

import "./globals.css";
import Menu from "./Menu";
import Peringkat from "./Peringkat";
import Tema from "./Tema";
import { Bangers, Comic_Neue } from "next/font/google";

const display = Bangers({ subsets: ["latin"], weight: "400", variable: "--f-display" });
const body = Comic_Neue({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-body" });
export const metadata = { title: "AI Death Battle Simulator" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>{children}<script src="/poster.js" async /><script src="/tahunbaru.js" async /><Menu /><Peringkat diam /><Tema /></body>
    </html>
  );
}

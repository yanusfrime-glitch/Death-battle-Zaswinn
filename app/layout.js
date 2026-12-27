import "./globals.css";
import Effects from "./Effects";
import { Chakra_Petch, Source_Sans_3 } from "next/font/google";

const display = Chakra_Petch({ subsets: ["latin"], weight: ["500", "700"], variable: "--f-display" });
const body = Source_Sans_3({ subsets: ["latin"], variable: "--f-body" });
export const metadata = { title: "AI Death Battle Simulator" };

export default function Layout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>
  <Effects />
  {children}
</body>
    </html>
  );
}

import "./globals.css";
import Menu from "./Menu";
import Peringkat from "./Peringkat";

const display = ({className:"",variable:""});
const body = ({className:"",variable:""});
export const metadata = { title: "AI Death Battle Simulator" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>{children}<script src="/tahunbaru.js" async /><Menu /><Peringkat diam /></body>
    </html>
  );
}

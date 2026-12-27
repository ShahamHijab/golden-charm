import "./globals.css";
import Sparkles from "../components/sparkles";
import Header from "../components/header";
import { Footer, Message } from "../components/info";
export const metadata = { metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"), openGraph: { siteName: "Golden Charm by Shaham", type: "website" }, title: "Golden Charm by Shaham", description: "Made-to-order pipe-cleaner crafts, delivered in Pakistan" };
export default function Layout({ children }) {
  return (<html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `var t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")` }} /></head><body>
    <Sparkles />
    <Header />
    <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-6">{children}</main><Footer /><Message />
  </body></html>);
}

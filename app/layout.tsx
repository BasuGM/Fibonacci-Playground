import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "katex/dist/katex.min.css";
import "./style.css";
import { Header, Footer } from "./shell";
export const metadata = {
  title: "Fibonacci. — An interactive mathematical journey",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

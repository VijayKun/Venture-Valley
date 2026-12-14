import "@fontsource-variable/nunito";
import "./style.css";
export const metadata = { title: "Venture Valley • Explore the world of SaaS" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import "@fontsource-variable/nunito";
import "./style.css";
export const metadata = {
  title: "ROGOR Island",
  description: "A little world away from the world.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

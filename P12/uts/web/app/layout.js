import "./globals.css";

export const metadata = {
  title: "Inventaris Laboratorium",
  description:
    "Website UTS Pengembangan Aplikasi Web dengan Next.js, FastAPI, dan PostgreSQL.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

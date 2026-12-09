import "./globals.css";

export const metadata = {
  title: "Ringkas Pengumuman",
  description: "Fitur ringkas AI dengan FastAPI dan Next.js.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

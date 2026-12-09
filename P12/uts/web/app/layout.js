import "./globals.css";
import Layout from "../components/Layout.jsx";
import { KoleksiProvider } from "../context/KoleksiProvider.jsx";

export const metadata = {
  title: "Inventaris Laboratorium",
  description: "Website UTS Pengembangan Aplikasi Web.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <KoleksiProvider>
          <Layout>{children}</Layout>
        </KoleksiProvider>
      </body>
    </html>
  );
}

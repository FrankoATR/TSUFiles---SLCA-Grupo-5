import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TSUFiles - Gestión de Archivos Cifrados",
  description:
    "Plataforma web de gestión de archivos cifrados con almacenamiento seguro AES-256-GCM",
  icons: {
    icon: "/icon",
    shortcut: "/icon",
    apple: "/icon",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}

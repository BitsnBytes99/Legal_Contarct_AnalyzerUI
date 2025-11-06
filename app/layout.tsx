// app/layout.tsx
import "./globals.css";

export const metadata = {
  title: "Contract Analyzer",
  description: "Upload and analyze legal contracts using AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body className="bg-gray-950 text-white min-h-screen">{children}</body>
    </html>
  );
}

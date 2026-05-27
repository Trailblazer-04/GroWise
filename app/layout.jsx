import "./globals.css";

export const metadata = {
  title: "GroWise",
  description: "AI-powered personal finance dashboard"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

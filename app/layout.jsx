import "./globals.css";

export const metadata = {
  title: "ColorMixLab — CSS color-mix(), Relative Color Syntax & light-dark() Studio",
  description:
    "Pure JavaScript studio for comparing CSS color-mix(in oklch/srgb/hsl), Relative Color Syntax, and light-dark() dual-theme tokens.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="apple-font min-h-screen antialiased selection:bg-violet-500/20">
        {children}
      </body>
    </html>
  );
}

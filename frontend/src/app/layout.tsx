import './globals.css';

export const metadata = {
  title: 'TestForge — Quality Intelligence',
  description: 'Flaky-test detection, failure clustering, and release readiness.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

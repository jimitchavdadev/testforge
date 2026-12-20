export const metadata = {
  title: 'TestForge — Software Quality Intelligence',
  description: 'Flaky-test detection, failure clustering, coverage trends, and release readiness'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#090d16', color: '#e2e8f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}

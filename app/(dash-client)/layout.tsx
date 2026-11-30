import './client.css';

export const metadata = { title: 'My Dashboard — FUTO Services' };

export default function ClientDashLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

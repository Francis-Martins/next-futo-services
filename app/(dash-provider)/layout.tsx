import './provider.css';

export const metadata = { title: 'Provider Dashboard — FUTO Services' };

export default function ProviderDashLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import './auth.css';

export const metadata = { title: 'Log In — FUTO Services' };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import AuthClient from './AuthClient';

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; role?: string }>;
}) {
  const { mode, role } = await searchParams;
  return (
    <AuthClient
      initialMode={mode === 'register' ? 'register' : 'login'}
      initialRole={role === 'provider' ? 'provider' : 'client'}
    />
  );
}

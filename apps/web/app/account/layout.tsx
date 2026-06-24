import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AccountSidebar from './AccountSidebar';

function decodeToken(token: string): Record<string, any> | null {
  try {
    const [, payload] = token.split('.');
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('customer_token')?.value;

  if (!token) redirect('/login');

  const payload = decodeToken(token);
  if (!payload) redirect('/login');

  const user = {
    fullName: payload.fullName as string | undefined,
    email: payload.email as string | undefined,
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col md:flex-row gap-6">
          <AccountSidebar user={user} />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}

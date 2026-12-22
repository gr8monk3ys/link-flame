import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getServerAuth } from '@/lib/auth';

// Keeps the per-request CSP nonce policy honest (lib/csp.ts): nonce routes
// must render per request. Already true here via getServerAuth, made explicit
// because tests/unit/csp.test.tsx checks every nonce route for it.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId, user } = await getServerAuth();

  // Require authentication and ADMIN role
  if (!userId || user?.role !== 'ADMIN') {
    redirect('/auth/signin?error=AccessDenied');
  }

  const navigation = [
    { name: 'Dashboard', href: '/admin' },
    { name: 'Products', href: '/admin/products' },
    { name: 'Orders', href: '/admin/orders' },
    { name: 'Users', href: '/admin/users' },
    { name: 'Settings', href: '/admin/settings' },
  ];

  return (
    <div className="pb-20">
      {/* Admin Navbar */}
      <nav className="border-b-2 border-foreground pb-3" aria-label="Admin account">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <div className="flex">
              <Link href="/admin" className="tap">
                <span className="text-xl font-bold">
                  Link Flame
                </span>
                <span className="badge ml-2">
                  Admin
                </span>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-5">
              <span className="max-w-48 truncate">
                {user?.name || user?.email}
              </span>
              <Link
                href="/"
                className="link tap"
              >
                View Site
              </Link>
              <Link
                href="/auth/signout"
                className="link tap"
              >
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-4 lg:pt-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-12">
          {/* Sidebar */}
          <aside className="shrink-0 lg:w-40">
            <nav className="flex flex-wrap gap-x-6 lg:flex-col" aria-label="Admin sections">
              {navigation.map((item) => {
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="quiet-link flex min-h-11 items-center font-bold"
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Content */}
          <div className="min-w-0 flex-1">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

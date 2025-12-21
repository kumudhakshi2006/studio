'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase';
import { handleSignOut } from '@/app/actions';
import { NAV_LINKS } from '@/lib/constants';
import { firebaseConfig } from '@/firebase/config';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, userProfile, loading } = useUser();

  const navLinks = [
    ...NAV_LINKS,
    ...(user ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
    ...(userProfile?.role === 'admin' ? [{ href: '/admin', label: 'Admin' }] : []),
  ];
  
  const onSignOut = async () => {
    await handleSignOut(firebaseConfig);
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 hidden md:flex">
          <Logo />
        </div>
        <div className="md:hidden">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={cn(
            "fixed top-14 left-0 h-[calc(100vh-3.5rem)] w-full bg-background transition-transform duration-300 ease-in-out md:hidden",
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          )}>
          <div className="flex flex-col items-center justify-center h-full gap-8">
            <nav className="flex flex-col items-center gap-6 text-lg font-medium">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    'transition-colors hover:text-foreground/80',
                    pathname === link.href ? 'text-foreground' : 'text-foreground/60'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-4">
              {!loading && (
                user ? (
                  <form action={onSignOut}>
                    <Button variant="outline">Sign Out</Button>
                  </form>
                ) : (
                  <>
                    <Button asChild variant="ghost">
                      <Link href="/login" onClick={() => setIsMenuOpen(false)}>Login</Link>
                    </Button>
                    <Button asChild>
                      <Link href="/register" onClick={() => setIsMenuOpen(false)}>Sign Up</Link>
                    </Button>
                  </>
                )
              )}
            </div>
          </div>
        </div>

        {/* Desktop Menu */}
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <nav className="hidden md:flex items-center gap-6 text-sm">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'font-medium transition-colors hover:text-foreground/80',
                    pathname === link.href ? 'text-foreground' : 'text-foreground/60'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="hidden md:flex items-center gap-2">
            {!loading && (
              user ? (
                <form action={onSignOut}>
                  <Button variant="outline">Sign Out</Button>
                </form>
              ) : (
                <>
                  <Button asChild variant="ghost">
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/register">Sign Up</Link>
                  </Button>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
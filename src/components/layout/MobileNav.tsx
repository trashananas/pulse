
"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { IconHome, IconSearch, IconBell, IconUser } from '../icons/CustomIcons';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export const MobileNav = () => {
  const pathname = usePathname();
  const { user } = useUser();
  const db = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  // Убираем @ из URL
  const cleanProfileUsername = profile?.username ? profile.username.replace('@', '') : null;
  const profileHref = cleanProfileUsername ? `/profile/${cleanProfileUsername}` : (user ? `/profile/${user.uid}` : '/login');

  const navItems = [
    { icon: IconHome, href: '/' },
    { icon: IconSearch, href: '/explore' },
    { icon: IconBell, href: '/notifications' },
    { icon: IconUser, href: profileHref },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t h-16 flex items-center justify-around z-50">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} className="w-full h-full flex items-center justify-center">
            <div className={cn(
              "p-2 rounded-full",
              isActive ? "text-primary" : "text-muted-foreground"
            )}>
              <item.icon size={26} className={cn(isActive && "stroke-[2.5px]")} />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

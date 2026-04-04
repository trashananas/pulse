
"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { IconHome, IconSearch, IconBell, IconBookmark, IconUser, IconPlus } from '../icons/CustomIcons';
import { Button } from '@/components/ui/button';

export const Navigation = () => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', icon: IconHome, href: '/' },
    { label: 'Explore', icon: IconSearch, href: '/explore' },
    { label: 'Notifications', icon: IconBell, href: '/notifications' },
    { label: 'Bookmarks', icon: IconBookmark, href: '/bookmarks' },
    { label: 'Profile', icon: IconUser, href: '/profile' },
  ];

  return (
    <nav className="flex flex-col h-full py-4 px-2 lg:px-6 sticky top-0">
      <div className="mb-8 px-2">
        <Link href="/" className="text-2xl font-black tracking-tighter">PULSE</Link>
      </div>

      <div className="space-y-2 flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center gap-4 p-3 rounded-full transition-colors group",
                isActive ? "font-bold" : "hover:bg-accent text-muted-foreground hover:text-foreground"
              )}>
                <item.icon size={26} className={cn("transition-transform group-hover:scale-110", isActive ? "stroke-[2.5px]" : "")} />
                <span className="hidden lg:block text-xl">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto">
        <Button className="w-full h-12 lg:h-14 rounded-full text-lg font-bold shadow-none">
          <IconPlus className="lg:hidden" />
          <span className="hidden lg:block">Post</span>
        </Button>
      </div>
    </nav>
  );
};

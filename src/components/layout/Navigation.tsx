
"use client"

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Hash, Bell, Mail, Bookmark, User, Settings, PlusCircle, LogOut, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';

export const Navigation = () => {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const profileHref = user ? `/profile/${user.uid}` : '/login';

  const navItems = [
    { label: 'Главная', icon: Home, href: '/' },
    { label: 'Поиск', icon: Hash, href: '/explore' },
    { label: 'Уведомления', icon: Bell, href: '/notifications' },
    { label: 'Сообщения', icon: Mail, href: '/messages' },
    { label: 'Закладки', icon: Bookmark, href: '/bookmarks' },
    { label: 'Профиль', icon: User, href: profileHref },
    { label: 'Настройки', icon: Settings, href: '/settings' },
  ];

  return (
    <nav className="flex flex-col h-full py-4 px-2 lg:px-6 sticky top-0">
      <div className="mb-6 px-4">
        <Link href="/" className="text-3xl font-black tracking-tighter text-primary italic">ПУЛЬС</Link>
      </div>

      <div className="space-y-1 flex-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center gap-4 p-3 rounded-full transition-all duration-200 group",
                isActive ? "bg-accent/40 text-primary font-bold" : "hover:bg-accent/10 text-muted-foreground hover:text-foreground"
              )}>
                <item.icon size={26} className={cn("transition-transform group-hover:scale-110", isActive && "stroke-[2.5px]")} />
                <span className="hidden lg:block text-lg">{item.label}</span>
              </div>
            </Link>
          );
        })}
        
        {/* DEV ONLY LINK */}
        <Link href="/dev-seed">
          <div className={cn(
            "flex items-center gap-4 p-3 rounded-full transition-all duration-200 group hover:bg-orange-500/10 text-orange-500/60 hover:text-orange-500 mt-4",
            pathname === '/dev-seed' && "bg-orange-500/10 text-orange-500"
          )}>
            <Database size={26} className="group-hover:scale-110" />
            <span className="hidden lg:block text-sm font-bold uppercase tracking-tighter">Seed Data</span>
          </div>
        </Link>

        <div className="mt-4 px-2">
          <Button className="w-full h-12 lg:h-14 rounded-full text-lg font-black bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all active:scale-95">
            <PlusCircle className="lg:hidden" />
            <span className="hidden lg:block">Опубликовать</span>
          </Button>
        </div>
      </div>

      <div className="mt-auto px-2">
        <button 
          onClick={handleSignOut}
          className="flex items-center gap-4 p-3 rounded-full w-full hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-all duration-200 group"
        >
          <LogOut size={26} className="group-hover:scale-110" />
          <span className="hidden lg:block text-lg font-medium">Выход</span>
        </button>
      </div>
    </nav>
  );
};

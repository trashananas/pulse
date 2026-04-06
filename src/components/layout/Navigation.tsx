
"use client"

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Hash, Bell, Mail, Bookmark, User, Settings, PlusCircle, LogOut, Database, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { doc } from 'firebase/firestore';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export const Navigation = () => {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  // Убираем @ из URL профиля
  const cleanProfileUsername = profile?.username ? profile.username.replace('@', '') : null;
  const profileHref = cleanProfileUsername ? `/profile/${cleanProfileUsername}` : (user ? `/profile/${user.uid}` : '/login');

  const navItems = [
    { label: 'Главная', icon: Home, href: '/' },
    { label: 'Поиск', icon: Hash, href: '/explore' },
    { label: 'Уведомления', icon: Bell, href: '/notifications' },
    { label: 'Сообщения', icon: Mail, href: '/messages' },
    { label: 'Закладки', icon: Bookmark, href: '/bookmarks' },
    { label: 'Профиль', icon: User, href: profileHref },
    { label: 'Настройки', icon: Settings, href: '/settings' },
  ];

  const avatarSrc = profile?.avatarUrl || user?.photoURL || '';
  const initial = (profile?.displayName || user?.email)?.[0]?.toUpperCase() || 'У';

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
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 p-3 rounded-full w-full hover:bg-accent/20 transition-all duration-200 group outline-none">
                <Avatar className="w-10 h-10 border border-border/50">
                  <AvatarImage src={avatarSrc} />
                  <AvatarFallback>{initial}</AvatarFallback>
                </Avatar>
                <div className="hidden lg:flex flex-col items-start min-w-0 flex-1">
                  <span className="font-bold text-sm truncate w-full text-left">{profile?.displayName || user.displayName || 'Пользователь'}</span>
                  <span className="text-xs text-muted-foreground truncate w-full text-left">{profile?.username || `@${user.email?.split('@')[0]}`}</span>
                </div>
                <MoreHorizontal size={18} className="hidden lg:block text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 bg-zinc-900 border-zinc-800 rounded-2xl mb-2">
              <DropdownMenuItem onClick={handleSignOut} className="p-3 text-red-500 font-bold focus:bg-red-500/10 cursor-pointer rounded-xl">
                <LogOut size={18} className="mr-2" />
                Выйти из {profile?.username || user.email?.split('@')[0]}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <button 
            onClick={() => router.push('/login')}
            className="flex items-center gap-4 p-3 rounded-full w-full hover:bg-accent/10 text-muted-foreground hover:text-foreground transition-all duration-200 group"
          >
            <User size={26} className="group-hover:scale-110" />
            <span className="hidden lg:block text-lg font-medium">Войти</span>
          </button>
        )}
      </div>
    </nav>
  );
};

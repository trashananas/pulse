
"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IconHeart, IconUser, IconPlus } from '@/components/icons/CustomIcons';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function Notifications() {
  const { user } = useUser();
  const db = useFirestore();

  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'notifications'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
  }, [db, user]);

  const { data: notifications, isLoading } = useCollection(notificationsQuery);

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground w-full">
      <div className="hidden md:flex flex-1 justify-end">
        <div className="w-20 lg:w-64 flex-shrink-0">
          <Navigation />
        </div>
      </div>

      <main className="flex-1 max-w-[600px] border-l border-r border-border/50 w-full h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center">
          <h1 className="text-xl font-black">Уведомления</h1>
        </header>

        <div className="flex flex-col divide-y divide-border/30">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка уведомлений...</div>
          ) : notifications && notifications.length > 0 ? (
            notifications.map((notif) => (
              <div key={notif.id} className="p-4 flex gap-4 hover:bg-white/[0.02] transition-colors cursor-pointer items-start">
                <div className="pt-1">
                  {notif.type === 'like' && <IconHeart className="text-red-500 fill-current" size={24} />}
                  {notif.type === 'follow' && <IconUser className="text-primary" size={24} />}
                  {notif.type === 'reply' && <IconPlus className="text-primary" size={24} />}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={notif.senderAvatar} />
                      <AvatarFallback>{notif.senderName?.[0] || 'U'}</AvatarFallback>
                    </Avatar>
                    <span className="font-bold text-sm">{notif.senderName}</span>
                  </div>
                  <p className="text-sm text-foreground/90">
                    {notif.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {notif.createdAt?.toDate ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true, locale: ru }) : 'недавно'}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              <p className="text-lg">У вас пока нет уведомлений.</p>
              <p className="text-sm">Когда кто-то лайкнет ваш пост или подпишется, вы увидите это здесь.</p>
            </div>
          )}
        </div>
      </main>

      <div className="hidden lg:flex flex-1 justify-end border-l border-border/50">
        <div className="w-72 flex-shrink-0">
          <RightSidebar />
        </div>
      </div>
      <MobileNav />
    </div>
  );
}

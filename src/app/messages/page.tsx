
"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Search, Mail, Settings, Clock } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit, orderBy } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

export default function MessagesPage() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const conversationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'conversations'),
      where('participantIds', 'array-contains', user.uid),
      orderBy('lastMessageTimestamp', 'desc'),
      limit(20)
    );
  }, [db, user]);

  const { data: conversations, isLoading } = useCollection(conversationsQuery);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground max-w-[1350px] mx-auto w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[700px] border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center justify-between">
          <h1 className="text-xl font-black">Сообщения</h1>
          <Settings size={20} className="text-muted-foreground cursor-pointer" />
        </header>

        <div className="p-4 border-b border-border/30">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Поиск сообщений" 
              className="pl-12 h-11 bg-accent/30 border-none rounded-full"
            />
          </div>
        </div>

        <div className="flex flex-col">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка диалогов...</div>
          ) : conversations && conversations.length > 0 ? (
            conversations.map((conv) => {
              const isPending = conv.status === 'pending';
              const isRequestReceiver = conv.requestSenderId !== user?.uid;
              
              return (
                <div 
                  key={conv.id} 
                  onClick={() => router.push(`/messages/${conv.id}`)}
                  className="p-4 flex gap-4 hover:bg-white/[0.02] cursor-pointer transition-colors border-b border-border/20"
                >
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={conv.avatarUrl} />
                    <AvatarFallback>{conv.title?.[0] || 'D'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold truncate">{conv.title || 'Диалог'}</span>
                        {isPending && isRequestReceiver && (
                          <Badge variant="secondary" className="bg-primary/20 text-primary text-[10px] uppercase font-black px-2">Запрос</Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {conv.lastMessageTimestamp?.toDate ? formatDistanceToNow(conv.lastMessageTimestamp.toDate(), { locale: ru }) : ''}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate flex items-center gap-1">
                      {isPending && !isRequestReceiver && <Clock size={12} className="text-primary" />}
                      {conv.lastMessageText || 'Нет сообщений'}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-6">
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-foreground italic">Добро пожаловать в сообщения!</h2>
                <p className="max-w-xs mx-auto text-sm">Здесь вы можете обмениваться приватными сообщениями с другими пользователями Пульса.</p>
              </div>
              <button className="bg-primary text-white font-black px-8 py-3 rounded-full hover:bg-primary/90 transition-all">
                Написать сообщение
              </button>
            </div>
          )}
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Mail, Settings, MessageSquarePlus } from 'lucide-react';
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
          <div className="flex items-center gap-3">
            <MessageSquarePlus size={20} className="text-primary cursor-pointer hover:scale-110 transition-transform" />
            <Settings size={20} className="text-muted-foreground cursor-pointer" />
          </div>
        </header>

        <div className="p-4 border-b border-border/30">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Поиск диалогов" 
              className="pl-12 h-11 bg-accent/20 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary"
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
              
              // Находим данные собеседника
              const otherParticipant = conv.participantsInfo?.find((p: any) => p.uid !== user?.uid) || {
                displayName: conv.title || 'Пользователь',
                avatarUrl: conv.avatarUrl || '',
                username: ''
              };

              // Чистый URL без @
              const cleanUsername = otherParticipant.username ? otherParticipant.username.replace('@', '') : otherParticipant.uid;
              
              return (
                <div 
                  key={conv.id} 
                  onClick={() => router.push(`/messages/${conv.id}`)}
                  className="p-4 flex gap-4 hover:bg-white/[0.03] cursor-pointer transition-all border-b border-border/10"
                >
                  <Avatar className="w-14 h-14 border border-border/50">
                    <AvatarImage src={otherParticipant.avatarUrl} />
                    <AvatarFallback>{otherParticipant.displayName?.[0] || 'D'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <div className="flex justify-between items-baseline gap-2 mb-0.5">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="font-bold text-[15px] truncate">{otherParticipant.displayName}</span>
                        {isPending && isRequestReceiver && (
                          <Badge className="bg-primary/20 text-primary border-none text-[9px] uppercase font-black px-1.5 h-4 flex-shrink-0">Запрос</Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                        {conv.lastMessageTimestamp?.toDate ? formatDistanceToNow(conv.lastMessageTimestamp.toDate(), { locale: ru }) : ''}
                      </span>
                    </div>
                    <p className="text-[13px] text-muted-foreground truncate leading-tight">
                      {isPending && !isRequestReceiver && (
                        <span className="text-primary font-bold mr-1 italic">Ожидает:</span>
                      )}
                      {conv.lastMessageText || 'Нет сообщений'}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-6">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                <Mail size={32} className="text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-foreground italic">Ваши переписки</h2>
                <p className="max-w-xs mx-auto text-sm">Здесь будут отображаться все ваши личные сообщения и запросы на общение.</p>
              </div>
              <Button 
                onClick={() => router.push('/explore')}
                className="bg-primary text-white font-black px-8 py-6 rounded-2xl hover:bg-primary/90 transition-all active:scale-95 shadow-lg shadow-primary/20"
              >
                Найти собеседника
              </Button>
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
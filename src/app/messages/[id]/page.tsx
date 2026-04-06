
"use client"

import { useParams, useRouter } from 'next/navigation';
import { useState, useRef, useEffect, useMemo } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, orderBy, serverTimestamp, limit } from 'firebase/firestore';
import { ArrowLeft, Send, CheckCircle2, XCircle, Lock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

export default function ConversationPage() {
  const params = useParams();
  const conversationId = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  const isMuted = useMemo(() => {
    if (!profile) return false;
    if (profile.isVerified) return false;
    const createdAt = profile.createdAt ? new Date(profile.createdAt).getTime() : 0;
    const now = Date.now();
    const ageInHours = (now - createdAt) / (1000 * 60 * 60);
    return ageInHours > 24;
  }, [profile]);

  const convRef = useMemoFirebase(() => {
    if (!db || !conversationId) return null;
    return doc(db, 'conversations', conversationId);
  }, [db, conversationId]);

  const { data: conversation, isLoading: isConvLoading } = useDoc(convRef);

  const messagesQuery = useMemoFirebase(() => {
    if (!db || !conversationId) return null;
    return query(
      collection(db, 'conversations', conversationId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
  }, [db, conversationId]);

  const { data: messages } = useCollection(messagesQuery);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (isMuted) {
      toast({ variant: "destructive", title: "Доступ ограничен", description: "Верифицируйте аккаунт, чтобы писать сообщения." });
      return;
    }

    if (!newMessage.trim() || !user || !db || !conversation) return;

    const isPending = conversation.status === 'pending';
    const isRequestSender = conversation.requestSenderId === user.uid;

    if (isPending && isRequestSender && messages && messages.length >= 1) {
      toast({ title: "Ожидайте ответа", description: "Вы можете отправить только одно сообщение до подтверждения запроса." });
      return;
    }

    const messageData = {
      senderId: user.uid,
      text: newMessage,
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, 'conversations', conversationId, 'messages'), messageData);
    updateDocumentNonBlocking(convRef!, {
      lastMessageText: newMessage,
      lastMessageTimestamp: serverTimestamp(),
    });
    setNewMessage('');
  };

  const handleRequestAction = (action: 'accepted' | 'rejected') => {
    if (!db || !convRef) return;
    updateDocumentNonBlocking(convRef, { status: action });
  };

  if (isConvLoading) return null;

  const isPending = conversation?.status === 'pending';
  const isRequestReceiver = conversation?.requestSenderId !== user?.uid;
  const isRequestSender = conversation?.requestSenderId === user?.uid;
  const isRejected = conversation?.status === 'rejected';

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground max-w-[1350px] mx-auto w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[700px] border-r border-border/50 h-full flex flex-col pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center gap-4">
          <button onClick={() => router.push('/messages')} className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-3">
             <Avatar className="w-8 h-8">
               <AvatarFallback>U</AvatarFallback>
             </Avatar>
             <span className="font-bold">Диалог</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide relative">
          {isMuted && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex flex-col items-center justify-center text-center p-6 space-y-4">
               <div className="w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center">
                <Lock className="text-destructive" size={24} />
              </div>
              <div>
                <p className="font-black text-lg text-white">ДОСТУП ОГРАНИЧЕН</p>
                <p className="text-xs text-zinc-300 max-w-xs">Верифицируйте аккаунт в настройках, чтобы продолжить общение.</p>
              </div>
            </div>
          )}
          
          {messages?.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                msg.senderId === user?.uid 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-accent/30 text-foreground rounded-tl-none'
              }`}>
                <p className="text-[15px]">{msg.text}</p>
                <p className="text-[10px] opacity-70 mt-1 text-right">
                  {msg.createdAt?.toDate ? formatDistanceToNow(msg.createdAt.toDate(), { locale: ru }) : ''}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {isPending && isRequestReceiver && (
          <div className="p-6 bg-accent/20 border-t border-border/50 flex flex-col items-center gap-4 text-center">
            <div className="space-y-1">
              <h3 className="font-bold">Запрос на переписку</h3>
              <p className="text-sm text-muted-foreground">Этот пользователь хочет начать с вами общение. Одобрите запрос, чтобы продолжить.</p>
            </div>
            <div className="flex gap-3 w-full">
              <Button 
                onClick={() => handleRequestAction('accepted')} 
                className="flex-1 bg-primary font-bold rounded-xl h-11"
              >
                <CheckCircle2 className="mr-2" size={18} /> Принять
              </Button>
              <Button 
                onClick={() => handleRequestAction('rejected')} 
                variant="outline" 
                className="flex-1 border-border font-bold rounded-xl h-11"
              >
                <XCircle className="mr-2" size={18} /> Отклонить
              </Button>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="p-4 text-center text-muted-foreground text-sm border-t">
            Запрос был отклонен. Переписка невозможна.
          </div>
        )}

        {(!isPending || (isPending && !isRequestReceiver)) && !isRejected && (
          <div className="p-4 border-t border-border/50 flex items-center gap-3 bg-background">
            {isPending && isRequestSender && messages && messages.length >= 1 ? (
              <p className="flex-1 text-center text-sm text-muted-foreground italic py-2">
                Вы отправили один запрос. Ожидайте одобрения получателем.
              </p>
            ) : (
              <>
                <Input 
                  placeholder="Напишите сообщение..." 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={isMuted}
                  className="flex-1 h-11 bg-accent/30 border-none rounded-full"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isMuted}
                  className="p-3 bg-primary text-white rounded-full hover:bg-primary/90 disabled:opacity-50 transition-all"
                >
                  <Send size={20} />
                </button>
              </>
            )}
          </div>
        )}
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

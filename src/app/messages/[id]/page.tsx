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
import { ArrowLeft, Send, CheckCircle2, XCircle, Lock, Image as ImageIcon, Smile } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Image from 'next/image';

const COMMON_EMOJIS = ["😀", "😃", "😄", "😁", "😅", "😂", "😊", "😇", "🙂", "😉", "😍", "😘", "😋", "😛", "😎", "😏", "😐", "😑", "😶", "🙄", "😳", "😴", "😵", "🤐", "🤢", "🤧", "😷", "🤒", "🤕", "😈", "👹", "👺", "💩", "👻", "💀", "👽", "👾", "🤖", "🎃", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "👐", "🙌", "👏", "🙏", "👍", "👎", "👊", "✊", "🤘", "👌", "👈", "👉", "👆", "👇", "✋", "🤚", "🖐", "🖖", "👋", "🤙", "💪", "🖕", "✍️", "🤳", "💅", "👂", "👃", "👣", "👀", "👁", "👅", "👄", "💋", "🧥", "👒", "🎓", "👑", "👟", "👞", "👓", "🕶", "🎒", "💼", "👠", "👢", "👗", "👘", "👖", "👕", "👙"];

export default function ConversationPage() {
  const params = useParams();
  const conversationId = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [newMessage, setNewMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

    if ((!newMessage.trim() && !selectedImage) || !user || !db || !conversation) return;

    const isPending = conversation.status === 'pending';
    const isRequestSender = conversation.requestSenderId === user.uid;

    if (isPending && isRequestSender && messages && messages.length >= 1) {
      toast({ title: "Ожидайте ответа", description: "Вы можете отправить только одно сообщение до подтверждения запроса." });
      return;
    }

    const messageData = {
      senderId: user.uid,
      text: newMessage,
      imageUrl: selectedImage,
      createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, 'conversations', conversationId, 'messages'), messageData);
    updateDocumentNonBlocking(convRef!, {
      lastMessageText: selectedImage ? '📷 Фотография' : newMessage,
      lastMessageTimestamp: serverTimestamp(),
    });
    
    setNewMessage('');
    setSelectedImage(null);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleRequestAction = (action: 'accepted' | 'rejected') => {
    if (!db || !convRef) return;
    updateDocumentNonBlocking(convRef, { status: action });
    toast({ title: action === 'accepted' ? "Запрос принят" : "Запрос отклонен" });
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
               <AvatarImage src={conversation?.avatarUrl} />
               <AvatarFallback>U</AvatarFallback>
             </Avatar>
             <div className="flex flex-col">
               <span className="font-bold text-sm leading-none">{conversation?.title || 'Диалог'}</span>
               {isPending && <span className="text-[10px] text-primary font-black uppercase tracking-widest mt-0.5">Запрос</span>}
             </div>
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
          
          <div className="flex flex-col gap-4">
            {messages?.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] flex flex-col ${msg.senderId === user?.uid ? 'items-end' : 'items-start'}`}>
                  <div className={`px-4 py-2.5 rounded-2xl ${
                    msg.senderId === user?.uid 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-accent/40 text-foreground rounded-tl-none'
                  }`}>
                    {msg.imageUrl && (
                      <div className="mb-2 relative rounded-xl overflow-hidden aspect-video min-w-[200px] border border-white/10">
                        <img src={msg.imageUrl} alt="Attachment" className="object-cover w-full h-full" />
                      </div>
                    )}
                    {msg.text && <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>}
                    <p className={`text-[9px] mt-1.5 opacity-60 ${msg.senderId === user?.uid ? 'text-right' : 'text-left'}`}>
                      {msg.createdAt?.toDate ? formatDistanceToNow(msg.createdAt.toDate(), { locale: ru }) : ''}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div ref={messagesEndRef} />
        </div>

        {isPending && isRequestReceiver && (
          <div className="p-6 bg-accent/20 border-t border-border/50 flex flex-col items-center gap-4 text-center">
            <div className="space-y-1">
              <h3 className="font-bold">Запрос на переписку</h3>
              <p className="text-sm text-muted-foreground">Этот пользователь хочет начать с вами общение. Одобрите запрос, чтобы продолжить.</p>
            </div>
            <div className="flex gap-3 w-full max-w-xs">
              <Button 
                onClick={() => handleRequestAction('accepted')} 
                className="flex-1 bg-primary font-bold rounded-xl h-11 transition-all active:scale-95"
              >
                <CheckCircle2 className="mr-2" size={18} /> Принять
              </Button>
              <Button 
                onClick={() => handleRequestAction('rejected')} 
                variant="outline" 
                className="flex-1 border-border font-bold rounded-xl h-11 transition-all active:scale-95"
              >
                <XCircle className="mr-2" size={18} /> Отклонить
              </Button>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="p-4 text-center text-muted-foreground text-sm border-t bg-destructive/5">
            Запрос был отклонен. Переписка невозможна.
          </div>
        )}

        {(!isPending || (isPending && !isRequestReceiver)) && !isRejected && (
          <div className="p-4 border-t border-border/50 flex flex-col gap-3 bg-background">
            {selectedImage && (
              <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-border">
                <img src={selectedImage} alt="Preview" className="object-cover w-full h-full" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full hover:bg-black"
                >
                  <XCircle size={14} />
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              {isPending && isRequestSender && messages && messages.length >= 1 ? (
                <div className="flex-1 text-center py-4 px-6 bg-accent/10 rounded-2xl border border-dashed border-border">
                  <p className="text-sm text-muted-foreground italic">
                    Вы отправили один запрос. Ожидайте одобрения получателем.
                  </p>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <ImageIcon size={22} />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={onFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="p-2 text-muted-foreground hover:text-primary transition-colors">
                        <Smile size={22} />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent side="top" className="w-72 p-2 bg-zinc-950 border-zinc-800 rounded-2xl shadow-2xl">
                      <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto scrollbar-hide">
                        {COMMON_EMOJIS.map((emoji, idx) => (
                          <button 
                            key={idx} 
                            onClick={() => setNewMessage(p => p + emoji)}
                            className="p-1.5 hover:bg-white/10 rounded-lg text-lg transition-colors"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Input 
                    placeholder="Напишите сообщение..." 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    disabled={isMuted}
                    className="flex-1 h-11 bg-accent/30 border-none rounded-full px-5 focus-visible:ring-1 focus-visible:ring-primary"
                  />
                  
                  <button 
                    onClick={handleSendMessage}
                    disabled={(!newMessage.trim() && !selectedImage) || isMuted}
                    className="p-3 bg-primary text-white rounded-full hover:bg-primary/90 disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-primary/20"
                  >
                    <Send size={20} />
                  </button>
                </>
              )}
            </div>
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
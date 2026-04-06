
"use client"

import { useState, useRef, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Image as ImageIcon, X, Lock } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
import Image from 'next/image';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from '@/hooks/use-toast';

const COMMON_EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", 
  "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🤩", "🥳", "😏", 
  "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", 
  "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🤭", "🤫", "🤥", 
  "😶", "😐", "😑", "😬", "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", "😪", "😵", "🤐", 
  "🥴", "🤢", "🤮", "🤧", "🤨", "🤫", "🤥", "🤡", "💩", "👻", "💀", "👽", "👾", "🤖", "🎃", "😺", 
  "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "🤲", "👐", "🙌", "👏", "🤝", "👍", "👎", "👊", 
  "✊", "🤛", "🤜", "🤞", "🤟", "🤘", "👌", "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐", "🖖", 
  "👋", "🤙", "💪", "🖕", "✍️", "🙏", "💍", "💄", "💋", "👄", "👅", "👂", "👃", "👣", "👁", "👀", 
  "🧠", "🦴", "🦷", "🗣", "👤", "👥", "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "💔", "❣️", "💕", 
  "💞", "💓", "💗", "💖", "🔥", "✨", "🌟", "🚀", "🎉", "💯"
];

const IconSmiley = ({ size = 22 }: { size?: number }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="9" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
    <path d="M8 15 A 5 5 0 0 0 16 15" />
  </svg>
);

export const CreatePost = () => {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isMuted = useMemo(() => {
    if (!profile) return false;
    if (profile.isVerified) return false;
    const createdAt = profile.createdAt ? new Date(profile.createdAt).getTime() : 0;
    const now = Date.now();
    const ageInHours = (now - createdAt) / (1000 * 60 * 60);
    return ageInHours > 24;
  }, [profile]);

  const handlePost = async () => {
    if (isMuted) {
      toast({ 
        variant: "destructive", 
        title: "Доступ ограничен", 
        description: "Верифицируйте аккаунт в настройках безопасности, чтобы делать посты." 
      });
      return;
    }

    if (!user || (!content.trim() && !selectedImage)) return;
    
    setIsSubmitting(true);
    
    const postData = {
      authorId: user.uid,
      authorName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Аноним',
      authorHandle: profile?.username || `@${user.email?.split('@')[0] || 'user'}`,
      authorAvatar: profile?.avatarUrl || user.photoURL || '',
      text: content,
      imageUrl: selectedImage || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      likeCount: 0,
      repostCount: 0,
      replyCount: 0,
    };

    try {
      await addDocumentNonBlocking(collection(db, 'posts'), postData);
      setContent('');
      setSelectedImage(null);
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onImageClick = () => fileInputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addEmoji = (emoji: string) => {
    setContent(prev => prev + emoji);
  };

  const avatarSrc = profile?.avatarUrl || user?.photoURL || '';
  const initial = (profile?.displayName || user?.email)?.[0]?.toUpperCase() || 'У';

  return (
    <div className="px-4 py-6 border-b border-border/50 bg-card/30 backdrop-blur-sm relative overflow-hidden">
      {isMuted && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex flex-col items-center justify-center text-center p-6 space-y-4">
          <div className="w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center">
            <Lock className="text-destructive" size={24} />
          </div>
          <div>
            <p className="font-black text-lg text-white">АККАУНТ ЗАБЛОКИРОВАН</p>
            <p className="text-xs text-zinc-300 max-w-xs">Вы не верифицировали аккаунт в течение 24 часов. Публикация постов недоступна.</p>
          </div>
          <Button 
            onClick={() => window.location.href = '/settings/security'}
            variant="outline" 
            className="rounded-full border-white/20 text-white hover:bg-white/10 font-bold"
          >
            Верифицировать
          </Button>
        </div>
      )}

      <div className="flex gap-4">
        <Avatar className="w-12 h-12 border border-border/50">
          <AvatarImage src={avatarSrc} alt={profile?.displayName || 'User'} />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-4">
          <Textarea 
            placeholder="Что нового?" 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isSubmitting || isMuted}
            className="border-none shadow-none text-xl min-h-[60px] focus-visible:ring-0 p-0 placeholder:text-muted-foreground bg-transparent resize-none"
          />
          
          {selectedImage && (
            <div className="relative rounded-2xl overflow-hidden border border-border/50 aspect-video max-h-80 w-full group bg-muted">
              <Image src={selectedImage} alt="Selected preview" fill className="object-cover" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-3 right-3 p-2 bg-black/60 text-white rounded-full hover:bg-black/80 transition-all z-10"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-border/30">
            <div className="flex gap-2">
              <button 
                onClick={onImageClick}
                disabled={isSubmitting || isMuted}
                className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors disabled:opacity-50"
                title="Добавить фото"
              >
                <ImageIcon size={22} />
              </button>
              
              <Popover>
                <PopoverTrigger asChild>
                  <button 
                    disabled={isSubmitting || isMuted}
                    className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors disabled:opacity-50"
                    title="Добавить смайлик"
                  >
                    <IconSmiley size={22} />
                  </button>
                </PopoverTrigger>
                <PopoverContent side="top" align="start" className="w-72 p-2 bg-zinc-900 border-zinc-800 rounded-2xl shadow-2xl">
                  <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto scrollbar-hide">
                    {COMMON_EMOJIS.map((emoji, index) => (
                      <button
                        key={index}
                        onClick={() => addEmoji(emoji)}
                        className="text-xl p-1.5 hover:bg-white/10 rounded-lg transition-colors flex items-center justify-center"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <input 
                type="file" 
                hidden 
                ref={fileInputRef} 
                onChange={onFileChange} 
                accept="image/*"
              />
            </div>
            <Button 
              disabled={(!content.trim() && !selectedImage) || isSubmitting || isMuted}
              onClick={handlePost}
              className="rounded-full px-8 font-black bg-primary hover:bg-primary/90 text-white transition-all active:scale-95"
            >
              {isSubmitting ? "..." : "Пульс"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

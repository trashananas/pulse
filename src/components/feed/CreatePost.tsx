
"use client"

import { useState, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Image as ImageIcon, X } from 'lucide-react';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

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

// Кастомная иконка смайлика с увеличенными точками и дугообразной улыбкой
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
    {/* Увеличенные глаза-точки */}
    <circle cx="9" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
    {/* Улыбка как дуга окружности */}
    <path d="M8 15 A 5 5 0 0 0 16 15" />
  </svg>
);

export const CreatePost = () => {
  const { user } = useUser();
  const db = useFirestore();
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePost = async () => {
    if (!user || (!content.trim() && !selectedImage)) return;
    
    setIsSubmitting(true);
    
    const postData = {
      authorId: user.uid,
      authorName: user.displayName || user.email?.split('@')[0] || 'Аноним',
      authorHandle: `@${user.email?.split('@')[0] || 'user'}`,
      authorAvatar: user.photoURL || '',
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

  return (
    <div className="px-4 py-6 border-b border-border/50 bg-card/30 backdrop-blur-sm">
      <div className="flex gap-4">
        <Avatar className="w-12 h-12 border border-border/50">
          <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || 'User'} />
          <AvatarFallback>{user?.email?.[0].toUpperCase() || 'У'}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-4">
          <Textarea 
            placeholder="Что нового?" 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isSubmitting}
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
                disabled={isSubmitting}
                className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors disabled:opacity-50"
                title="Добавить фото"
              >
                <ImageIcon size={22} />
              </button>
              
              <Popover>
                <PopoverTrigger asChild>
                  <button 
                    disabled={isSubmitting}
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
              disabled={(!content.trim() && !selectedImage) || isSubmitting}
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

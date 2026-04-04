
"use client"

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IconHeart, IconMessage, IconShare, IconBookmark } from '../icons/CustomIcons';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface PostCardProps {
  user: {
    name: string;
    username: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
  image?: string;
  stats: {
    likes: number;
    replies: number;
    reposts: number;
  };
}

export const PostCard = ({ user, content, timestamp, image, stats }: PostCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  return (
    <article className="border-b px-4 py-3 hover:bg-accent/10 transition-colors cursor-pointer group/card">
      <div className="flex gap-3">
        <Avatar className="w-11 h-11 border border-border">
          <AvatarImage src={user.avatar} />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-1 group/user">
              <span className="font-bold text-[15px] hover:underline">{user.name}</span>
              <span className="text-[15px] text-muted-foreground">{user.username}</span>
              <span className="text-[15px] text-muted-foreground">· {timestamp}</span>
            </div>
          </div>
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{content}</p>
          
          {image && (
            <div className="relative mt-3 rounded-2xl overflow-hidden border bg-muted aspect-video">
              <Image 
                src={image} 
                alt="Post media" 
                fill 
                className="object-cover transition-transform group-hover/card:scale-[1.02]" 
                unoptimized 
              />
            </div>
          )}

          <div className="flex items-center justify-between max-w-md pt-2">
            <button className="flex items-center gap-2 group/action transition-colors text-muted-foreground hover:text-primary">
              <div className="p-2 rounded-full group-hover/action:bg-accent transition-colors">
                <IconMessage size={18} />
              </div>
              <span className="text-sm">{stats.replies}</span>
            </button>
            <button className="flex items-center gap-2 group/action transition-colors text-muted-foreground hover:text-primary">
              <div className="p-2 rounded-full group-hover/action:bg-accent transition-colors">
                <IconShare size={18} />
              </div>
              <span className="text-sm">{stats.reposts}</span>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }}
              className={cn(
                "flex items-center gap-2 group/action transition-colors",
                isLiked ? "text-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              <div className="p-2 rounded-full group-hover/action:bg-accent transition-colors">
                <IconHeart size={18} className={cn(isLiked && "fill-current stroke-[2px]")} />
              </div>
              <span className="text-sm font-medium">{stats.likes + (isLiked ? 1 : 0)}</span>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsBookmarked(!isBookmarked); }}
              className={cn(
                "p-2 rounded-full transition-colors",
                isBookmarked ? "text-primary bg-accent" : "text-muted-foreground hover:text-primary hover:bg-accent"
              )}
            >
              <IconBookmark size={18} className={cn(isBookmarked && "fill-current")} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

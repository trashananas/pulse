
"use client"

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Repeat2, Heart, Share, Bookmark, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface PostCardProps {
  id: string | number;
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

export const PostCard = ({ id, user, content, timestamp, image, stats }: PostCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  return (
    <article className="border-b border-border/50 px-4 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer group/card">
      <div className="flex gap-4">
        <Link href={`/profile/${user.username.replace('@', '')}`} onClick={(e) => e.stopPropagation()}>
          <Avatar className="w-12 h-12 border border-border/50 hover:opacity-80 transition-opacity">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{user.name[0]}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-[15px] hover:underline leading-none">{user.name}</span>
              <span className="text-[14px] text-muted-foreground leading-none">{user.username}</span>
              <span className="text-[14px] text-muted-foreground leading-none">· {timestamp}</span>
            </div>
            <button className="p-2 hover:bg-accent/20 rounded-full text-muted-foreground transition-colors">
              <MoreHorizontal size={18} />
            </button>
          </div>
          
          <p className="text-[16px] leading-relaxed whitespace-pre-wrap">{content}</p>
          
          {image && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-border/50 bg-muted aspect-video">
              <Image 
                src={image} 
                alt="Post content" 
                fill 
                className="object-cover transition-transform duration-500 group-hover/card:scale-[1.01]" 
                unoptimized 
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button className="flex items-center gap-2 group/action text-muted-foreground hover:text-primary transition-colors">
              <div className="p-2 rounded-full group-hover/action:bg-primary/10">
                <MessageCircle size={19} />
              </div>
              <span className="text-sm">{stats.replies}</span>
            </button>
            <button className="flex items-center gap-2 group/action text-muted-foreground hover:text-green-500 transition-colors">
              <div className="p-2 rounded-full group-hover/action:bg-green-500/10">
                <Repeat2 size={19} />
              </div>
              <span className="text-sm">{stats.reposts}</span>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }}
              className={cn(
                "flex items-center gap-2 group/action transition-colors",
                isLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
              )}
            >
              <div className={cn("p-2 rounded-full", isLiked ? "bg-red-500/10" : "group-hover/action:bg-red-500/10")}>
                <Heart size={19} className={cn(isLiked && "fill-current")} />
              </div>
              <span className="text-sm font-medium">{stats.likes + (isLiked ? 1 : 0)}</span>
            </button>
            <div className="flex items-center">
              <button 
                onClick={(e) => { e.stopPropagation(); setIsBookmarked(!isBookmarked); }}
                className={cn(
                  "p-2 rounded-full transition-colors",
                  isBookmarked ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
              >
                <Bookmark size={19} className={cn(isBookmarked && "fill-current")} />
              </button>
              <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-colors">
                <Share size={19} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

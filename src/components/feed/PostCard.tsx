
"use client"

import { useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Repeat2, Heart, Share, Bookmark, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp, increment } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface PostCardProps {
  post: any;
  isProfileView?: boolean;
}

export const PostCard = ({ post, isProfileView }: PostCardProps) => {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const postId = post?.id;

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

  const likeRef = useMemoFirebase(() => {
    if (!db || !user || !postId) return null;
    return doc(db, 'posts', postId, 'likes', user.uid);
  }, [db, user, postId]);
  
  const { data: likeDoc } = useDoc(likeRef);
  const isLiked = !!likeDoc;

  const repostRef = useMemoFirebase(() => {
    if (!db || !user || !postId) return null;
    return doc(db, 'posts', postId, 'reposts', user.uid);
  }, [db, user, postId]);

  const { data: repostDoc } = useDoc(repostRef);
  const isReposted = !!repostDoc;

  const bookmarkRef = useMemoFirebase(() => {
    if (!db || !user || !postId) return null;
    return doc(db, 'users', user.uid, 'bookmarks', postId);
  }, [db, user, postId]);

  const { data: bookmarkDoc } = useDoc(bookmarkRef);
  const isBookmarked = !!bookmarkDoc;

  if (!post || !postId) return null;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!db || !user || !postId) return;

    const postRef = doc(db, 'posts', postId);
    const postLikeRef = doc(db, 'posts', postId, 'likes', user.uid);
    const userLikeRef = doc(db, 'users', user.uid, 'liked_posts', postId);

    if (isLiked) {
      deleteDocumentNonBlocking(postLikeRef);
      deleteDocumentNonBlocking(userLikeRef);
      updateDocumentNonBlocking(postRef, {
        likeCount: increment(-1)
      });
    } else {
      const likeData = { userId: user.uid, createdAt: serverTimestamp() };
      const userLikeData = { 
        userId: user.uid, 
        postId: postId, 
        createdAt: serverTimestamp(),
        postData: post 
      };
      setDocumentNonBlocking(postLikeRef, likeData, { merge: true });
      setDocumentNonBlocking(userLikeRef, userLikeData, { merge: true });
      updateDocumentNonBlocking(postRef, {
        likeCount: increment(1)
      });
    }
  };

  const handleRepost = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMuted) {
      toast({ variant: "destructive", title: "Доступ ограничен", description: "Верифицируйте аккаунт для репостов." });
      return;
    }

    if (!db || !user || !postId) return;

    const postRef = doc(db, 'posts', postId);
    const postRepostRef = doc(db, 'posts', postId, 'reposts', user.uid);
    const userRepostRef = doc(db, 'users', user.uid, 'reposted_posts', postId);

    if (isReposted) {
      deleteDocumentNonBlocking(postRepostRef);
      deleteDocumentNonBlocking(userRepostRef);
      updateDocumentNonBlocking(postRef, {
        repostCount: increment(-1)
      });
    } else {
      const repostData = { 
        userId: user.uid, 
        postId: postId, 
        createdAt: serverTimestamp(),
        postData: { ...post, id: postId, isRepost: false } 
      };
      setDocumentNonBlocking(postRepostRef, { userId: user.uid, createdAt: serverTimestamp() }, { merge: true });
      setDocumentNonBlocking(userRepostRef, repostData, { merge: true });
      updateDocumentNonBlocking(postRef, {
        repostCount: increment(1)
      });
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!db || !user || !postId) return;

    const userBookmarkRef = doc(db, 'users', user.uid, 'bookmarks', postId);

    if (isBookmarked) {
      deleteDocumentNonBlocking(userBookmarkRef);
    } else {
      setDocumentNonBlocking(userBookmarkRef, {
        userId: user.uid,
        postId: postId,
        createdAt: serverTimestamp(),
        postData: post
      }, { merge: true });
    }
  };

  const navigateToPost = () => {
    const targetId = post.postId || postId;
    router.push(`/post/${targetId}`);
  };

  const timestamp = post.createdAt?.toDate 
    ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true, locale: ru })
    : 'только что';

  // Парсинг текста для выделения хэштегов и упоминаний. Убираем @ из URL.
  const renderText = (text: string) => {
    if (!text) return null;
    return text.split(/(\s+)/).map((part, i) => {
      if (part.startsWith('#')) {
        const tag = part.slice(1).replace(/[.,!?;:]/g, '');
        return (
          <Link 
            key={i} 
            href={`/explore?q=%23${tag}`} 
            onClick={(e) => e.stopPropagation()}
            className="text-primary hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      if (part.startsWith('@')) {
        const handle = part.replace(/[.,!?;:]/g, '');
        // Убираем @ из URL
        const cleanHandle = handle.replace('@', '');
        return (
          <Link 
            key={i} 
            href={`/profile/${cleanHandle}`} 
            onClick={(e) => e.stopPropagation()}
            className="text-primary hover:underline font-medium"
          >
            {part}
          </Link>
        );
      }
      return part;
    });
  };

  // Чистая ссылка для профиля (убираем @)
  const cleanAuthorHandle = post.authorHandle ? post.authorHandle.replace('@', '') : null;
  const authorProfileUrl = cleanAuthorHandle ? `/profile/${cleanAuthorHandle}` : `/profile/${post.authorId}`;

  return (
    <article 
      onClick={navigateToPost}
      className="border-b border-border/50 px-4 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer group/card"
    >
      {post.isRepost && (
        <div className="flex items-center gap-2 mb-2 ml-10 text-xs font-bold text-muted-foreground">
          <Repeat2 size={14} className="text-green-500" />
          <span>Репостнуто</span>
        </div>
      )}
      <div className="flex gap-4">
        <Link href={authorProfileUrl} onClick={(e) => e.stopPropagation()}>
          <Avatar className="w-12 h-12 border border-border/50 hover:opacity-80 transition-opacity">
            <AvatarImage src={post.authorAvatar} alt={post.authorName} />
            <AvatarFallback>{post.authorName?.[0] || 'У'}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link href={authorProfileUrl} onClick={(e) => e.stopPropagation()} className="font-bold text-[15px] hover:underline leading-none">
                {post.authorName || 'Пользователь'}
              </Link>
              <Link href={authorProfileUrl} onClick={(e) => e.stopPropagation()} className="text-[14px] text-muted-foreground hover:text-foreground transition-colors leading-none">
                {post.authorHandle || '@user'}
              </Link>
              <span className="text-[14px] text-muted-foreground leading-none">· {timestamp}</span>
            </div>
            <button className="p-2 hover:bg-accent/20 rounded-full text-muted-foreground transition-colors" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal size={18} />
            </button>
          </div>
          
          <div className="text-[16px] leading-relaxed whitespace-pre-wrap">
            {renderText(post.text)}
          </div>
          
          {post.imageUrl && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-border/50 bg-muted aspect-video w-full h-[300px]">
              <Image 
                src={post.imageUrl} 
                alt="Post media" 
                fill
                className="object-cover transition-transform duration-500 group-hover/card:scale-[1.01]" 
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button className="flex items-center gap-2 group/action text-muted-foreground hover:text-primary transition-colors">
              <div className="p-2 rounded-full group-hover/action:bg-primary/10">
                <MessageCircle size={19} />
              </div>
              <span className="text-sm">{post.replyCount || 0}</span>
            </button>
            <button 
              onClick={handleRepost}
              className={cn(
                "flex items-center gap-2 group/action transition-colors",
                isReposted ? "text-green-500" : "text-muted-foreground hover:text-green-500"
              )}
            >
              <div className={cn("p-2 rounded-full", isReposted ? "bg-green-500/10" : "group-hover/action:bg-green-500/10")}>
                <Repeat2 size={19} className={cn(isReposted && "stroke-[2.5px]")} />
              </div>
              <span className="text-sm font-medium">{post.repostCount || 0}</span>
            </button>
            <button 
              onClick={handleLike}
              className={cn(
                "flex items-center gap-2 group/action transition-colors",
                isLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
              )}
            >
              <div className={cn("p-2 rounded-full", isLiked ? "bg-red-500/10" : "group-hover/action:bg-red-500/10")}>
                <Heart size={19} className={cn(isLiked && "fill-current")} />
              </div>
              <span className="text-sm font-medium">{post.likeCount || 0}</span>
            </button>
            <div className="flex items-center">
              <button 
                onClick={handleBookmark}
                className={cn(
                  "p-2 rounded-full transition-colors",
                  isBookmarked ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
              >
                <Bookmark size={19} className={cn(isBookmarked && "fill-current")} />
              </button>
              <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-colors" onClick={(e) => e.stopPropagation()}>
                <Share size={19} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

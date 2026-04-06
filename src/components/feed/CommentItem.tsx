
"use client"

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, MoreHorizontal, Trash2 } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp, increment, collection } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';

interface CommentItemProps {
  comment: any;
  postId: string;
  allReplies: any[];
  depth?: number;
}

export const CommentItem = ({ comment, postId, allReplies, depth = 0 }: CommentItemProps) => {
  const { user } = useUser();
  const db = useFirestore();
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const commentId = comment.id;
  const isAuthor = user?.uid === comment.authorId;

  const likeRef = useMemoFirebase(() => {
    if (!db || !user || !commentId) return null;
    return doc(db, 'posts', postId, 'replies', commentId, 'likes', user.uid);
  }, [db, user, postId, commentId]);

  const { data: likeDoc } = useDoc(likeRef);
  const isLiked = !!likeDoc;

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

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!db || !user || !commentId) return;

    const replyRef = doc(db, 'posts', postId, 'replies', commentId);
    const replyLikeRef = doc(db, 'posts', postId, 'replies', commentId, 'likes', user.uid);

    if (isLiked) {
      deleteDocumentNonBlocking(replyLikeRef);
      updateDocumentNonBlocking(replyRef, { likeCount: increment(-1) });
    } else {
      setDocumentNonBlocking(replyLikeRef, { userId: user.uid, createdAt: serverTimestamp() }, { merge: true });
      updateDocumentNonBlocking(replyRef, { likeCount: increment(1) });
    }
  };

  const handleReply = async () => {
    if (!user || !replyText.trim() || !db) return;
    setIsSubmitting(true);

    const replyData = {
      postId,
      parentReplyId: commentId,
      authorId: user.uid,
      authorName: user.displayName || user.email?.split('@')[0] || 'Аноним',
      authorHandle: `@${user.email?.split('@')[0] || 'user'}`,
      authorAvatar: user.photoURL || '',
      text: replyText,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      likeCount: 0,
      repliesCount: 0,
    };

    try {
      await addDocumentNonBlocking(collection(db, 'posts', postId, 'replies'), replyData);
      const parentRef = doc(db, 'posts', postId, 'replies', commentId);
      updateDocumentNonBlocking(parentRef, { repliesCount: increment(1) });
      const postRef = doc(db, 'posts', postId);
      updateDocumentNonBlocking(postRef, { replyCount: increment(1) });
      setReplyText('');
      setIsReplying(false);
    } catch (error) {
      console.error("Error adding reply:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!isAuthor || !db) return;
    const replyRef = doc(db, 'posts', postId, 'replies', commentId);
    deleteDocumentNonBlocking(replyRef);
    const postRef = doc(db, 'posts', postId);
    updateDocumentNonBlocking(postRef, { replyCount: increment(-1) });
  };

  const timestamp = comment.createdAt?.toDate 
    ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true, locale: ru })
    : 'только что';

  const childReplies = allReplies.filter(r => r.parentReplyId === commentId);
  const cleanAuthorHandle = comment.authorHandle ? comment.authorHandle.replace('@', '') : null;
  const authorProfileUrl = cleanAuthorHandle ? `/profile/${cleanAuthorHandle}` : `/profile/${comment.authorId}`;

  return (
    <div className={cn("flex flex-col", depth > 0 && "ml-4 md:ml-10 border-l border-border/20 pl-4")}>
      <div className="p-4 flex gap-3 group/item">
        <Link href={authorProfileUrl}>
          <Avatar className="w-9 h-9 border border-border/50">
            <AvatarImage src={comment.authorAvatar} />
            <AvatarFallback>{comment.authorName?.[0] || 'У'}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 space-y-1">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link href={authorProfileUrl} className="font-bold text-sm hover:underline">
                {comment.authorName}
              </Link>
              <Link href={authorProfileUrl} className="text-xs text-muted-foreground hover:text-foreground">
                {comment.authorHandle}
              </Link>
              <span className="text-xs text-muted-foreground">· {timestamp}</span>
            </div>
            {isAuthor && (
              <button 
                onClick={handleDelete}
                className="opacity-0 group-hover/item:opacity-100 p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-full transition-all"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            {renderText(comment.text)}
          </div>
          
          <div className="flex items-center gap-6 pt-2">
            <button 
              onClick={handleLike}
              className={cn(
                "flex items-center gap-1.5 text-xs transition-colors",
                isLiked ? "text-red-500 font-bold" : "text-muted-foreground hover:text-red-500"
              )}
            >
              <Heart size={14} className={cn(isLiked && "fill-current")} />
              <span>{comment.likeCount || 0}</span>
            </button>
            <button 
              onClick={() => setIsReplying(!isReplying)}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <MessageCircle size={14} />
              <span>{comment.repliesCount || 0}</span>
            </button>
          </div>

          {isReplying && (
            <div className="mt-4 space-y-3 bg-accent/10 p-3 rounded-xl border border-border/30">
              <Textarea
                placeholder="Напишите ответ..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="bg-transparent border-none focus-visible:ring-0 min-h-[50px] p-0 text-sm resize-none"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setIsReplying(false)}>Отмена</Button>
                <Button size="sm" disabled={!replyText.trim() || isSubmitting} onClick={handleReply}>Ответить</Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {childReplies.length > 0 && (
        <div className="flex flex-col">
          {childReplies.map(reply => (
            <CommentItem 
              key={reply.id} 
              comment={reply} 
              postId={postId} 
              allReplies={allReplies} 
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

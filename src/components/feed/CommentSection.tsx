
"use client"

import { useState } from 'react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, doc, increment } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CommentItem } from './CommentItem';

interface CommentSectionProps {
  postId: string;
}

export const CommentSection = ({ postId }: CommentSectionProps) => {
  const { user } = useUser();
  const db = useFirestore();
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  const commentsQuery = useMemoFirebase(() => {
    if (!db || !postId) return null;
    return query(
      collection(db, 'posts', postId, 'replies'),
      orderBy('createdAt', 'asc')
    );
  }, [db, postId]);

  const { data: comments, isLoading } = useCollection(commentsQuery);

  const handleSubmit = async () => {
    if (!user || !newComment.trim() || !db) return;
    setIsSubmitting(true);

    const commentData = {
      postId,
      authorId: user.uid,
      authorName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Аноним',
      authorHandle: profile?.username || `@${user.email?.split('@')[0] || 'user'}`,
      authorAvatar: profile?.avatarUrl || user.photoURL || '',
      text: newComment,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      likeCount: 0,
      repliesCount: 0,
      parentReplyId: null,
    };

    try {
      await addDocumentNonBlocking(collection(db, 'posts', postId, 'replies'), commentData);
      const postRef = doc(db, 'posts', postId);
      updateDocumentNonBlocking(postRef, { replyCount: increment(1) });
      setNewComment('');
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Nest comments locally for display
  const topLevelComments = comments?.filter(c => !c.parentReplyId) || [];
  const replies = comments?.filter(c => !!c.parentReplyId) || [];

  return (
    <div className="flex flex-col">
      {user && (
        <div className="p-4 border-b border-border/30 bg-card/10">
          <div className="flex gap-4">
            <Avatar className="w-10 h-10">
              <AvatarImage src={profile?.avatarUrl || user.photoURL || ''} />
              <AvatarFallback>{(profile?.displayName || user.email)?.[0]?.toUpperCase() || 'У'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <Textarea
                placeholder="Ваш ответ"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[60px] border-none shadow-none focus-visible:ring-0 bg-transparent p-0 text-lg resize-none"
              />
              <div className="flex justify-end">
                <Button
                  disabled={!newComment.trim() || isSubmitting}
                  onClick={handleSubmit}
                  className="rounded-full px-6 font-bold"
                >
                  Ответить
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col divide-y divide-border/20">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка обсуждения...</div>
        ) : topLevelComments.length > 0 ? (
          topLevelComments.map((comment) => (
            <CommentItem 
              key={comment.id} 
              comment={comment} 
              postId={postId}
              allReplies={replies}
            />
          ))
        ) : (
          <div className="p-12 text-center text-muted-foreground">
            Здесь пока нет комментариев. Будьте первым!
          </div>
        )}
      </div>
    </div>
  );
};

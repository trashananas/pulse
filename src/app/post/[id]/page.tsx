"use client"

import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy } from 'firebase/firestore';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { PostCard } from '@/components/feed/PostCard';
import { CommentSection } from '@/components/feed/CommentSection';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PostPage() {
  const params = useParams();
  const postId = params?.id as string;
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const postRef = useMemoFirebase(() => {
    if (!db || !postId) return null;
    return doc(db, 'posts', postId);
  }, [db, postId]);

  const { data: post, isLoading: isPostLoading } = useDoc(postRef);

  if (isUserLoading || isPostLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black italic tracking-tighter">ПУЛЬС...</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Пост не найден</h1>
        <Link href="/" className="text-primary hover:underline">Вернуться на главную</Link>
      </div>
    );
  }

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground max-w-[1350px] mx-auto w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[700px] border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/60 backdrop-blur-xl z-40 border-b border-border/50 px-4 h-14 flex items-center gap-6">
          <button onClick={() => router.back()} className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-black">Пульс</h1>
        </header>

        <div className="flex flex-col">
          <PostCard post={post} />
          <div className="border-t border-border/30">
            <CommentSection postId={postId} />
          </div>
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}
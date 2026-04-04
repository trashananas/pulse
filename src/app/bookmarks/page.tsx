
"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { PostCard } from '@/components/feed/PostCard';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, limit } from 'firebase/firestore';

export default function BookmarksPage() {
  const { user } = useUser();
  const db = useFirestore();

  const bookmarksQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'bookmarks'), limit(50));
  }, [db, user]);

  const { data: bookmarkedItems, isLoading } = useCollection(bookmarksQuery);

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground w-full">
      <div className="hidden md:flex flex-1 justify-end">
        <div className="w-20 lg:w-64 flex-shrink-0">
          <Navigation />
        </div>
      </div>

      <main className="flex-1 max-w-[600px] border-l border-r border-border/50 w-full h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex flex-col justify-center">
          <h1 className="text-xl font-black">Закладки</h1>
          <p className="text-xs text-muted-foreground">@{user?.email?.split('@')[0]}</p>
        </header>

        <div className="flex flex-col">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка закладок...</div>
          ) : bookmarkedItems && bookmarkedItems.length > 0 ? (
            bookmarkedItems.map((item) => (
              <PostCard key={item.id} post={item.postData || item} />
            ))
          ) : (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center">
                <span className="text-4xl">🔖</span>
              </div>
              <h2 className="text-2xl font-black">Пока пусто</h2>
              <p className="max-w-xs">Сохраняйте интересные посты в закладки, чтобы вернуться к ним позже.</p>
            </div>
          )}
        </div>
      </main>

      <div className="hidden lg:flex flex-1 justify-end border-l border-border/50">
        <div className="w-72 flex-shrink-0">
          <RightSidebar />
        </div>
      </div>
      <MobileNav />
    </div>
  );
}

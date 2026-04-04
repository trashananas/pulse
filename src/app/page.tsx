
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, limit } from 'firebase/firestore';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { CreatePost } from '@/components/feed/CreatePost';
import { PostCard } from '@/components/feed/PostCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const postsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'posts'), limit(50));
  }, [db]);

  const { data: postsData, isLoading: isPostsLoading } = useCollection(postsQuery);

  const posts = postsData ? [...postsData].sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() || 0;
    const timeB = b.createdAt?.toMillis?.() || 0;
    return timeB - timeA;
  }) : [];

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black italic tracking-tighter">ПУЛЬС...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground w-full">
      {/* Левая колонка - Навигация прижата влево */}
      <div className="hidden md:flex flex-1 justify-start border-r border-border/50">
        <div className="w-20 lg:w-64 flex-shrink-0">
          <Navigation />
        </div>
      </div>

      {/* Центральная колонка - Лента */}
      <main className="w-full max-w-[600px] border-l border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0 flex-shrink-0">
        <header className="sticky top-0 bg-background/60 backdrop-blur-xl z-40 border-b border-border/50">
          <div className="px-4 h-14 flex items-center">
            <h1 className="text-xl font-black">Главная</h1>
          </div>
          <Tabs defaultValue="foryou" className="w-full">
            <TabsList className="w-full rounded-none bg-transparent h-12 p-0 border-b border-border/30">
              <TabsTrigger 
                value="foryou" 
                className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold text-muted-foreground data-[state=active]:text-foreground"
              >
                Для вас
              </TabsTrigger>
              <TabsTrigger 
                value="following" 
                className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold text-muted-foreground data-[state=active]:text-foreground"
              >
                Читаемые
              </TabsTrigger>
            </TabsList>
            <TabsContent value="foryou" className="mt-0">
              <CreatePost />
              <div className="flex flex-col">
                {isPostsLoading ? (
                  <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка пульса...</div>
                ) : posts && posts.length > 0 ? (
                  posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))
                ) : (
                  <div className="p-12 text-center text-muted-foreground">
                    <p className="text-lg">В ленте пока пусто.</p>
                    <p className="text-sm">Станьте первым, кто создаст историю!</p>
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="following" className="mt-0">
              <div className="p-12 text-center">
                <p className="text-muted-foreground text-lg mb-4">Здесь пока пусто.</p>
                <p className="text-sm text-muted-foreground">Подпишитесь на интересных людей, чтобы видеть их посты в этой ленте.</p>
              </div>
            </TabsContent>
          </Tabs>
        </header>
      </main>

      {/* Правая колонка - Сайдбар прижат вправо */}
      <div className="hidden lg:flex flex-1 justify-end border-l border-border/50">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}

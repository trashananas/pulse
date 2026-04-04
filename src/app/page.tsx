
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { CreatePost } from '@/components/feed/CreatePost';
import { PostCard } from '@/components/feed/PostCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const mockPosts = [
    {
      id: 1,
      user: {
        name: 'Алексей Рив',
        username: '@alex_riv',
        avatar: PlaceHolderImages[0]?.imageUrl,
      },
      content: 'Минимализм — это не просто отсутствие лишнего. Это фокус на самом важном. Пробую новый интерфейс Пульса, кажется, летит! 🚀',
      timestamp: '2ч',
      image: PlaceHolderImages[2]?.imageUrl,
      stats: { likes: 124, replies: 12, reposts: 45 }
    },
    {
      id: 2,
      user: {
        name: 'Дизайн Пульс',
        username: '@pulse_design',
        avatar: PlaceHolderImages[1]?.imageUrl,
      },
      content: 'Почему мы выбрали глубокий черный? Потому что контент должен сиять. Используйте контрасты с умом. #Дизайн #UX #Пульс',
      timestamp: '5ч',
      stats: { likes: 342, replies: 48, reposts: 156 }
    }
  ];

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black">ПУЛЬС...</div>
      </div>
    );
  }

  return (
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      <div className="hidden md:block w-20 lg:w-64">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-l border-r border-border/50 w-full pb-20 md:pb-0">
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
                {mockPosts.map((post) => (
                  <PostCard key={post.id} {...post} />
                ))}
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

      <div className="hidden lg:block w-80">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}

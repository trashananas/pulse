
"use client"

import { useState } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Input } from '@/components/ui/input';
import { IconSearch } from '@/components/icons/CustomIcons';
import { PostCard } from '@/components/feed/PostCard';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, limit } from 'firebase/firestore';

export default function Explore() {
  const [searchTerm, setSearchTerm] = useState('');
  const db = useFirestore();

  // Убрал orderBy для стабильности без индексов
  const postsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'posts'), limit(100));
  }, [db]);

  const { data: posts, isLoading } = useCollection(postsQuery);

  const filteredPosts = posts?.filter(post => 
    post.text?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.authorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.authorHandle?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      <div className="hidden md:block w-20 lg:w-64 border-r">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-r w-full pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 p-4">
          <div className="relative group">
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Поиск в Пульсе" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-11 bg-accent/50 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary"
            />
          </div>
        </header>

        <div className="border-b px-4 py-8 bg-accent/5">
          <h2 className="text-2xl font-black mb-4 tracking-tighter italic">Актуальные темы</h2>
          <div className="space-y-4">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Технологии</span>
              <span className="text-lg font-bold">Нейросети 2024</span>
              <span className="text-sm text-muted-foreground">14.2K постов</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Культура</span>
              <span className="text-lg font-bold">Минимализм в дизайне</span>
              <span className="text-sm text-muted-foreground">8.5K постов</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Поиск постов...</div>
          ) : filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              {searchTerm ? "Ничего не найдено" : "Начните вводить текст для поиска"}
            </div>
          )}
        </div>
      </main>

      <div className="hidden lg:block w-80">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

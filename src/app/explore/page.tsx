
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

  const postsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'posts'), limit(100));
  }, [db]);

  const tagsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'tags'), limit(10));
  }, [db]);

  const { data: posts, isLoading } = useCollection(postsQuery);
  const { data: tags, isLoading: isTagsLoading } = useCollection(tagsQuery);

  const filteredPosts = posts?.filter(post => 
    post.text?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.authorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.authorHandle?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground w-full">
      <div className="hidden md:flex flex-1 justify-end">
        <div className="w-20 lg:w-64 flex-shrink-0">
          <Navigation />
        </div>
      </div>

      <main className="flex-1 max-w-[600px] border-l border-r border-border/50 w-full h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 p-4 border-b">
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
            {isTagsLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted w-1/2 rounded"></div>
                <div className="h-4 bg-muted w-1/3 rounded"></div>
              </div>
            ) : tags && tags.length > 0 ? (
              tags.map((tag) => (
                <div key={tag.id} className="flex flex-col">
                  <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Тренд</span>
                  <span className="text-lg font-bold">#{tag.name || tag.id}</span>
                  <span className="text-sm text-muted-foreground">{tag.usageCount || 0} постов</span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">Здесь будут отображаться актуальные хэштеги, когда они появятся в базе.</p>
            )}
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

      <div className="hidden lg:flex flex-1 justify-end border-l border-border/50">
        <div className="w-72 flex-shrink-0">
          <RightSidebar />
        </div>
      </div>
      <MobileNav />
    </div>
  );
}

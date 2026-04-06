
"use client"

import { useState, useEffect, useRef } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Input } from '@/components/ui/input';
import { IconSearch } from '@/components/icons/CustomIcons';
import { PostCard } from '@/components/feed/PostCard';
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase';
import { collection, query, limit, orderBy, where, doc, serverTimestamp, increment, startAt, endAt } from 'firebase/firestore';
import { Search as SearchIcon, History, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Explore() {
  const { user } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Глобальные популярные запросы (для предложений >= 3 символов)
  const suggestionsQuery = useMemoFirebase(() => {
    if (!db || searchTerm.length < 3) return null;
    const lowerTerm = searchTerm.toLowerCase();
    return query(
      collection(db, 'searches'),
      orderBy('term'),
      startAt(lowerTerm),
      endAt(lowerTerm + '\uf8ff'),
      limit(5)
    );
  }, [db, searchTerm]);

  // 2. Личная история поиска (для предложений < 3 символов)
  const historyQuery = useMemoFirebase(() => {
    if (!db || !user || searchTerm.length >= 3) return null;
    return query(
      collection(db, 'users', user.uid, 'search_history'),
      orderBy('lastSearchedAt', 'desc'),
      limit(5)
    );
  }, [db, user, searchTerm]);

  const { data: globalSuggestions } = useCollection(suggestionsQuery);
  const { data: searchHistory } = useCollection(historyQuery);

  // Запрос всех постов для фильтрации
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

  const handleSearchSubmit = (term: string) => {
    if (!term.trim() || !db || !user) return;
    
    const finalTerm = term.trim();
    const termId = finalTerm.toLowerCase().replace(/\s+/g, '_');

    // 1. Записываем в глобальные поиски (Searches)
    const globalSearchRef = doc(db, 'searches', termId);
    setDocumentNonBlocking(globalSearchRef, {
      term: finalTerm,
      usageCount: increment(1),
      lastSearchedAt: serverTimestamp()
    }, { merge: true });

    // 2. Записываем в личную историю (History)
    const historyRef = collection(db, 'users', user.uid, 'search_history');
    addDocumentNonBlocking(historyRef, {
      term: finalTerm,
      lastSearchedAt: serverTimestamp()
    });

    setSearchTerm(finalTerm);
    setIsFocused(false);
  };

  // Закрытие выпадающего списка при клике вне его
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 p-4 border-b">
          <div className="relative group" ref={containerRef}>
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Поиск в Пульсе" 
              value={searchTerm}
              onFocus={() => setIsFocused(true)}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit(searchTerm)}
              className="pl-12 h-11 bg-accent/50 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary"
            />

            {/* Выпадающий список предложений */}
            {isFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
                {searchTerm.length < 3 ? (
                  <div className="p-2">
                    <h3 className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <History size={14} /> История поиска
                    </h3>
                    {searchHistory && searchHistory.length > 0 ? (
                      searchHistory.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSearchSubmit(item.term)}
                          className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors rounded-xl flex items-center gap-3"
                        >
                          <History size={16} className="text-muted-foreground" />
                          <span className="font-medium">{item.term}</span>
                        </button>
                      ))
                    ) : (
                      <p className="px-4 py-3 text-sm text-muted-foreground italic">Истории пока нет</p>
                    )}
                  </div>
                ) : (
                  <div className="p-2">
                    <h3 className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <TrendingUp size={14} /> Популярные запросы
                    </h3>
                    {globalSuggestions && globalSuggestions.length > 0 ? (
                      globalSuggestions.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSearchSubmit(item.term)}
                          className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors rounded-xl flex items-center gap-3"
                        >
                          <SearchIcon size={16} className="text-primary" />
                          <span className="font-medium">{item.term}</span>
                        </button>
                      ))
                    ) : (
                      <button
                        onClick={() => handleSearchSubmit(searchTerm)}
                        className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors rounded-xl flex items-center gap-3"
                      >
                        <SearchIcon size={16} className="text-muted-foreground" />
                        <span className="font-medium">Искать "{searchTerm}"</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <div className="border-b px-4 py-8 bg-accent/5">
          <h2 className="text-2xl font-black mb-4 tracking-tighter italic">Актуальные темы</h2>
          <div className="space-y-4">
            {posts && posts.length > 0 ? (
              // Здесь можно выводить теги из базы
              <p className="text-muted-foreground text-sm italic">Тренды формируются на основе активности...</p>
            ) : (
              <p className="text-muted-foreground text-sm">Здесь будут отображаться актуальные хэштеги.</p>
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
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
               <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center">
                <SearchIcon size={32} className="text-muted-foreground" />
              </div>
              <p>{searchTerm ? "Ничего не найдено" : "Начните вводить текст для поиска"}</p>
            </div>
          )}
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}


"use client"

import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Input } from '@/components/ui/input';
import { IconSearch } from '@/components/icons/CustomIcons';
import { PostCard } from '@/components/feed/PostCard';
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking } from '@/firebase';
import { collection, query, limit, orderBy, doc, serverTimestamp, increment, startAt, endAt } from 'firebase/firestore';
import { Search as SearchIcon, History, TrendingUp, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Алгоритм социального поиска (Weighted Scoring Algorithm)
 * @param posts Список всех постов для поиска
 * @param searchTerm Запрос пользователя
 */
const searchAlgorithm = (posts: any[], searchTerm: string) => {
  const query = searchTerm.trim().toLowerCase();
  if (!query) return [];

  const queryWords = query.split(/\s+/).filter(w => w.length > 1);

  return posts.map(post => {
    let score = 0;
    const text = (post.text || '').toLowerCase();
    const name = (post.authorName || '').toLowerCase();
    const handle = (post.authorHandle || '').toLowerCase();

    // 1. Прямое совпадение всей фразы (высший приоритет)
    if (text.includes(query)) score += 100;
    if (name.includes(query)) score += 60;
    if (handle.includes(query)) score += 80;

    // 2. Совпадение по отдельным словам из запроса
    queryWords.forEach(word => {
      if (text.includes(word)) score += 20;
      if (name.includes(word)) score += 10;
      if (handle.includes(word)) score += 15;
    });

    // 3. Совпадение по тегам (если есть в объекте)
    if (post.tags && Array.isArray(post.tags)) {
      post.tags.forEach((tag: string) => {
        const t = tag.toLowerCase();
        if (t === query || t === query.replace('#', '')) score += 150;
        if (queryWords.some(w => t.includes(w))) score += 30;
      });
    }

    return { ...post, _searchScore: score };
  })
  .filter(post => post._searchScore > 0)
  .sort((a, b) => b._searchScore - a._searchScore);
};

export default function Explore() {
  const { user } = useUser();
  const db = useFirestore();
  const searchParams = useSearchParams();
  const queryFromUrl = searchParams.get('q') || '';

  const [searchTerm, setSearchTerm] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Синхронизация с URL при переходе из сайдбара
  useEffect(() => {
    if (queryFromUrl) {
      setSearchTerm(queryFromUrl);
    }
  }, [queryFromUrl]);

  // 1. Глобальные популярные запросы (подсказки)
  const suggestionsQuery = useMemoFirebase(() => {
    if (!db || searchTerm.length < 3) return null;
    const lowerTerm = searchTerm.toLowerCase().trim();
    return query(
      collection(db, 'searches'),
      orderBy('term'),
      startAt(lowerTerm),
      endAt(lowerTerm + '\uf8ff'),
      limit(5)
    );
  }, [db, searchTerm]);

  // 2. Личная история поиска
  const historyQuery = useMemoFirebase(() => {
    if (!db || !user || searchTerm.length >= 3) return null;
    return query(
      collection(db, 'users', user.uid, 'search_history'),
      orderBy('lastSearchedAt', 'desc'),
      limit(20)
    );
  }, [db, user, searchTerm]);

  const { data: globalSuggestions } = useCollection(suggestionsQuery);
  const { data: searchHistory } = useCollection(historyQuery);

  // Дедупликация истории на клиенте (на случай старых данных с рандомными ID)
  const uniqueSearchHistory = useMemo(() => {
    if (!searchHistory) return [];
    const seen = new Set();
    return searchHistory.filter(item => {
      const normalized = item.term.toLowerCase().trim();
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    }).slice(0, 5); // Показываем только топ-5 уникальных
  }, [searchHistory]);

  // Запрос всех постов для клиентского ранжирования
  const allPostsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'posts'), limit(200));
  }, [db]);

  const { data: allPosts, isLoading } = useCollection(allPostsQuery);

  // Применяем алгоритм
  const filteredPosts = useMemo(() => {
    return searchAlgorithm(allPosts || [], searchTerm);
  }, [allPosts, searchTerm]);

  const handleSearchSubmit = (term: string) => {
    if (!term.trim() || !db || !user) return;
    
    const finalTerm = term.trim().toLowerCase();
    const termId = finalTerm.replace(/\s+/g, '_');

    // 1. Записываем в глобальные поиски
    const globalSearchRef = doc(db, 'searches', termId);
    setDocumentNonBlocking(globalSearchRef, {
      term: finalTerm,
      usageCount: increment(1),
      lastSearchedAt: serverTimestamp()
    }, { merge: true });

    // 2. Записываем в личную историю (используем стабильный ID для предотвращения дублей)
    const historyDocRef = doc(db, 'users', user.uid, 'search_history', termId);
    setDocumentNonBlocking(historyDocRef, {
      term: finalTerm,
      lastSearchedAt: serverTimestamp()
    }, { merge: true });

    setSearchTerm(finalTerm);
    setIsFocused(false);
  };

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
              placeholder="Поиск постов, людей, тегов..." 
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
                      <History size={14} /> Ваша история
                    </h3>
                    {uniqueSearchHistory.length > 0 ? (
                      uniqueSearchHistory.map((item: any) => (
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
                      <p className="px-4 py-3 text-sm text-muted-foreground italic">История пока пуста</p>
                    )}
                  </div>
                ) : (
                  <div className="p-2">
                    <h3 className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <TrendingUp size={14} /> Рекомендации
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

        {!searchTerm && (
          <div className="border-b px-4 py-12 bg-accent/5 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <Sparkles className="text-primary" size={32} />
            </div>
            <h2 className="text-3xl font-black mb-2 tracking-tighter italic">Найдите что-то новое</h2>
            <p className="text-muted-foreground max-w-sm">Ищите по ключевым словам, именам пользователей или популярным темам в Пульсе.</p>
          </div>
        )}

        <div className="flex flex-col">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground animate-pulse">Поиск постов...</div>
          ) : searchTerm && filteredPosts.length > 0 ? (
            <div className="flex flex-col">
              <div className="px-4 py-3 bg-accent/10 border-b border-border/30 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                Результаты поиска: {filteredPosts.length}
              </div>
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : searchTerm ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-4">
               <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center">
                <SearchIcon size={32} className="text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Ничего не найдено</h3>
              <p className="max-w-xs">Попробуйте изменить запрос или поискать более общие термины.</p>
            </div>
          ) : null}
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

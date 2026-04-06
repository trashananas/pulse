
"use client"

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Search, TrendingUp, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, limit, doc, serverTimestamp, increment } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

export const RightSidebar = () => {
  const { user: currentUser } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const [tagsDisplayLimit, setTagsDisplayLimit] = useState(5);
  const [usersDisplayLimit, setUsersDisplayLimit] = useState(3);
  const [searchValue, setSearchValue] = useState('');

  const tagsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'tags'), limit(20));
  }, [db]);
  const { data: trendingTags, isLoading: isTagsLoading } = useCollection(tagsQuery);

  const followingQuery = useMemoFirebase(() => {
    if (!db || !currentUser?.uid) return null;
    return query(collection(db, 'users', currentUser.uid, 'following'));
  }, [db, currentUser?.uid]);
  
  const { data: followingData } = useCollection(followingQuery);

  const followingIds = useMemo(() => {
    if (!followingData) return new Set<string>();
    return new Set(followingData.map(f => f.id));
  }, [followingData]);

  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'users'), limit(50));
  }, [db]);
  const { data: allUsers, isLoading: isUsersLoading } = useCollection(usersQuery);

  const suggestedUsers = useMemo(() => {
    if (!allUsers) return [];
    return allUsers.filter(u => 
      u.id !== currentUser?.uid && 
      !followingIds.has(u.id)
    );
  }, [allUsers, currentUser?.uid, followingIds]);

  const visibleTags = trendingTags?.slice(0, tagsDisplayLimit) || [];
  const visibleUsers = suggestedUsers.slice(0, usersDisplayLimit);

  const hasMoreTags = (trendingTags?.length || 0) > tagsDisplayLimit;
  const hasMoreUsers = suggestedUsers.length > usersDisplayLimit;

  const handleFollow = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!db || !currentUser?.uid || !targetId || currentUser.uid === targetId) return;
    if (followingIds.has(targetId)) return;

    const myFollowingRef = doc(db, 'users', currentUser.uid, 'following', targetId);
    const targetFollowersRef = doc(db, 'users', targetId, 'followers', currentUser.uid);
    const myProfileRef = doc(db, 'users', currentUser.uid);
    const targetProfileRef = doc(db, 'users', targetId);

    setDocumentNonBlocking(myFollowingRef, { createdAt: serverTimestamp() }, { merge: true });
    setDocumentNonBlocking(targetFollowersRef, { createdAt: serverTimestamp() }, { merge: true });
    updateDocumentNonBlocking(myProfileRef, { followingCount: increment(1) });
    updateDocumentNonBlocking(targetProfileRef, { followerCount: increment(1) });
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchValue.trim() && db && currentUser?.uid) {
      const finalTerm = searchValue.trim().toLowerCase();
      const termId = finalTerm.replace(/\s+/g, '_');

      setDocumentNonBlocking(doc(db, 'searches', termId), {
        term: finalTerm,
        usageCount: increment(1),
        lastSearchedAt: serverTimestamp()
      }, { merge: true });

      const historyDocRef = doc(db, 'users', currentUser.uid, 'search_history', termId);
      setDocumentNonBlocking(historyDocRef, {
        term: finalTerm,
        lastSearchedAt: serverTimestamp()
      }, { merge: true });

      router.push(`/explore?q=${encodeURIComponent(finalTerm)}`);
      setSearchValue('');
    }
  };

  return (
    <aside className="hidden lg:flex flex-col gap-6 py-4 px-4 h-screen sticky top-0 w-full overflow-hidden bg-background">
      <div className="relative group w-full flex-shrink-0">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 transition-colors group-focus-within:text-primary" />
        <Input 
          placeholder="Поиск в Пульсе" 
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={handleSearch}
          className="pl-12 h-11 bg-muted/30 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary/50 w-full"
        />
      </div>

      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <Card className="bg-card/50 border-border/50 shadow-none rounded-3xl overflow-hidden w-full flex flex-col min-h-0 max-h-[48%]">
          <CardHeader className="pb-3 px-5 pt-5 flex-shrink-0">
            <div className="flex items-center gap-2">
              <TrendingUp size={20} className="text-primary" />
              <CardTitle className="text-xl font-black">Тренды для вас</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex flex-col min-h-0 overflow-hidden">
            <ScrollArea className="flex-1">
              <div className="flex flex-col">
                {isTagsLoading ? (
                  <div className="px-5 py-4 text-sm text-muted-foreground animate-pulse">Загрузка трендов...</div>
                ) : visibleTags.length > 0 ? (
                  visibleTags.map((t) => (
                    <Link key={t.id} href={`/explore?q=%23${t.name || t.id}`}>
                      <div className="px-5 py-3 hover:bg-accent/20 cursor-pointer transition-colors border-b border-border/20 last:border-0">
                        <p className="text-[13px] text-muted-foreground">Актуально сейчас</p>
                        <p className="font-bold text-primary">#{t.name || t.id}</p>
                        <p className="text-xs text-muted-foreground">{t.usageCount || 0} постов</p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="px-5 py-8 text-center text-muted-foreground text-sm">
                    Трендов пока нет
                  </div>
                )}
              </div>
            </ScrollArea>
            {hasMoreTags && (
              <Button 
                variant="ghost" 
                onClick={() => setTagsDisplayLimit(prev => Math.min(prev + 5, 20))}
                className="w-full justify-start rounded-none h-12 text-primary hover:bg-primary/5 font-bold flex-shrink-0 border-t border-border/20"
              >
                Показать больше
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50 shadow-none rounded-3xl overflow-hidden w-full flex flex-col min-h-0 max-h-[48%]">
          <CardHeader className="pb-3 px-5 pt-5 flex-shrink-0">
            <div className="flex items-center gap-2">
              <UserPlus size={20} className="text-primary" />
              <CardTitle className="text-xl font-black">Кого читать</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex flex-col min-h-0 overflow-hidden">
            <ScrollArea className="flex-1">
              <div className="flex flex-col">
                {isUsersLoading ? (
                  <div className="px-5 py-4 text-sm text-muted-foreground animate-pulse">Загрузка рекомендаций...</div>
                ) : visibleUsers.length > 0 ? (
                  visibleUsers.map((user) => {
                    // Убираем @ из URL
                    const cleanUsername = user.username ? user.username.replace('@', '') : null;
                    const profileUrl = cleanUsername ? `/profile/${cleanUsername}` : `/profile/${user.id}`;
                    
                    return (
                      <Link key={user.id} href={profileUrl}>
                        <div className="px-5 py-4 flex items-center justify-between hover:bg-white/[0.03] cursor-pointer transition-colors border-b border-border/20 last:border-0">
                          <div className="flex gap-3 min-w-0">
                            <Avatar className="w-10 h-10 border border-border/50 flex-shrink-0">
                              <AvatarImage src={user.avatarUrl} />
                              <AvatarFallback>{user.displayName?.[0] || 'У'}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-bold text-sm leading-tight hover:underline truncate">{user.displayName}</p>
                              <p className="text-sm text-muted-foreground truncate">{user.username}</p>
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            onClick={(e) => handleFollow(e, user.id)}
                            className="rounded-full h-8 px-4 font-black bg-white text-black hover:bg-white/90 flex-shrink-0 transition-all active:scale-90"
                          >
                            Читать
                          </Button>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="px-5 py-8 text-center text-muted-foreground text-sm flex flex-col gap-2">
                    <p>Нет новых рекомендаций</p>
                    <p className="text-xs">Вы подписаны на всех популярных пользователей!</p>
                  </div>
                )}
              </div>
            </ScrollArea>
            {hasMoreUsers && (
              <Button 
                variant="ghost" 
                onClick={() => setUsersDisplayLimit(prev => Math.min(prev + 5, 20))}
                className="w-full justify-start rounded-none h-12 text-primary hover:bg-primary/5 font-bold flex-shrink-0 border-t border-border/20"
              >
                Все рекомендации
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <footer className="px-5 py-4 text-[12px] text-muted-foreground flex flex-wrap gap-x-4 gap-y-2 w-full flex-shrink-0 mt-auto">
        <Link href="#" className="hover:underline">Условия</Link>
        <Link href="#" className="hover:underline">Приватность</Link>
        <Link href="#" className="hover:underline">Куки</Link>
        <Link href="#" className="hover:underline">О нас</Link>
        <span>© 2026 Пульс</span>
      </footer>
    </aside>
  );
};

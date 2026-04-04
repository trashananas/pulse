
"use client"

import { useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/feed/PostCard';
import { MapPin, Link as LinkIcon, Calendar, ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

export default function ProfilePage() {
  const params = useParams();
  const profileId = params?.username as string;
  const { user: currentUser, isUserLoading: isAuthLoading } = useUser();
  const db = useFirestore();

  const userRef = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return doc(db, 'users', profileId);
  }, [db, profileId]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc(userRef);

  // Получаем посты, созданные автором
  const userPostsQuery = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return query(collection(db, 'posts'), where('authorId', '==', profileId));
  }, [db, profileId]);

  // Получаем репосты автора
  const repostsQuery = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return collection(db, 'users', profileId, 'reposted_posts');
  }, [db, profileId]);

  const { data: userPosts, isLoading: isPostsLoading } = useCollection(userPostsQuery);
  const { data: reposts, isLoading: isRepostsLoading } = useCollection(repostsQuery);

  const isOwnProfile = currentUser?.uid === profileId;

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black italic tracking-tighter">ПУЛЬС...</div>
      </div>
    );
  }

  const displayUser = {
    displayName: profileData?.displayName || (isOwnProfile ? (currentUser?.displayName || currentUser?.email?.split('@')[0]) : 'Пользователь'),
    username: profileData?.username || `@${(profileData?.email || currentUser?.email)?.split('@')[0] || 'user'}`,
    bio: profileData?.bio || 'Этот пользователь еще не заполнил информацию о себе.',
    location: profileData?.city || 'Земля',
    website: profileData?.website || 'pulse.app',
    joinedDate: profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString('ru-RU') : 'недавно',
    followers: profileData?.followerCount || 0,
    following: profileData?.followingCount || 0,
    avatarUrl: profileData?.avatarUrl || (isOwnProfile ? currentUser?.photoURL : null) || '',
    coverImageUrl: profileData?.coverImageUrl || `https://picsum.photos/seed/${profileId}/800/200`,
  };

  // Функция для получения времени в миллисекундах для сортировки
  const getTime = (date: any) => {
    if (!date) return 0;
    if (typeof date.toMillis === 'function') return date.toMillis();
    if (typeof date === 'string') return new Date(date).getTime();
    return 0;
  };

  // Объединяем посты и репосты в одну ленту
  const combinedFeed = [
    ...(userPosts || []).map(p => ({ ...p, isDirectPost: true })),
    ...(reposts?.map(r => ({ 
      ...(r.postData || {}), 
      isRepost: true, 
      repostedAt: r.createdAt, 
      repostId: r.id 
    })) || [])
  ].sort((a, b) => {
    const timeA = a.isRepost ? getTime(a.repostedAt) : getTime(a.createdAt);
    const timeB = b.isRepost ? getTime(b.repostedAt) : getTime(b.createdAt);
    return timeB - timeA;
  });

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground w-full">
      {/* Левая колонка - Навигация (прижата к краю) */}
      <div className="hidden md:flex flex-1 justify-start border-r border-border/50">
        <div className="w-20 lg:w-64">
          <Navigation />
        </div>
      </div>

      {/* Центральная колонка - Лента (фиксированная 600px) */}
      <main className="w-full max-w-[600px] border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/60 backdrop-blur-xl z-40 border-b border-border/50 px-4 h-14 flex items-center gap-6">
          <Link href="/" className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-black leading-tight">{displayUser.displayName}</h1>
            <p className="text-xs text-muted-foreground">{combinedFeed.length} постов и репостов</p>
          </div>
        </header>

        <div className="relative">
          <div className="h-48 w-full bg-muted relative overflow-hidden">
            <img 
              src={displayUser.coverImageUrl} 
              alt="Cover" 
              className="w-full h-full object-cover" 
              data-ai-hint="minimal background"
            />
          </div>
          <div className="px-4">
            <div className="flex justify-between items-end -mt-16 mb-4">
              <Avatar className="w-32 h-32 border-4 border-background rounded-full shadow-xl">
                <AvatarImage src={displayUser.avatarUrl} />
                <AvatarFallback className="text-4xl">{displayUser.displayName?.[0] || 'У'}</AvatarFallback>
              </Avatar>
              {isOwnProfile ? (
                <Link href="/settings">
                  <Button className="rounded-full px-6 font-black bg-white text-black hover:bg-white/90">
                    Редактировать
                  </Button>
                </Link>
              ) : (
                <Button className="rounded-full px-6 font-black bg-primary text-white hover:bg-primary/90">
                  Читать
                </Button>
              )}
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl font-black">{displayUser.displayName}</h2>
              <p className="text-muted-foreground">{displayUser.username}</p>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed">{displayUser.bio}</p>

            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin size={16} />
                <span>{displayUser.location}</span>
              </div>
              <div className="flex items-center gap-1">
                <LinkIcon size={16} />
                <span className="text-primary">{displayUser.website}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar size={16} />
                <span>Регистрация: {displayUser.joinedDate}</span>
              </div>
            </div>

            <div className="flex gap-4 mt-4 pb-6">
              <div className="hover:underline cursor-pointer">
                <span className="font-bold text-foreground">{displayUser.following}</span>
                <span className="text-muted-foreground ml-1">подписок</span>
              </div>
              <div className="hover:underline cursor-pointer">
                <span className="font-bold text-foreground">{displayUser.followers}</span>
                <span className="text-muted-foreground ml-1">подписчиков</span>
              </div>
            </div>
          </div>

          <Tabs defaultValue="posts" className="w-full">
            <TabsList className="w-full rounded-none bg-transparent h-12 p-0 border-b border-border/30">
              <TabsTrigger value="posts" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold">Посты</TabsTrigger>
              <TabsTrigger value="replies" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold text-muted-foreground data-[state=active]:text-foreground">Ответы</TabsTrigger>
              <TabsTrigger value="media" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold text-muted-foreground data-[state=active]:text-foreground">Медиа</TabsTrigger>
              <TabsTrigger value="likes" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold text-muted-foreground data-[state=active]:text-foreground">Лайки</TabsTrigger>
            </TabsList>
            <TabsContent value="posts" className="mt-0 divide-y divide-border/30">
              {isPostsLoading || isRepostsLoading ? (
                <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка ленты...</div>
              ) : combinedFeed.length > 0 ? (
                combinedFeed.map((post) => (
                  <PostCard key={post.repostId || post.id} post={post} isProfileView />
                ))
              ) : (
                <div className="p-12 text-center text-muted-foreground">
                  Пользователь еще ничего не опубликовал.
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Правая колонка - Сайдбар (растянут до правого края) */}
      <div className="hidden lg:flex flex-1 border-l border-border/50">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}

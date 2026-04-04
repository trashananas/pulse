
"use client"

import { useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc, collectionGroup, orderBy, serverTimestamp, increment, limit } from 'firebase/firestore';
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

  // Состояние подписки
  const followRef = useMemoFirebase(() => {
    if (!db || !currentUser || !profileId || currentUser.uid === profileId) return null;
    return doc(db, 'users', currentUser.uid, 'following', profileId);
  }, [db, currentUser, profileId]);

  const { data: followDoc } = useDoc(followRef);
  const isFollowing = !!followDoc;

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!db || !currentUser || !profileId || currentUser.uid === profileId) return;

    const myFollowingRef = doc(db, 'users', currentUser.uid, 'following', profileId);
    const targetFollowersRef = doc(db, 'users', profileId, 'followers', currentUser.uid);
    const myProfileRef = doc(db, 'users', currentUser.uid);
    const targetProfileRef = doc(db, 'users', profileId);

    if (isFollowing) {
      deleteDocumentNonBlocking(myFollowingRef);
      deleteDocumentNonBlocking(targetFollowersRef);
      updateDocumentNonBlocking(myProfileRef, { followingCount: increment(-1) });
      updateDocumentNonBlocking(targetProfileRef, { followerCount: increment(-1) });
    } else {
      setDocumentNonBlocking(myFollowingRef, { createdAt: serverTimestamp() }, { merge: true });
      setDocumentNonBlocking(targetFollowersRef, { createdAt: serverTimestamp() }, { merge: true });
      updateDocumentNonBlocking(myProfileRef, { followingCount: increment(1) });
      updateDocumentNonBlocking(targetProfileRef, { followerCount: increment(1) });
    }
  };

  // 1. Посты и репосты
  const userPostsQuery = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return query(
      collection(db, 'posts'), 
      where('authorId', '==', profileId),
      limit(50)
    );
  }, [db, profileId]);

  const repostsQuery = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return query(
      collection(db, 'users', profileId, 'reposted_posts'),
      limit(50)
    );
  }, [db, profileId]);

  const { data: userPosts, isLoading: isPostsLoading } = useCollection(userPostsQuery);
  const { data: reposts, isLoading: isRepostsLoading } = useCollection(repostsQuery);

  // 2. Ответы (через collectionGroup)
  const repliesQuery = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return query(
      collectionGroup(db, 'replies'),
      where('authorId', '==', profileId),
      limit(50)
    );
  }, [db, profileId]);
  const { data: userReplies, isLoading: isRepliesLoading } = useCollection(repliesQuery);

  // 3. Лайки
  const likesQuery = useMemoFirebase(() => {
    if (!db || !profileId) return null;
    return query(
      collection(db, 'users', profileId, 'liked_posts'), 
      orderBy('createdAt', 'desc'),
      limit(50)
    );
  }, [db, profileId]);
  const { data: likedItems, isLoading: isLikesLoading } = useCollection(likesQuery);

  const isOwnProfile = currentUser?.uid === profileId;

  if (isAuthLoading || isProfileLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black italic tracking-tighter">ПУЛЬС...</div>
      </div>
    );
  }

  const displayUser = {
    displayName: profileData?.displayName || (isOwnProfile ? (currentUser?.displayName || currentUser?.email?.split('@')[0]) : 'Пользователь'),
    username: profileData?.username || `@${(profileData?.email || currentUser?.email)?.split('@')[0] || 'user'}`,
    bio: profileData?.bio || '',
    location: profileData?.city || '',
    website: profileData?.website || '',
    joinedDate: profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString('ru-RU') : 'недавно',
    followers: profileData?.followerCount || 0,
    following: profileData?.followingCount || 0,
    avatarUrl: profileData?.avatarUrl || (isOwnProfile ? currentUser?.photoURL : null) || '',
    coverImageUrl: profileData?.coverImageUrl || `https://picsum.photos/seed/${profileId}/800/200`,
  };

  const getTime = (date: any) => {
    if (!date) return 0;
    if (typeof date.toMillis === 'function') return date.toMillis();
    if (typeof date === 'string') return new Date(date).getTime();
    if (date.toDate) return date.toDate().getTime();
    return 0;
  };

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

  const mediaFeed = combinedFeed.filter(p => p.imageUrl);

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground max-w-7xl mx-auto w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/60 backdrop-blur-xl z-40 border-b border-border/50 px-4 h-14 flex items-center gap-6">
          <Link href="/" className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-black leading-tight">{displayUser.displayName}</h1>
            <p className="text-xs text-muted-foreground">{combinedFeed.length} записей</p>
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
                <Button 
                  onClick={handleFollow}
                  className={`rounded-full px-6 font-black transition-colors ${
                    isFollowing 
                    ? "bg-transparent border border-zinc-700 text-white hover:bg-red-500/10 hover:text-red-500 hover:border-red-500" 
                    : "bg-white text-black hover:bg-white/90"
                  }`}
                >
                  {isFollowing ? "Отписаться" : "Читать"}
                </Button>
              )}
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl font-black">{displayUser.displayName}</h2>
              <p className="text-muted-foreground">{displayUser.username}</p>
            </div>

            {displayUser.bio && <p className="mt-4 text-[15px] leading-relaxed">{displayUser.bio}</p>}

            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-sm text-muted-foreground">
              {displayUser.location && (
                <div className="flex items-center gap-1">
                  <MapPin size={16} />
                  <span>{displayUser.location}</span>
                </div>
              )}
              {displayUser.website && (
                <div className="flex items-center gap-1">
                  <LinkIcon size={16} />
                  <a href={displayUser.website.startsWith('http') ? displayUser.website : `https://${displayUser.website}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{displayUser.website}</a>
                </div>
              )}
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
                <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка...</div>
              ) : combinedFeed.length > 0 ? (
                combinedFeed.map((post) => (
                  <PostCard key={post.repostId || post.id} post={post} isProfileView />
                ))
              ) : (
                <div className="p-12 text-center text-muted-foreground">Здесь пока пусто</div>
              )}
            </TabsContent>

            <TabsContent value="replies" className="mt-0 divide-y divide-border/30">
              {isRepliesLoading ? (
                <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка ответов...</div>
              ) : userReplies && userReplies.length > 0 ? (
                userReplies.map((reply) => (
                  <PostCard key={reply.id} post={reply} />
                ))
              ) : (
                <div className="p-12 text-center text-muted-foreground">Вы еще не отвечали на посты</div>
              )}
            </TabsContent>

            <TabsContent value="media" className="mt-0 divide-y divide-border/30">
              {mediaFeed.length > 0 ? (
                mediaFeed.map((post) => (
                  <PostCard key={post.repostId || post.id} post={post} />
                ))
              ) : (
                <div className="p-12 text-center text-muted-foreground">Нет постов с медиафайлами</div>
              )}
            </TabsContent>

            <TabsContent value="likes" className="mt-0 divide-y divide-border/30">
              {isLikesLoading ? (
                <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка лайков...</div>
              ) : likedItems && likedItems.length > 0 ? (
                likedItems.map((item) => (
                  <PostCard key={item.id} post={item.postData || item} />
                ))
              ) : (
                <div className="p-12 text-center text-muted-foreground">Вы еще не ставили лайки</div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}

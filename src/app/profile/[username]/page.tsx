"use client"

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc, orderBy, serverTimestamp, increment, limit } from 'firebase/firestore';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/feed/PostCard';
import { MapPin, Link as LinkIcon, Calendar, ArrowLeft, Users, Lock, MessageSquare } from 'lucide-center';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { MessageSquare as MessageIcon } from 'lucide-react';

const UserListItem = ({ userId, onClose }: { userId: string, onClose?: () => void }) => {
  const db = useFirestore();
  const userRef = useMemoFirebase(() => doc(db, 'users', userId), [db, userId]);
  const { data: profile, isLoading } = useDoc(userRef);

  if (isLoading) return <div className="p-4 animate-pulse bg-accent/10 rounded-xl mb-2" />;
  if (!profile) return null;

  const cleanUsername = profile.username ? profile.username.replace('@', '') : profile.id;
  const profileUrl = `/profile/${cleanUsername}`;

  return (
    <Link 
      href={profileUrl} 
      onClick={onClose}
      className="flex items-center justify-between p-3 hover:bg-accent/20 rounded-xl transition-colors mb-1"
    >
      <div className="flex items-center gap-3 overflow-hidden">
        <Avatar className="w-10 h-10 border border-border/50">
          <AvatarImage src={profile.avatarUrl} />
          <AvatarFallback>{profile.displayName?.[0] || 'У'}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-bold text-sm truncate">{profile.displayName}</p>
          <p className="text-xs text-muted-foreground truncate">{profile.username || `@${profile.id}`}</p>
        </div>
      </div>
      <Button size="sm" variant="outline" className="rounded-full h-8 text-xs font-bold">Профиль</Button>
    </Link>
  );
};

export default function ProfilePage() {
  const params = useParams();
  const rawParam = params?.username as string;
  const router = useRouter();
  const { user: currentUser, isUserLoading: isAuthLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [isFollowersOpen, setIsFollowersOpen] = useState(false);
  const [isFollowingOpen, setIsFollowingOpen] = useState(false);

  // Сначала ищем по ID
  const userRefById = useMemoFirebase(() => {
    if (!db || !rawParam) return null;
    return doc(db, 'users', rawParam);
  }, [db, rawParam]);
  const { data: profileById, isLoading: isIdLoading } = useDoc(userRefById);

  // Затем по тегу
  const usernameQuery = useMemoFirebase(() => {
    if (!db || !rawParam) return null;
    return query(collection(db, 'users'), where('username', '==', `@${rawParam}`), limit(1));
  }, [db, rawParam]);
  const { data: usersByHandle, isLoading: isHandleLoading } = useCollection(usernameQuery);

  const profileData = profileById || usersByHandle?.[0];
  const resolvedProfileId = profileData?.id;
  const isProfileLoading = isIdLoading || isHandleLoading;

  // Данные текущего пользователя для чата
  const currentUserRef = useMemoFirebase(() => {
    if (!db || !currentUser) return null;
    return doc(db, 'users', currentUser.uid);
  }, [db, currentUser]);
  const { data: currentUserProfile } = useDoc(currentUserRef);

  const followersQuery = useMemoFirebase(() => {
    if (!db || !resolvedProfileId) return null;
    return query(collection(db, 'users', resolvedProfileId, 'followers'), limit(100));
  }, [db, resolvedProfileId]);

  const followingListQuery = useMemoFirebase(() => {
    if (!db || !resolvedProfileId) return null;
    return query(collection(db, 'users', resolvedProfileId, 'following'), limit(100));
  }, [db, resolvedProfileId]);

  const { data: followersList } = useCollection(followersQuery);
  const { data: followingList } = useCollection(followingListQuery);

  const followRef = useMemoFirebase(() => {
    if (!db || !currentUser || !resolvedProfileId || currentUser.uid === resolvedProfileId) return null;
    return doc(db, 'users', currentUser.uid, 'following', resolvedProfileId);
  }, [db, currentUser, resolvedProfileId]);

  const { data: followDoc } = useDoc(followRef);
  const isFollowing = !!followDoc;
  const isOwnProfile = currentUser?.uid === resolvedProfileId;

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!db || !currentUser || !resolvedProfileId || isOwnProfile) return;

    const myFollowingRef = doc(db, 'users', currentUser.uid, 'following', resolvedProfileId);
    const targetFollowersRef = doc(db, 'users', resolvedProfileId, 'followers', currentUser.uid);
    const myProfileRef = doc(db, 'users', currentUser.uid);
    const targetProfileRef = doc(db, 'users', resolvedProfileId);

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

  const handleStartMessage = () => {
    if (!db || !currentUser || !resolvedProfileId || isOwnProfile) return;
    
    // Создаем детерминированный ID для диалога на основе UID пользователей
    const conversationId = [currentUser.uid, resolvedProfileId].sort().join('_');
    const convRef = doc(db, 'conversations', conversationId);
    
    // Сохраняем информацию об обоих участниках для синхронизации списка чатов
    const participantsInfo = [
      {
        uid: currentUser.uid,
        displayName: currentUserProfile?.displayName || currentUser.email?.split('@')[0],
        avatarUrl: currentUserProfile?.avatarUrl || '',
        username: currentUserProfile?.username || ''
      },
      {
        uid: resolvedProfileId,
        displayName: profileData?.displayName || profileData?.id,
        avatarUrl: profileData?.avatarUrl || '',
        username: profileData?.username || ''
      }
    ];

    setDocumentNonBlocking(convRef, {
      id: conversationId,
      participantIds: [currentUser.uid, resolvedProfileId],
      participantsInfo,
      status: 'pending',
      requestSenderId: currentUser.uid,
      createdAt: serverTimestamp(),
      lastMessageText: '',
      lastMessageTimestamp: serverTimestamp(),
    }, { merge: true });

    router.push(`/messages/${conversationId}`);
  };

  const userPostsQuery = useMemoFirebase(() => {
    if (!db || !resolvedProfileId) return null;
    return query(collection(db, 'posts'), where('authorId', '==', resolvedProfileId), limit(50));
  }, [db, resolvedProfileId]);

  const { data: userPosts, isLoading: isPostsLoading } = useCollection(userPostsQuery);

  if (isAuthLoading || isProfileLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black italic tracking-tighter">ПУЛЬС...</div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
        <h1 className="text-4xl font-black italic mb-4">404</h1>
        <p className="text-muted-foreground mb-8">Пользователь не найден</p>
        <Link href="/"><Button className="rounded-full px-8">На главную</Button></Link>
      </div>
    );
  }

  const displayUser = {
    displayName: profileData?.displayName || 'Пользователь',
    username: profileData?.username || `@${profileData?.id || 'user'}`,
    bio: profileData?.bio || '',
    location: profileData?.city || '',
    website: profileData?.website || '',
    joinedDate: profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString('ru-RU') : 'недавно',
    followers: profileData?.followerCount || 0,
    following: profileData?.followingCount || 0,
    avatarUrl: profileData?.avatarUrl || '',
    coverImageUrl: profileData?.coverImageUrl || `https://picsum.photos/seed/${resolvedProfileId}/800/200`,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/60 backdrop-blur-xl z-40 border-b border-border/50 px-4 h-14 flex items-center gap-6">
          <Link href="/" className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-black leading-tight">{displayUser.displayName}</h1>
            <p className="text-xs text-muted-foreground">{(userPosts || []).length} записей</p>
          </div>
        </header>

        <div className="relative">
          <div className="h-48 w-full bg-muted relative overflow-hidden">
            <img src={displayUser.coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
          </div>
          <div className="px-4">
            <div className="flex justify-between items-end -mt-16 mb-4">
              <Avatar className="w-32 h-32 border-4 border-background rounded-full shadow-xl">
                <AvatarImage src={displayUser.avatarUrl} />
                <AvatarFallback className="text-4xl">{displayUser.displayName?.[0] || 'У'}</AvatarFallback>
              </Avatar>
              <div className="flex gap-2">
                {!isOwnProfile && (
                  <Button 
                    variant="outline"
                    onClick={handleStartMessage}
                    className="rounded-full w-12 h-12 p-0 border-zinc-700 hover:bg-accent/20"
                  >
                    <MessageIcon size={20} />
                  </Button>
                )}
                {isOwnProfile ? (
                  <Link href="/settings">
                    <Button className="rounded-full px-6 font-black bg-white text-black hover:bg-white/90">Редактировать</Button>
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
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl font-black">{displayUser.displayName}</h2>
              <p className="text-muted-foreground">{displayUser.username}</p>
            </div>

            {displayUser.bio && <p className="mt-4 text-[15px] leading-relaxed">{displayUser.bio}</p>}

            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-sm text-muted-foreground">
              {displayUser.location && <div className="flex items-center gap-1"><MapPin size={16} /><span>{displayUser.location}</span></div>}
              {displayUser.website && (
                <div className="flex items-center gap-1">
                  <LinkIcon size={16} />
                  <a href={displayUser.website.startsWith('http') ? displayUser.website : `https://${displayUser.website}`} target="_blank" className="text-primary hover:underline">{displayUser.website}</a>
                </div>
              )}
              <div className="flex items-center gap-1"><Calendar size={16} /><span>Регистрация: {displayUser.joinedDate}</span></div>
            </div>

            <div className="flex gap-4 mt-4 pb-6 border-b border-border/30">
              <div onClick={() => setIsFollowingOpen(true)} className="hover:underline cursor-pointer flex items-center gap-1">
                <span className="font-bold text-foreground">{displayUser.following}</span>
                <span className="text-muted-foreground">подписок</span>
              </div>
              <div onClick={() => setIsFollowersOpen(true)} className="hover:underline cursor-pointer flex items-center gap-1">
                <span className="font-bold text-foreground">{displayUser.followers}</span>
                <span className="text-muted-foreground">подписчиков</span>
              </div>
            </div>
          </div>

          <Tabs defaultValue="posts" className="w-full">
            <TabsList className="w-full rounded-none bg-transparent h-12 p-0 border-b border-border/30">
              <TabsTrigger value="posts" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold">Посты</TabsTrigger>
              <TabsTrigger value="media" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold text-muted-foreground data-[state=active]:text-foreground">Медиа</TabsTrigger>
            </TabsList>
            
            <TabsContent value="posts" className="mt-0 divide-y divide-border/30">
              {isPostsLoading ? (
                <div className="p-8 text-center text-muted-foreground animate-pulse">Загрузка...</div>
              ) : userPosts && userPosts.length > 0 ? (
                userPosts.map((post) => (
                  <PostCard key={post.id} post={post} isProfileView />
                ))
              ) : (
                <div className="p-12 text-center text-muted-foreground">Здесь пока пусто</div>
              )}
            </TabsContent>
            <TabsContent value="media" className="mt-0">
               <div className="p-12 text-center text-muted-foreground">Медиа отсутствуют</div>
            </TabsContent>
          </Tabs>
        </div>

        <Dialog open={isFollowingOpen} onOpenChange={setIsFollowingOpen}>
          <DialogContent className="sm:max-w-[425px] bg-zinc-900 border-zinc-800 rounded-2xl">
            <DialogHeader><DialogTitle>Подписки</DialogTitle></DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto">
              {followingList?.map(item => <UserListItem key={item.id} userId={item.id} onClose={() => setIsFollowingOpen(false)} />)}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isFollowersOpen} onOpenChange={setIsFollowersOpen}>
          <DialogContent className="sm:max-w-[425px] bg-zinc-900 border-zinc-800 rounded-2xl">
            <DialogHeader><DialogTitle>Подписчики</DialogTitle></DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto">
              {followersList?.map(item => <UserListItem key={item.id} userId={item.id} onClose={() => setIsFollowersOpen(false)} />)}
            </div>
          </DialogContent>
        </Dialog>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

"use client"

import { useParams } from 'next/navigation';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/feed/PostCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { MapPin, Link as LinkIcon, Calendar, ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;

  const user = {
    name: 'Алексей Рив',
    username: `@${username}`,
    bio: 'Продуктовый дизайнер и фанат минимализма. Строю Пульс — новый взгляд на микроблоги. ⚡️',
    location: 'Москва',
    website: 'pulse.app/alex',
    joinedDate: 'Март 2024',
    followers: 1205,
    following: 432,
    avatar: PlaceHolderImages[0]?.imageUrl,
    cover: PlaceHolderImages[2]?.imageUrl,
  };

  const userPosts = [
    {
      id: 1,
      user: { name: user.name, username: user.username, avatar: user.avatar },
      content: 'Добро пожаловать в мой Пульс! Буду делиться здесь процессом разработки и мыслями о дизайне.',
      timestamp: '1д',
      stats: { likes: 45, replies: 3, reposts: 10 }
    }
  ];

  return (
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      <div className="hidden md:block w-20 lg:w-64">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-l border-r border-border/50 w-full pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/60 backdrop-blur-xl z-40 border-b border-border/50 px-4 h-14 flex items-center gap-6">
          <Link href="/" className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-black leading-tight">{user.name}</h1>
            <p className="text-xs text-muted-foreground">142 поста</p>
          </div>
        </header>

        <div className="relative">
          <div className="h-48 w-full bg-muted relative overflow-hidden">
            <img src={user.cover} alt="Cover" className="w-full h-full object-cover" />
          </div>
          <div className="px-4">
            <div className="flex justify-between items-end -mt-16 mb-4">
              <Avatar className="w-32 h-32 border-4 border-background rounded-full shadow-xl">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>У</AvatarFallback>
              </Avatar>
              <Button className="rounded-full px-6 font-black bg-white text-black hover:bg-white/90">
                Редактировать
              </Button>
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl font-black">{user.name}</h2>
              <p className="text-muted-foreground">{user.username}</p>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed">{user.bio}</p>

            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin size={16} />
                <span>{user.location}</span>
              </div>
              <div className="flex items-center gap-1">
                <LinkIcon size={16} />
                <a href="#" className="text-primary hover:underline">{user.website}</a>
              </div>
              <div className="flex items-center gap-1">
                <Calendar size={16} />
                <span>Регистрация: {user.joinedDate}</span>
              </div>
            </div>

            <div className="flex gap-4 mt-4 pb-6">
              <div className="hover:underline cursor-pointer">
                <span className="font-bold text-foreground">{user.following}</span>
                <span className="text-muted-foreground ml-1">подписок</span>
              </div>
              <div className="hover:underline cursor-pointer">
                <span className="font-bold text-foreground">{user.followers}</span>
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
              {userPosts.map((post) => (
                <PostCard key={post.id} {...post} />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <div className="hidden lg:block w-80">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

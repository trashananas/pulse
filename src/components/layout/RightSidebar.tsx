
"use client"

import { Input } from '@/components/ui/input';
import { Search, TrendingUp, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';

export const RightSidebar = () => {
  const trending = [
    { tag: '#Нейросети', posts: '2.5К' },
    { tag: '#ДизайнСистемы', posts: '1.2К' },
    { tag: '#Разработка', posts: '890' },
    { tag: '#ПульсОбновление', posts: '450' },
  ];

  const suggestedUsers = [
    { name: 'Анна Иванова', username: '@anna_art', avatar: PlaceHolderImages[1]?.imageUrl },
    { name: 'Максим Петров', username: '@max_dev', avatar: PlaceHolderImages[0]?.imageUrl },
  ];

  return (
    <aside className="hidden lg:flex flex-col gap-6 py-4 px-6 h-full sticky top-0 overflow-y-auto border-l border-border/50">
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 transition-colors group-focus-within:text-primary" />
        <Input 
          placeholder="Поиск в Пульсе" 
          className="pl-12 h-11 bg-muted/30 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary/50"
        />
      </div>

      <Card className="bg-card/50 border-border/50 shadow-none rounded-3xl overflow-hidden">
        <CardHeader className="pb-3 px-5 pt-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-primary" />
            <CardTitle className="text-xl font-black">Тренды для вас</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {trending.map((t) => (
            <div key={t.tag} className="px-5 py-3 hover:bg-accent/20 cursor-pointer transition-colors border-b border-border/20 last:border-0">
              <p className="text-[13px] text-muted-foreground">Актуально сейчас</p>
              <p className="font-bold text-primary">{t.tag}</p>
              <p className="text-xs text-muted-foreground">{t.posts} постов</p>
            </div>
          ))}
          <Button variant="ghost" className="w-full justify-start rounded-none h-12 text-primary hover:bg-primary/5 font-bold">Показать больше</Button>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-border/50 shadow-none rounded-3xl overflow-hidden">
        <CardHeader className="pb-3 px-5 pt-5">
          <div className="flex items-center gap-2">
            <UserPlus size={20} className="text-primary" />
            <CardTitle className="text-xl font-black">Кого читать</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {suggestedUsers.map((user) => (
            <div key={user.username} className="px-5 py-4 flex items-center justify-between hover:bg-accent/20 cursor-pointer transition-colors border-b border-border/20 last:border-0">
              <div className="flex gap-3">
                <Avatar className="w-10 h-10 border border-border/50">
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-bold text-sm leading-tight hover:underline truncate">{user.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{user.username}</p>
                </div>
              </div>
              <Button size="sm" className="rounded-full h-8 px-4 font-bold bg-white text-black hover:bg-white/90">Читать</Button>
            </div>
          ))}
          <Button variant="ghost" className="w-full justify-start rounded-none h-12 text-primary hover:bg-primary/5 font-bold">Все рекомендации</Button>
        </CardContent>
      </Card>

      <footer className="px-5 py-2 text-[12px] text-muted-foreground flex flex-wrap gap-x-4 gap-y-2">
        <Link href="#" className="hover:underline">Условия</Link>
        <Link href="#" className="hover:underline">Приватность</Link>
        <Link href="#" className="hover:underline">Куки</Link>
        <Link href="#" className="hover:underline">О нас</Link>
        <span>© 2024 Пульс</span>
      </footer>
    </aside>
  );
};

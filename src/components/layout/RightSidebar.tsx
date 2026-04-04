
"use client"

import { Input } from '@/components/ui/input';
import { IconSearch } from '../icons/CustomIcons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const RightSidebar = () => {
  const trending = [
    { tag: '#Minimalism', posts: '12.5K' },
    { tag: '#DesignSystem', posts: '8.2K' },
    { tag: '#Monochrome', posts: '4.1K' },
    { tag: '#PulseApp', posts: '2.9K' },
  ];

  const suggestedUsers = [
    { name: 'John Doe', username: '@johndoe', avatar: PlaceHolderImages[0]?.imageUrl },
    { name: 'Jane Smith', username: '@janesmith', avatar: PlaceHolderImages[1]?.imageUrl },
  ];

  return (
    <aside className="hidden lg:flex flex-col gap-6 py-4 px-6 h-full sticky top-0 overflow-y-auto">
      <div className="relative group">
        <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input 
          placeholder="Search Pulse" 
          className="pl-12 h-11 bg-accent/50 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary"
        />
      </div>

      <Card className="bg-accent/30 border-none shadow-none rounded-2xl overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-black">Trends for you</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {trending.map((t) => (
            <div key={t.tag} className="px-4 py-3 hover:bg-accent/50 cursor-pointer transition-colors">
              <p className="text-sm text-muted-foreground">Trending in Tech</p>
              <p className="font-bold">{t.tag}</p>
              <p className="text-xs text-muted-foreground">{t.posts} posts</p>
            </div>
          ))}
          <Button variant="ghost" className="w-full justify-start rounded-none h-12 text-muted-foreground hover:bg-accent/50">Show more</Button>
        </CardContent>
      </Card>

      <Card className="bg-accent/30 border-none shadow-none rounded-2xl overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-black">Who to follow</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {suggestedUsers.map((user) => (
            <div key={user.username} className="px-4 py-3 flex items-center justify-between hover:bg-accent/50 cursor-pointer transition-colors">
              <div className="flex gap-3">
                <Avatar className="w-10 h-10 border border-border">
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-sm leading-tight hover:underline">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.username}</p>
                </div>
              </div>
              <Button size="sm" className="rounded-full h-8 px-4 font-bold">Follow</Button>
            </div>
          ))}
          <Button variant="ghost" className="w-full justify-start rounded-none h-12 text-muted-foreground hover:bg-accent/50">Show more</Button>
        </CardContent>
      </Card>

      <footer className="px-4 py-2 text-xs text-muted-foreground space-x-2">
        <Link href="#" className="hover:underline">Terms</Link>
        <Link href="#" className="hover:underline">Privacy</Link>
        <Link href="#" className="hover:underline">Cookies</Link>
        <span>© 2024 Pulse Inc.</span>
      </footer>
    </aside>
  );
};

import Link from 'next/link';

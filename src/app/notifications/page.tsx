
"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IconHeart, IconUser, IconPlus } from '@/components/icons/CustomIcons';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Notifications() {
  const notifications = [
    {
      id: 1,
      type: 'like',
      user: { name: 'Jane Smith', avatar: PlaceHolderImages[1]?.imageUrl },
      text: 'liked your post',
      timestamp: '2m'
    },
    {
      id: 2,
      type: 'follow',
      user: { name: 'Alex Riv', avatar: PlaceHolderImages[0]?.imageUrl },
      text: 'followed you',
      timestamp: '15m'
    },
    {
      id: 3,
      type: 'reply',
      user: { name: 'Jane Smith', avatar: PlaceHolderImages[1]?.imageUrl },
      text: 'replied to your post: "Great shot!"',
      timestamp: '1h'
    }
  ];

  return (
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      <div className="hidden md:block w-20 lg:w-64 border-r">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-r w-full pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center">
          <h1 className="text-xl font-black">Notifications</h1>
        </header>

        <div className="flex flex-col divide-y">
          {notifications.map((notif) => (
            <div key={notif.id} className="p-4 flex gap-4 hover:bg-accent/10 transition-colors cursor-pointer items-start">
              <div className="pt-1">
                {notif.type === 'like' && <IconHeart className="text-primary fill-current" size={24} />}
                {notif.type === 'follow' && <IconUser className="text-primary" size={24} />}
                {notif.type === 'reply' && <IconPlus className="text-primary" size={24} />}
              </div>
              <div className="flex-1 space-y-1">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={notif.user.avatar} />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <p className="text-sm">
                  <span className="font-bold">{notif.user.name}</span> {notif.text}
                </p>
                <p className="text-xs text-muted-foreground">{notif.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      <div className="hidden lg:block w-80">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

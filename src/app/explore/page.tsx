
"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Input } from '@/components/ui/input';
import { IconSearch } from '@/components/icons/CustomIcons';
import { PostCard } from '@/components/feed/PostCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Explore() {
  const searchResults = [
    {
      id: 101,
      user: {
        name: 'Art Daily',
        username: '@art_daily',
        avatar: PlaceHolderImages[1]?.imageUrl,
      },
      content: 'Exploring shadows and lights in street photography. Everything looks better in B&W.',
      timestamp: '1d',
      image: PlaceHolderImages[2]?.imageUrl,
      stats: { likes: 1200, replies: 56, reposts: 300 }
    }
  ];

  return (
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      <div className="hidden md:block w-20 lg:w-64 border-r">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-r w-full pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 p-4 space-y-4">
          <div className="relative group">
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search Pulse" 
              className="pl-12 h-11 bg-accent/50 border-none rounded-full focus-visible:ring-1 focus-visible:ring-primary"
            />
          </div>
        </header>

        <div className="border-b px-4 py-8 bg-accent/10">
          <h2 className="text-2xl font-black mb-4">Trending Now</h2>
          <div className="space-y-4">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Photography</span>
              <span className="text-lg font-bold">Black and White</span>
              <span className="text-sm text-muted-foreground">42.5K Posts</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Lifestyle</span>
              <span className="text-lg font-bold">Quiet Luxury</span>
              <span className="text-sm text-muted-foreground">12.2K Posts</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col divide-y">
          {searchResults.map((post) => (
            <PostCard key={post.id} {...post} />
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

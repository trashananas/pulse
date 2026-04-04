
"use client"

import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { CreatePost } from '@/components/feed/CreatePost';
import { PostCard } from '@/components/feed/PostCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  const mockPosts = [
    {
      id: 1,
      user: {
        name: 'Alex Riv',
        username: '@alexriv',
        avatar: PlaceHolderImages[0]?.imageUrl,
      },
      content: 'Minimalism is not subtraction for the sake of subtraction. Minimalism is subtraction for the sake of focus.',
      timestamp: '2h',
      image: PlaceHolderImages[2]?.imageUrl,
      stats: { likes: 124, replies: 12, reposts: 45 }
    },
    {
      id: 2,
      user: {
        name: 'Design Pulse',
        username: '@dpulse',
        avatar: PlaceHolderImages[1]?.imageUrl,
      },
      content: 'Designing a monochrome app today. The constraints actually fuel creativity! #Design #UX',
      timestamp: '5h',
      stats: { likes: 342, replies: 48, reposts: 156 }
    },
    {
      id: 3,
      user: {
        name: 'Tech Insider',
        username: '@tinsider',
        avatar: PlaceHolderImages[0]?.imageUrl,
      },
      content: 'New Pulse update dropping soon. Stay tuned for better real-time sync.',
      timestamp: '8h',
      image: PlaceHolderImages[3]?.imageUrl,
      stats: { likes: 56, replies: 5, reposts: 12 }
    }
  ];

  return (
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      {/* Left Navigation */}
      <div className="hidden md:block w-20 lg:w-64 border-r">
        <Navigation />
      </div>

      {/* Main Feed */}
      <main className="flex-1 max-w-[600px] border-r w-full pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b">
          <div className="px-4 h-14 flex items-center">
            <h1 className="text-xl font-black">Home</h1>
          </div>
          <Tabs defaultValue="foryou" className="w-full">
            <TabsList className="w-full rounded-none bg-transparent h-12 p-0 border-b">
              <TabsTrigger value="foryou" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold">For you</TabsTrigger>
              <TabsTrigger value="following" className="flex-1 rounded-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 border-primary h-full font-bold">Following</TabsTrigger>
            </TabsList>
            <TabsContent value="foryou" className="mt-0">
              <CreatePost />
              <div className="flex flex-col">
                {mockPosts.map((post) => (
                  <PostCard key={post.id} {...post} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="following" className="mt-0">
              <div className="p-8 text-center text-muted-foreground">
                Follow some users to see their posts here!
              </div>
            </TabsContent>
          </Tabs>
        </header>
      </main>

      {/* Right Sidebar */}
      <div className="hidden lg:block w-80">
        <RightSidebar />
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
}

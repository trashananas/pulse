
"use client"

import { useState } from 'react';
import { useFirestore, setDocumentNonBlocking, addDocumentNonBlocking } from '@/firebase';
import { doc, collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Navigation } from '@/components/layout/Navigation';
import { useToast } from '@/hooks/use-toast';

export default function DevSeedPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  const seedData = async () => {
    setIsSeeding(true);
    
    const users = [
      {
        id: 'tech_alex',
        username: '@tech_alex',
        displayName: 'Alex Tech',
        bio: 'AI & Web Developer. Люблю Next.js и Firebase.',
        city: 'San Francisco',
        website: 'https://alex.dev',
        avatarUrl: 'https://picsum.photos/seed/tech1/150/150',
        followerCount: 120,
        followingCount: 45,
        postCount: 3
      },
      {
        id: 'maria_nature',
        username: '@maria_nature',
        displayName: 'Maria Green',
        bio: 'Фотограф дикой природы 🌿 Путешествую по миру.',
        city: 'Vancouver',
        avatarUrl: 'https://picsum.photos/seed/nature1/150/150',
        followerCount: 850,
        followingCount: 210,
        postCount: 3
      },
      {
        id: 'dima_code',
        username: '@dima_code',
        displayName: 'Дмитрий Кодин',
        bio: 'Fullstack в стартапе. Пишу про Rust и TypeScript.',
        city: 'Berlin',
        avatarUrl: 'https://picsum.photos/seed/code1/150/150',
        followerCount: 45,
        followingCount: 300,
        postCount: 2
      },
      {
        id: 'elena_ui',
        username: '@elena_ui',
        displayName: 'Elena Design',
        bio: 'UI/UX Designer. Создаю интерфейсы, которые дышат.',
        city: 'Milan',
        avatarUrl: 'https://picsum.photos/seed/design1/150/150',
        followerCount: 2300,
        followingCount: 150,
        postCount: 2
      },
      {
        id: 'pulse_team',
        username: '@pulse_team',
        displayName: 'Pulse Team',
        bio: 'Официальный аккаунт Пульса. Будь в ритме!',
        city: 'Cloud',
        avatarUrl: 'https://picsum.photos/seed/user5/150/150',
        followerCount: 10000,
        followingCount: 0,
        postCount: 1
      }
    ];

    const posts = [
      { authorId: 'tech_alex', text: 'Genkit — это просто пушка для работы с LLM в Firebase! 🚀 #ai #firebase', imageUrl: 'https://picsum.photos/seed/ai1/800/600' },
      { authorId: 'tech_alex', text: 'Кто-нибудь уже пробовал Next.js 15 в продакшене? Поделитесь опытом.', imageUrl: null },
      { authorId: 'tech_alex', text: 'Завтра стрим по ShadCN UI. Будем верстать клон Твиттера за час.', imageUrl: null },
      
      { authorId: 'maria_nature', text: 'Сегодняшний закат в горах просто нереальный... 🏔️', imageUrl: 'https://picsum.photos/seed/nature1/800/600' },
      { authorId: 'maria_nature', text: 'Нашла новый маршрут для хайкинга. Кто со мной в субботу?', imageUrl: null },
      { authorId: 'maria_nature', text: 'Тишина леса лечит лучше любого психолога.', imageUrl: 'https://picsum.photos/seed/forest1/800/600' },
      
      { authorId: 'dima_code', text: 'Переписал критический сервис на Rust. Памяти ест в 10 раз меньше. Шок.', imageUrl: null },
      { authorId: 'dima_code', text: 'Почему JS-программисты так любят консоль-логи? Потому что это база.', imageUrl: null },
      
      { authorId: 'elena_ui', text: 'Минимализм — это не отсутствие чего-то. Это присутствие только необходимого.', imageUrl: 'https://picsum.photos/seed/design1/800/600' },
      { authorId: 'elena_ui', text: 'Вышел новый Figma-плагин для авто-генерации дизайн-систем. Мастхэв.', imageUrl: null },
      
      { authorId: 'pulse_team', text: 'Добро пожаловать в Пульс! Мы рады видеть каждого из вас в нашей новой социальной сети. 💙', imageUrl: 'https://picsum.photos/seed/pulse1/800/600' }
    ];

    const tags = [
      { id: 'ai', name: 'ai', usageCount: 50 },
      { id: 'design', name: 'design', usageCount: 30 },
      { id: 'nature', name: 'nature', usageCount: 25 },
      { id: 'coding', name: 'coding', usageCount: 100 },
      { id: 'pulse', name: 'pulse', usageCount: 1000 }
    ];

    try {
      for (const u of users) {
        const userRef = doc(db, 'users', u.id);
        setDocumentNonBlocking(userRef, { ...u, createdAt: new Date().toISOString() }, { merge: true });
      }

      for (const p of posts) {
        const user = users.find(u => u.id === p.authorId);
        if (user) {
          addDocumentNonBlocking(collection(db, 'posts'), {
            ...p,
            authorName: user.displayName,
            authorHandle: user.username,
            authorAvatar: user.avatarUrl,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            likeCount: Math.floor(Math.random() * 50),
            repostCount: Math.floor(Math.random() * 10),
            replyCount: Math.floor(Math.random() * 5)
          });
        }
      }

      for (const t of tags) {
        const tagRef = doc(db, 'tags', t.id);
        setDocumentNonBlocking(tagRef, { ...t, createdAt: new Date().toISOString() }, { merge: true });
      }

      toast({
        title: "Данные засеяны!",
        description: "Пользователи теперь имеют красивые ID, совпадающие с их хэндлами.",
      });
    } catch (e) {
      console.error(e);
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Не удалось добавить тестовые данные.",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground max-w-7xl mx-auto w-full">
      <div className="hidden md:block w-20 lg:w-64">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-l border-r border-border/50 w-full h-full overflow-y-auto scrollbar-hide p-8 flex flex-col items-center justify-center gap-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-black italic tracking-tighter text-primary">DEV SEEDING</h1>
          <p className="text-muted-foreground max-w-md">
            Нажмите кнопку ниже, чтобы наполнить базу данных. ID пользователей теперь будут совпадать с их хэндлами (например, /profile/dima_code).
          </p>
        </div>

        <Button 
          size="lg" 
          onClick={seedData} 
          disabled={isSeeding}
          className="bg-primary hover:bg-primary/90 text-white font-black px-12 py-8 text-xl rounded-2xl transition-all active:scale-95"
        >
          {isSeeding ? "ЗАСЕИВАЮ..." : "ЗАСЕЯТЬ БАЗУ"}
        </Button>
      </main>
    </div>
  );
}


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
        id: 'dev_user_1',
        username: '@tech_alex',
        displayName: 'Alex Tech',
        bio: 'AI & Web Developer. Люблю Next.js и Firebase.',
        city: 'San Francisco',
        website: 'https://alex.dev',
        avatarUrl: 'https://picsum.photos/seed/user1/150/150',
        followerCount: 120,
        followingCount: 45,
        postCount: 3
      },
      {
        id: 'dev_user_2',
        username: '@maria_nature',
        displayName: 'Maria Green',
        bio: 'Фотограф дикой природы 🌿 Путешествую по миру.',
        city: 'Vancouver',
        avatarUrl: 'https://picsum.photos/seed/user2/150/150',
        followerCount: 850,
        followingCount: 210,
        postCount: 3
      },
      {
        id: 'dev_user_3',
        username: '@dima_code',
        displayName: 'Дмитрий Кодин',
        bio: 'Fullstack в стартапе. Пишу про Rust и TypeScript.',
        city: 'Berlin',
        avatarUrl: 'https://picsum.photos/seed/user3/150/150',
        followerCount: 45,
        followingCount: 300,
        postCount: 2
      },
      {
        id: 'dev_user_4',
        username: '@elena_ui',
        displayName: 'Elena Design',
        bio: 'UI/UX Designer. Создаю интерфейсы, которые дышат.',
        city: 'Milan',
        avatarUrl: 'https://picsum.photos/seed/user4/150/150',
        followerCount: 2300,
        followingCount: 150,
        postCount: 2
      },
      {
        id: 'dev_user_5',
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
      { authorId: 'dev_user_1', text: 'Genkit — это просто пушка для работы с LLM в Firebase! 🚀 #ai #firebase', imageUrl: 'https://picsum.photos/seed/ai1/800/600' },
      { authorId: 'dev_user_1', text: 'Кто-нибудь уже пробовал Next.js 15 в продакшене? Поделитесь опытом.', imageUrl: null },
      { authorId: 'dev_user_1', text: 'Завтра стрим по ShadCN UI. Будем верстать клон Твиттера за час.', imageUrl: null },
      
      { authorId: 'dev_user_2', text: 'Сегодняшний закат в горах просто нереальный... 🏔️', imageUrl: 'https://picsum.photos/seed/nature1/800/600' },
      { authorId: 'dev_user_2', text: 'Нашла новый маршрут для хайкинга. Кто со мной в субботу?', imageUrl: null },
      { authorId: 'dev_user_2', text: 'Тишина леса лечит лучше любого психолога.', imageUrl: 'https://picsum.photos/seed/forest1/800/600' },
      
      { authorId: 'dev_user_3', text: 'Переписал критический сервис на Rust. Памяти ест в 10 раз меньше. Шок.', imageUrl: null },
      { authorId: 'dev_user_3', text: 'Почему JS-программисты так любят консоль-логи? Потому что это база.', imageUrl: null },
      
      { authorId: 'dev_user_4', text: 'Минимализм — это не отсутствие чего-то. Это присутствие только необходимого.', imageUrl: 'https://picsum.photos/seed/design1/800/600' },
      { authorId: 'dev_user_4', text: 'Вышел новый Figma-плагин для авто-генерации дизайн-систем. Мастхэв.', imageUrl: null },
      
      { authorId: 'dev_user_5', text: 'Добро пожаловать в Пульс! Мы рады видеть каждого из вас в нашей новой социальной сети. 💙', imageUrl: 'https://picsum.photos/seed/pulse1/800/600' }
    ];

    const tags = [
      { id: 'ai', name: 'ai', usageCount: 50 },
      { id: 'design', name: 'design', usageCount: 30 },
      { id: 'nature', name: 'nature', usageCount: 25 },
      { id: 'coding', name: 'coding', usageCount: 100 },
      { id: 'pulse', name: 'pulse', usageCount: 1000 }
    ];

    try {
      // 1. Создаем пользователей
      for (const u of users) {
        const userRef = doc(db, 'users', u.id);
        setDocumentNonBlocking(userRef, { ...u, createdAt: new Date().toISOString() }, { merge: true });
      }

      // 2. Создаем посты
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

      // 3. Создаем теги
      for (const t of tags) {
        const tagRef = doc(db, 'tags', t.id);
        setDocumentNonBlocking(tagRef, { ...t, createdAt: new Date().toISOString() }, { merge: true });
      }

      toast({
        title: "Данные засеяны!",
        description: "5 пользователей и посты успешно добавлены в базу.",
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
    <div className="flex justify-center min-h-screen bg-background text-foreground max-w-7xl mx-auto">
      <div className="hidden md:block w-20 lg:w-64 border-r">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-r w-full p-8 flex flex-col items-center justify-center gap-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-black italic tracking-tighter text-primary">DEV SEEDING</h1>
          <p className="text-muted-foreground max-w-md">
            Нажмите кнопку ниже, чтобы наполнить базу данных тестовыми пользователями, постами и тегами. Это поможет увидеть, как выглядит приложение с контентом.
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

        <div className="text-xs text-muted-foreground bg-accent/20 p-4 rounded-lg">
          Внимание: это создаст реальные документы в вашем Firestore. После завершения разработки эту страницу нужно удалить.
        </div>
      </main>
    </div>
  );
}

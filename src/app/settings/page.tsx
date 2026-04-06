
"use client"

import { useState, useEffect, useRef } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ChevronRight, User, Bell, Lock, Shield, Camera, Image as ImageIcon, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const userRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profileData } = useDoc(userRef);

  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    bio: '',
    city: '',
    website: '',
    avatarUrl: '',
    coverImageUrl: '',
  });

  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);

  useEffect(() => {
    if (profileData) {
      setFormData({
        displayName: profileData.displayName || '',
        username: profileData.username || '',
        bio: profileData.bio || '',
        city: profileData.city || '',
        website: profileData.website || '',
        avatarUrl: profileData.avatarUrl || '',
        coverImageUrl: profileData.coverImageUrl || '',
      });
    }
  }, [profileData]);

  // Проверка уникальности тега
  useEffect(() => {
    const checkUsername = async () => {
      const trimmedUsername = formData.username.trim();
      
      // Не проверяем, если тег пустой или совпадает с текущим
      if (!trimmedUsername || trimmedUsername === profileData?.username) {
        setIsUsernameAvailable(null);
        return;
      }

      // Тег должен начинаться с @ и быть длиннее 3 символов
      if (!trimmedUsername.startsWith('@') || trimmedUsername.length < 3) {
        setIsUsernameAvailable(false);
        return;
      }

      setIsCheckingUsername(true);
      try {
        const q = query(collection(db, 'users'), where('username', '==', trimmedUsername));
        const querySnapshot = await getDocs(q);
        setIsUsernameAvailable(querySnapshot.empty);
      } catch (error) {
        console.error("Error checking username:", error);
        setIsUsernameAvailable(null);
      } finally {
        setIsCheckingUsername(false);
      }
    };

    const timer = setTimeout(checkUsername, 500);
    return () => clearTimeout(timer);
  }, [formData.username, db, profileData?.username]);

  const handleUsernameChange = (val: string) => {
    let formatted = val;
    if (val && !val.startsWith('@')) formatted = '@' + val;
    // Оставляем только допустимые символы
    formatted = formatted.replace(/[^@a-zA-Z0-9_]/g, '');
    setFormData({ ...formData, username: formatted.toLowerCase() });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (type === 'avatar') {
          setFormData(prev => ({ ...prev, avatarUrl: base64String }));
        } else {
          setFormData(prev => ({ ...prev, coverImageUrl: base64String }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!userRef || !user) return;
    
    // Если юзернейм был изменен и он не доступен, не сохраняем
    if (formData.username !== profileData?.username && isUsernameAvailable === false) {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Этот тег уже занят или некорректен.",
      });
      return;
    }
    
    setDocumentNonBlocking(userRef, {
      ...formData,
      id: user.uid,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    toast({
      title: "Настройки сохранены",
      description: "Ваш профиль успешно обновлен.",
    });
  };

  const menuItems = [
    { icon: User, label: 'Ваша учетная запись', desc: 'Информация об аккаунте', href: `/profile/${user?.uid}` },
    { icon: Lock, label: 'Безопасность', desc: 'Пароль и доступ', href: '/settings/security' },
    { icon: Bell, label: 'Уведомления', desc: 'Настройка оповещений', href: '/notifications' },
    { icon: Shield, label: 'Конфиденциальность', desc: 'Кто видит ваши данные', href: '/settings/privacy' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground w-full max-w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-full border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-accent/20 rounded-full transition-colors md:hidden">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-black">Настройки</h1>
        </header>

        <div className="p-0">
          <div className="relative mb-16">
            <div className="h-48 w-full bg-muted relative group overflow-hidden">
              {formData.coverImageUrl ? (
                <img src={formData.coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <ImageIcon size={32} />
                </div>
              )}
              <button 
                onClick={() => coverInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
              >
                <Camera className="text-white" size={24} />
              </button>
              <input 
                type="file" 
                ref={coverInputRef} 
                onChange={(e) => handleImageChange(e, 'cover')} 
                className="hidden" 
                accept="image/*" 
              />
            </div>

            <div className="absolute left-4 -bottom-12 group">
              <div className="relative">
                <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                  <AvatarImage src={formData.avatarUrl} />
                  <AvatarFallback className="text-2xl font-bold">{formData.displayName?.[0] || 'У'}</AvatarFallback>
                </Avatar>
                <button 
                  onClick={() => avatarInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <Camera className="text-white" size={24} />
                </button>
                <input 
                  type="file" 
                  ref={avatarInputRef} 
                  onChange={(e) => handleImageChange(e, 'avatar')} 
                  className="hidden" 
                  accept="image/*" 
                />
              </div>
            </div>
          </div>

          <div className="border-b border-border/30 mt-4">
            {menuItems.map((item, i) => (
              <Link key={i} href={item.href}>
                <div className="flex items-center justify-between p-5 hover:bg-accent/20 cursor-pointer transition-colors border-b border-border/10 last:border-0">
                  <div className="flex items-center gap-4">
                    <item.icon className="text-primary" size={22} />
                    <div>
                      <p className="font-bold text-[16px]">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-muted-foreground" />
                </div>
              </Link>
            ))}
          </div>

          <div className="p-6 space-y-8 max-w-2xl">
            <h2 className="text-2xl font-black italic tracking-tight text-primary">Редактировать профиль</h2>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Отображаемое имя</Label>
                <Input 
                  value={formData.displayName}
                  onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                  placeholder="Ваше имя"
                  className="bg-accent/20 border-none rounded-xl h-12 text-lg focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Тег пользователя (уникальный)</Label>
                <div className="relative">
                  <Input 
                    value={formData.username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="@username"
                    className={`bg-accent/20 border-none rounded-xl h-12 text-lg focus-visible:ring-primary pr-12 ${
                      isUsernameAvailable === false && formData.username !== profileData?.username ? 'text-red-500' : ''
                    }`}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    {isCheckingUsername ? (
                      <Loader2 className="animate-spin text-muted-foreground" size={20} />
                    ) : isUsernameAvailable === true ? (
                      <CheckCircle2 className="text-green-500" size={20} />
                    ) : isUsernameAvailable === false && formData.username !== profileData?.username ? (
                      <AlertCircle className="text-red-500" size={20} />
                    ) : null}
                  </div>
                </div>
                {isUsernameAvailable === false && formData.username !== profileData?.username && (
                  <p className="text-xs text-red-500 ml-1">Этот тег уже занят или слишком короткий.</p>
                )}
                {isUsernameAvailable === true && (
                  <p className="text-xs text-green-500 ml-1">Тег доступен!</p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">О себе</Label>
                <Textarea 
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="Расскажите о себе"
                  className="bg-accent/20 border-none rounded-xl min-h-[120px] text-lg focus-visible:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Город</Label>
                  <Input 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    placeholder="Ваш город"
                    className="bg-accent/20 border-none rounded-xl h-12 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Веб-сайт</Label>
                  <Input 
                    value={formData.website}
                    onChange={(e) => setFormData({...formData, website: e.target.value})}
                    placeholder="https://"
                    className="bg-accent/20 border-none rounded-xl h-12 focus-visible:ring-primary"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSave}
                disabled={isUsernameAvailable === false && formData.username !== profileData?.username}
                className="w-full bg-primary hover:bg-primary/90 text-white font-black h-14 rounded-full text-xl mt-6 transition-all active:scale-95 shadow-lg shadow-primary/20"
              >
                Сохранить изменения
              </Button>
            </div>
          </div>
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}

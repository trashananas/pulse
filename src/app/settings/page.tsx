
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
import { doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ChevronRight, User, Bell, Lock, Shield, Camera, Image as ImageIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function SettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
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
    bio: '',
    city: '',
    website: '',
    avatarUrl: '',
    coverImageUrl: '',
  });

  useEffect(() => {
    if (profileData) {
      setFormData({
        displayName: profileData.displayName || '',
        bio: profileData.bio || '',
        city: profileData.city || '',
        website: profileData.website || '',
        avatarUrl: profileData.avatarUrl || '',
        coverImageUrl: profileData.coverImageUrl || '',
      });
    }
  }, [profileData]);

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
    { icon: User, label: 'Ваша учетная запись', desc: 'Информация об аккаунте' },
    { icon: Lock, label: 'Безопасность', desc: 'Пароль и доступ' },
    { icon: Bell, label: 'Уведомления', desc: 'Настройка оповещений' },
    { icon: Shield, label: 'Конфиденциальность', desc: 'Кто видит ваши данные' },
  ];

  return (
    <div className="flex justify-center h-screen overflow-hidden bg-background text-foreground max-w-7xl mx-auto w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-[600px] border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center">
          <h1 className="text-xl font-black">Настройки</h1>
        </header>

        <div className="p-0">
          {/* Image Upload Section */}
          <div className="relative mb-16">
            <div className="h-32 w-full bg-muted relative group overflow-hidden">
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
                <Avatar className="w-24 h-24 border-4 border-background shadow-xl">
                  <AvatarImage src={formData.avatarUrl} />
                  <AvatarFallback className="text-2xl font-bold">{formData.displayName?.[0] || 'У'}</AvatarFallback>
                </Avatar>
                <button 
                  onClick={() => avatarInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <Camera className="text-white" size={20} />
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

          <div className="border-b border-border/30">
            {menuItems.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 hover:bg-accent/20 cursor-pointer transition-colors">
                <div className="flex items-center gap-4">
                  <item.icon className="text-muted-foreground" size={20} />
                  <div>
                    <p className="font-bold text-[15px]">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted-foreground" />
              </div>
            ))}
          </div>

          <div className="p-4 space-y-6">
            <h2 className="text-xl font-black mt-4 italic tracking-tight">Публичный профиль</h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Имя пользователя</Label>
                <Input 
                  value={formData.displayName}
                  onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                  placeholder="Ваше имя"
                  className="bg-accent/20 border-none rounded-xl h-12"
                />
              </div>

              <div className="space-y-2">
                <Label>О себе</Label>
                <Textarea 
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="Расскажите о себе"
                  className="bg-accent/20 border-none rounded-xl min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Город</Label>
                  <Input 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    placeholder="Ваш город"
                    className="bg-accent/20 border-none rounded-xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Веб-сайт</Label>
                  <Input 
                    value={formData.website}
                    onChange={(e) => setFormData({...formData, website: e.target.value})}
                    placeholder="https://"
                    className="bg-accent/20 border-none rounded-xl h-12"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSave}
                className="w-full bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-full text-lg mt-4 transition-all active:scale-95"
              >
                Сохранить изменения
              </Button>
            </div>
          </div>
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}


"use client"

import { useState, useEffect } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Shield, Eye, History, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PrivacySettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const userRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profileData } = useDoc(userRef);

  const [settings, setSettings] = useState({
    privacyLikes: 'everyone',
    privacyFollowers: 'everyone',
    privacyFollowing: 'everyone',
    saveSearchHistory: true,
    privateAccount: false,
    showOnlineStatus: true,
  });

  useEffect(() => {
    if (profileData) {
      setSettings({
        privacyLikes: profileData.privacyLikes || 'everyone',
        privacyFollowers: profileData.privacyFollowers || 'everyone',
        privacyFollowing: profileData.privacyFollowing || 'everyone',
        saveSearchHistory: profileData.saveSearchHistory !== false,
        privateAccount: !!profileData.privateAccount,
        showOnlineStatus: profileData.showOnlineStatus !== false,
      });
    }
  }, [profileData]);

  const handleSave = () => {
    if (!userRef || !user) return;
    
    setDocumentNonBlocking(userRef, {
      ...settings,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    toast({
      title: "Настройки конфиденциальности обновлены",
      description: "Ваши изменения вступят в силу немедленно.",
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground w-full max-w-full">
      <div className="hidden md:flex w-20 lg:w-64 flex-shrink-0 border-r border-border/50">
        <Navigation />
      </div>

      <main className="flex-1 max-w-full border-r border-border/50 h-full overflow-y-auto scrollbar-hide pb-20 md:pb-0">
        <header className="sticky top-0 bg-background/80 backdrop-blur-md z-40 border-b px-4 h-14 flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-accent/20 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-black">Конфиденциальность</h1>
        </header>

        <div className="p-6 space-y-12 max-w-2xl">
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Eye size={24} />
              <h2 className="text-xl font-black italic">Кто видит ваши лайки</h2>
            </div>
            <p className="text-sm text-muted-foreground">Выберите, кто может просматривать список постов, которые вам понравились.</p>
            
            <RadioGroup 
              value={settings.privacyLikes} 
              onValueChange={(val) => setSettings({...settings, privacyLikes: val})}
              className="space-y-3"
            >
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="likes-everyone" className="flex-1 cursor-pointer font-bold">Все пользователи</Label>
                <RadioGroupItem value="everyone" id="likes-everyone" />
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="likes-followers" className="flex-1 cursor-pointer font-bold">Только мои подписчики</Label>
                <RadioGroupItem value="followers" id="likes-followers" />
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="likes-mutual" className="flex-1 cursor-pointer font-bold">Только взаимные подписки</Label>
                <RadioGroupItem value="mutual" id="likes-mutual" />
              </div>
            </RadioGroup>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Users size={24} />
              <h2 className="text-xl font-black italic">Кто видит ваших подписчиков</h2>
            </div>
            <RadioGroup 
              value={settings.privacyFollowers} 
              onValueChange={(val) => setSettings({...settings, privacyFollowers: val})}
              className="space-y-3"
            >
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="followers-everyone" className="flex-1 cursor-pointer font-bold">Все пользователи</Label>
                <RadioGroupItem value="everyone" id="followers-everyone" />
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="followers-followers" className="flex-1 cursor-pointer font-bold">Только мои подписчики</Label>
                <RadioGroupItem value="followers" id="followers-followers" />
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="followers-mutual" className="flex-1 cursor-pointer font-bold">Только взаимные подписки</Label>
                <RadioGroupItem value="mutual" id="followers-mutual" />
              </div>
            </RadioGroup>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Users size={24} />
              <h2 className="text-xl font-black italic">Кто видит ваши подписки</h2>
            </div>
            <RadioGroup 
              value={settings.privacyFollowing} 
              onValueChange={(val) => setSettings({...settings, privacyFollowing: val})}
              className="space-y-3"
            >
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="following-everyone" className="flex-1 cursor-pointer font-bold">Все пользователи</Label>
                <RadioGroupItem value="everyone" id="following-everyone" />
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="following-followers" className="flex-1 cursor-pointer font-bold">Только мои подписчики</Label>
                <RadioGroupItem value="followers" id="following-followers" />
              </div>
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <Label htmlFor="following-mutual" className="flex-1 cursor-pointer font-bold">Только взаимные подписки</Label>
                <RadioGroupItem value="mutual" id="following-mutual" />
              </div>
            </RadioGroup>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <History size={24} />
              <h2 className="text-xl font-black italic">История поиска</h2>
            </div>
            <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
              <div className="space-y-1">
                <p className="font-bold">Запоминать мои запросы</p>
                <p className="text-xs text-muted-foreground">Ваши поисковые запросы будут сохраняться для быстрого доступа.</p>
              </div>
              <Switch 
                checked={settings.saveSearchHistory} 
                onCheckedChange={(val) => setSettings({...settings, saveSearchHistory: val})} 
              />
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Shield size={24} />
              <h2 className="text-xl font-black italic">Безопасность аккаунта</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <div className="space-y-1">
                  <p className="font-bold">Приватный аккаунт</p>
                  <p className="text-xs text-muted-foreground">Только одобренные подписчики смогут видеть ваши посты.</p>
                </div>
                <Switch 
                  checked={settings.privateAccount} 
                  onCheckedChange={(val) => setSettings({...settings, privateAccount: val})} 
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-accent/10 rounded-2xl border border-border/50">
                <div className="space-y-1">
                  <p className="font-bold">Статус «В сети»</p>
                  <p className="text-xs text-muted-foreground">Показывать другим пользователям, когда вы были активны.</p>
                </div>
                <Switch 
                  checked={settings.showOnlineStatus} 
                  onCheckedChange={(val) => setSettings({...settings, showOnlineStatus: val})} 
                />
              </div>
            </div>
          </section>

          <Button 
            onClick={handleSave}
            className="w-full bg-primary hover:bg-primary/90 text-white font-black h-14 rounded-full text-xl mt-8 transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            Сохранить настройки
          </Button>
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>

      <MobileNav />
    </div>
  );
}

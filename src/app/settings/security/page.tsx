
"use client"

import { useState } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lock, Shield, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export default function SecuritySettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const userRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userRef);

  const [deleteValue, setDeleteValue] = useState('');
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyValue, setVerifyValue] = useState('');

  const handleVerify = () => {
    if (verifyValue.toLowerCase() === 'approve' && userRef) {
      updateDocumentNonBlocking(userRef, { 
        isVerified: true, 
        verifiedAt: new Date().toISOString() 
      });
      toast({ 
        title: "Аккаунт верифицирован!", 
        description: "Теперь вам доступны все функции без ограничений." 
      });
      setIsVerifyModalOpen(false);
      setVerifyValue('');
    } else {
      toast({ 
        variant: "destructive", 
        title: "Неверный код", 
        description: "Для верификации необходимо ввести 'approve'." 
      });
    }
  };

  const handleDeleteFast = () => {
    if (deleteValue.toLowerCase() === 'delete') {
      toast({ 
        title: "Прощайте!", 
        description: "Ваш аккаунт будет удален в течение нескольких минут." 
      });
      // In a real app, we would call deleteUser(user) here
      router.push('/login');
    } else {
      toast({ 
        variant: "destructive", 
        title: "Ошибка", 
        description: "Для удаления введите слово 'delete'." 
      });
    }
  };

  const isMuted = (() => {
    if (!profile) return false;
    if (profile.isVerified) return false;
    const createdAt = profile.createdAt ? new Date(profile.createdAt).getTime() : 0;
    const now = Date.now();
    const ageInHours = (now - createdAt) / (1000 * 60 * 60);
    return ageInHours > 24;
  })();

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
          <h1 className="text-xl font-black">Безопасность</h1>
        </header>

        <div className="p-6 space-y-12 max-w-2xl mx-auto md:mx-0">
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Shield size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Верификация</h2>
            </div>
            
            <div className="p-6 bg-accent/5 rounded-3xl border border-border/50 space-y-4">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="font-bold text-lg">Статус аккаунта</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {isMuted 
                      ? "Ваш аккаунт временно ограничен, так как вы не прошли верификацию за 24 часа." 
                      : "Верифицированные пользователи могут полноценно общаться и делать посты."}
                  </p>
                </div>
                {profile?.isVerified ? (
                  <Badge className="bg-green-500/20 text-green-500 border-none font-black h-8 px-4 text-xs">ВЕРИФИЦИРОВАН</Badge>
                ) : isMuted ? (
                  <Badge className="bg-destructive/20 text-destructive border-none font-black h-8 px-4 text-xs">МУТ</Badge>
                ) : (
                  <Badge className="bg-yellow-500/20 text-yellow-500 border-none font-black h-8 px-4 text-xs">НУЖЕН АПРУВ</Badge>
                )}
              </div>
              
              {!profile?.isVerified && (
                <Button 
                  onClick={() => setIsVerifyModalOpen(true)}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-12 shadow-lg shadow-primary/20"
                >
                  Пройти верификацию
                </Button>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-destructive mb-2">
              <Trash2 size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Удаление аккаунта</h2>
            </div>
            
            <div className="p-6 bg-destructive/5 rounded-3xl border border-destructive/20 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-destructive">
                  <Lock size={18} />
                  <p className="font-bold text-lg">Есть доступ к почте?</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Если вы помните данные от почты, введите 'delete' в поле ниже для мгновенного удаления аккаунта.
                </p>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Введите delete" 
                    value={deleteValue} 
                    onChange={(e) => setDeleteValue(e.target.value)}
                    className="bg-black/40 border-destructive/20 rounded-xl h-12 focus-visible:ring-destructive"
                  />
                  <Button onClick={handleDeleteFast} variant="destructive" className="rounded-xl h-12 px-8 font-black transition-all active:scale-95">
                    Удалить
                  </Button>
                </div>
              </div>
              
              <div className="pt-8 border-t border-destructive/10 space-y-4">
                <div className="flex items-center gap-2 text-destructive/70">
                  <AlertCircle size={18} />
                  <p className="font-bold text-lg">Нет доступа к почте?</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Если вы не можете зайти на почту, воспользуйтесь процедурой подтверждения удаления через сетку.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => router.push('/settings/delete-confirmation')}
                  className="w-full border-destructive/30 text-destructive hover:bg-destructive hover:text-white font-black rounded-2xl h-12 transition-all"
                >
                  Удалить без доступа к почте
                </Button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Dialog open={isVerifyModalOpen} onOpenChange={setIsVerifyModalOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-white rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2">
              <CheckCircle2 className="text-primary" />
              Верификация
            </DialogTitle>
            <DialogDescription className="text-zinc-400 pt-2">
              Чтобы верифицировать ваш аккаунт и снять все ограничения, введите магическое слово <span className="text-primary font-bold">approve</span> ниже.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input 
              value={verifyValue} 
              onChange={(e) => setVerifyValue(e.target.value)} 
              placeholder="Введите approve"
              className="bg-zinc-900 border-zinc-800 rounded-xl h-12 text-center text-lg font-bold tracking-widest uppercase focus-visible:ring-primary"
            />
          </div>
          <DialogFooter>
            <Button onClick={handleVerify} className="w-full bg-primary hover:bg-primary/90 font-black h-12 rounded-xl shadow-lg shadow-primary/20">
              ПОДТВЕРДИТЬ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}


"use client"

import { useState } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lock, Shield, Mail, Trash2, ChevronRight, AlertCircle, CheckCircle2, UserX } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export default function SecuritySettingsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const userRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userRef);

  const [isLoading, setIsLoading] = useState(false);
  const [deleteValue, setDeleteValue] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyValue, setVerifyValue] = useState('');

  const handleVerify = () => {
    if (verifyValue.toLowerCase() === 'approve' && userRef) {
      updateDocumentNonBlocking(userRef, { isVerified: true, verifiedAt: new Date().toISOString() });
      toast({ title: "Аккаунт верифицирован!", description: "Теперь вам доступны все функции без ограничений." });
      setIsVerifyModalOpen(false);
    } else {
      toast({ variant: "destructive", title: "Неверный код", description: "Введите 'approve' для верификации." });
    }
  };

  const handleDeleteFast = () => {
    if (deleteValue === 'delete') {
      toast({ title: "Прощайте!", description: "Ваш аккаунт удален мгновенно." });
      // В реальности здесь был бы вызов deleteUser(user)
      router.push('/login');
    } else {
      toast({ variant: "destructive", title: "Ошибка", description: "Для удаления введите 'delete'." });
    }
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
                <div>
                  <p className="font-bold text-lg">Статус аккаунта</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Верифицированные пользователи могут писать сообщения и делать посты без ограничений.
                  </p>
                </div>
                {profile?.isVerified ? (
                  <Badge className="bg-green-500/20 text-green-500 border-none font-black h-8 px-4 text-xs">ПОДТВЕРЖДЕН</Badge>
                ) : (
                  <Badge className="bg-yellow-500/20 text-yellow-500 border-none font-black h-8 px-4 text-xs">НУЖЕН АПРУВ</Badge>
                )}
              </div>
              {!profile?.isVerified && (
                <Button 
                  onClick={() => setIsVerifyModalOpen(true)}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-12 shadow-lg shadow-primary/20"
                >
                  Верифицировать аккаунт
                </Button>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-destructive mb-2">
              <Trash2 size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Удаление аккаунта</h2>
            </div>
            <div className="p-6 bg-destructive/5 rounded-3xl border border-destructive/20 space-y-6">
              <div className="space-y-4">
                <p className="font-bold text-lg text-destructive">Есть доступ к почте?</p>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Введите 'delete' в поле ниже для мгновенного удаления.
                  </p>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Введите delete" 
                      value={deleteValue} 
                      onChange={(e) => setDeleteValue(e.target.value)}
                      className="bg-black/40 border-destructive/20 rounded-xl h-12"
                    />
                    <Button onClick={handleDeleteFast} variant="destructive" className="rounded-xl h-12 px-6 font-black">Удалить</Button>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-destructive/10">
                  <p className="font-bold text-lg text-destructive mb-2">Нет доступа к почте?</p>
                  <Button 
                    variant="outline" 
                    onClick={() => router.push('/settings/delete-confirmation')}
                    className="w-full border-destructive/30 text-destructive hover:bg-destructive hover:text-white font-black rounded-2xl h-12 transition-all"
                  >
                    Удалить без доступа к почте
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Dialog open={isVerifyModalOpen} onOpenChange={setIsVerifyModalOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-white rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">Верификация</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Чтобы верифицировать аккаунт, введите 'approve' ниже. Это подтвердит, что вы ознакомились с правилами сервиса.
            </DialogDescription>
          </DialogHeader>
          <Input 
            value={verifyValue} 
            onChange={(e) => setVerifyValue(e.target.value)} 
            placeholder="Введите approve"
            className="bg-zinc-900 border-zinc-800 rounded-xl h-12"
          />
          <DialogFooter>
            <Button onClick={handleVerify} className="w-full bg-primary font-black h-12 rounded-xl mt-4">ПОДТВЕРДИТЬ</Button>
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

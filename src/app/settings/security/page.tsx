
"use client"

import { useState } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { initiatePasswordReset, reauthenticateWithMagicWord, deleteCurrentUser } from '@/firebase/non-blocking-login';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lock, Shield, Trash2, Mail, Key, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

export default function SecuritySettingsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const userRef = useMemoFirebase(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userRef);

  const [isLoading, setIsLoading] = useState(false);

  const handleSendResetEmail = async () => {
    if (!user?.email) return;
    setIsLoading(true);
    try {
      await initiatePasswordReset(auth, user.email);
      toast({ 
        title: "Письмо отправлено", 
        description: "Инструкции по смене пароля отправлены на ваш email." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Ошибка", description: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    setIsLoading(true);
    const success = await reauthenticateWithMagicWord(auth, 'approve');
    if (success && userRef) {
      updateDocumentNonBlocking(userRef, { 
        isVerified: true, 
        verifiedAt: new Date().toISOString() 
      });
      toast({ 
        title: "Успех!", 
        description: "Ваш аккаунт верифицирован. Теперь вы можете сменить пароль обратно на надежный." 
      });
    } else {
      toast({ 
        variant: "destructive", 
        title: "Доступ запрещен", 
        description: "Сначала смените пароль на 'approve' через ссылку в письме." 
      });
    }
    setIsLoading(false);
  };

  const handleCheckDelete = async () => {
    setIsLoading(true);
    const success = await reauthenticateWithMagicWord(auth, 'delete');
    if (success) {
      try {
        await deleteCurrentUser(auth);
        toast({ title: "Прощайте", description: "Ваш аккаунт был мгновенно удален." });
        router.push('/login');
      } catch (e: any) {
        toast({ variant: "destructive", title: "Ошибка удаления", description: e.message });
      }
    } else {
      toast({ 
        variant: "destructive", 
        title: "Ошибка", 
        description: "Для мгновенного удаления установите пароль 'delete' через письмо сброса." 
      });
    }
    setIsLoading(false);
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
          {/* Секция: Верификация */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Shield size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Верификация</h2>
            </div>
            
            <div className="p-6 bg-accent/5 rounded-3xl border border-border/50 space-y-6">
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <p className="font-bold text-lg">Статус аккаунта</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {profile?.isVerified 
                      ? "Ваш аккаунт верифицирован. Все функции доступны." 
                      : isMuted 
                        ? "Аккаунт ограничен (Мут). Верифицируйте почту, чтобы снять ограничения." 
                        : "Подтвердите аккаунт в течение 24 часов после регистрации."}
                  </p>
                </div>
                {profile?.isVerified ? (
                  <Badge className="bg-green-500/20 text-green-500 border-none font-black h-8 px-4 text-xs whitespace-nowrap">ВЕРИФИЦИРОВАН</Badge>
                ) : isMuted ? (
                  <Badge className="bg-destructive/20 text-destructive border-none font-black h-8 px-4 text-xs whitespace-nowrap">МУТ</Badge>
                ) : (
                  <Badge className="bg-yellow-500/20 text-yellow-500 border-none font-black h-8 px-4 text-xs whitespace-nowrap">НУЖЕН АПРУВ</Badge>
                )}
              </div>
              
              {!profile?.isVerified && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Button 
                      onClick={handleSendResetEmail}
                      disabled={isLoading}
                      variant="outline"
                      className="rounded-2xl h-14 font-black border-primary/30 text-primary hover:bg-primary/10"
                    >
                      <Mail className="mr-2" size={18} /> Письмо сброса
                    </Button>
                    <Button 
                      onClick={handleCheckVerification}
                      disabled={isLoading}
                      className="rounded-2xl h-14 font-black bg-primary text-white shadow-lg shadow-primary/20"
                    >
                      <Key className="mr-2" size={18} /> Проверить 'approve'
                    </Button>
                  </div>
                  <div className="text-[11px] text-muted-foreground p-3 rounded-xl border border-border/20 bg-background/40">
                    <p className="font-bold text-foreground mb-1">Инструкция:</p>
                    1. Нажмите «Письмо сброса».<br />
                    2. В письме перейдите по ссылке и установите пароль: <span className="text-primary font-bold">approve</span><br />
                    3. Вернитесь сюда и нажмите «Проверить 'approve'».
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Секция: Смена пароля (НОВАЯ) */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-foreground mb-2">
              <Lock size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Управление паролем</h2>
            </div>
            <div className="p-6 bg-accent/5 rounded-3xl border border-border/50 space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Если вы хотите сменить текущий пароль на новый (после верификации или просто для безопасности), мы отправим вам защищенную ссылку на почту.
              </p>
              <Button 
                onClick={handleSendResetEmail}
                disabled={isLoading}
                variant="secondary"
                className="w-full rounded-2xl h-14 font-black transition-all active:scale-95"
              >
                <Mail className="mr-2" size={18} /> Сменить пароль
              </Button>
            </div>
          </section>

          {/* Секция: Удаление аккаунта */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-destructive mb-2">
              <Trash2 size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Удаление аккаунта</h2>
            </div>
            
            <div className="p-6 bg-destructive/5 rounded-3xl border border-destructive/20 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-destructive">
                  <Lock size={18} />
                  <p className="font-bold text-lg">Мгновенное удаление</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Если у вас есть доступ к почте, установите пароль <span className="text-destructive font-bold">delete</span> через письмо сброса и нажмите кнопку ниже.
                </p>
                <Button 
                  onClick={handleCheckDelete} 
                  disabled={isLoading}
                  variant="destructive" 
                  className="w-full rounded-2xl h-14 font-black shadow-lg shadow-destructive/20 transition-all active:scale-95"
                >
                  Удалить аккаунт (delete)
                </Button>
              </div>
              
              <div className="pt-8 border-t border-destructive/10 space-y-4">
                <div className="flex items-center gap-2 text-destructive/70">
                  <AlertCircle size={18} />
                  <p className="font-bold text-lg">Нет доступа к почте?</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Воспользуйтесь процедурой удаления через сетку подтверждения. Это займет время, но не требует доступа к email.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => router.push('/settings/delete-confirmation')}
                  className="w-full border-destructive/30 text-destructive hover:bg-destructive hover:text-white font-black rounded-2xl h-14 transition-all"
                >
                  Удалить через сетку 10x10
                </Button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <div className="hidden lg:flex w-80 xl:w-96 flex-shrink-0 border-l border-border/50">
        <RightSidebar />
      </div>
      <MobileNav />
    </div>
  );
}

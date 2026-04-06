
"use client"

import { useState } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, initiatePasswordReset } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lock, Shield, Mail, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SecuritySettingsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordReset = async () => {
    if (!user?.email) {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Email пользователя не найден.",
      });
      return;
    }
    setIsLoading(true);
    try {
      await initiatePasswordReset(auth, user.email);
      toast({
        title: "Письмо отправлено",
        description: `Инструкции по сбросу пароля отправлены на почту ${user.email}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: error.message || "Не удалось отправить письмо для сброса пароля.",
      });
    } finally {
      setIsLoading(false);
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

        <div className="p-6 space-y-12 max-w-2xl">
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Lock size={24} />
              <h2 className="text-xl font-black italic">Пароль</h2>
            </div>
            <div className="p-4 bg-accent/10 rounded-2xl border border-border/50 space-y-4">
              <div className="space-y-1">
                <p className="font-bold">Смена пароля</p>
                <p className="text-sm text-muted-foreground">
                  Мы отправим вам ссылку для смены пароля на вашу электронную почту. Рекомендуется менять пароль раз в несколько месяцев.
                </p>
              </div>
              <Button 
                onClick={handlePasswordReset} 
                disabled={isLoading}
                className="w-full md:w-auto bg-primary hover:bg-primary/90 text-white font-bold rounded-xl h-11"
              >
                {isLoading ? "Отправка..." : "Сбросить пароль"}
              </Button>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Mail size={24} />
              <h2 className="text-xl font-black italic">Учетная запись</h2>
            </div>
            <div className="p-4 bg-accent/10 rounded-2xl border border-border/50 space-y-2">
              <div className="space-y-1">
                <p className="font-bold text-sm">Ваш основной email</p>
                <p className="text-sm text-muted-foreground p-3 bg-black/20 rounded-lg border border-white/5">
                  {user?.email || 'Не привязан'}
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground mt-4 italic leading-relaxed">
                В целях безопасности изменение основного email адреса доступно только через службу поддержки Pulse.
              </p>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-destructive mb-2">
              <Trash2 size={24} />
              <h2 className="text-xl font-black italic">Удаление данных</h2>
            </div>
            <div className="p-4 bg-destructive/5 rounded-2xl border border-destructive/20 space-y-4">
              <div className="space-y-1">
                <p className="font-bold text-destructive">Удалить аккаунт навсегда</p>
                <p className="text-sm text-muted-foreground">
                  Это действие приведет к немедленному и безвозвратному удалению всех ваших постов, сообщений, лайков и медиафайлов.
                </p>
              </div>
              <Button 
                variant="destructive" 
                className="w-full md:w-auto font-bold rounded-xl h-11"
                onClick={() => {
                   toast({
                     title: "Функция в разработке",
                     description: "Для удаления аккаунта, пожалуйста, свяжитесь с поддержкой Pulse по адресу help@pulse.social",
                   });
                }}
              >
                Удалить мой аккаунт
              </Button>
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


"use client"

import { useState } from 'react';
import { Navigation } from '@/components/layout/Navigation';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { Button } from '@/components/ui/button';
import { useUser, useAuth, initiatePasswordReset } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lock, Shield, Mail, Trash2, ChevronRight, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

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

  const handleEmailChangeRequest = () => {
    toast({
      title: "Функция ограничена",
      description: "Для смены email, пожалуйста, подтвердите свою личность через поддержку.",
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
          <h1 className="text-xl font-black">Безопасность</h1>
        </header>

        <div className="p-6 space-y-12 max-w-2xl mx-auto md:mx-0">
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Lock size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Пароль</h2>
            </div>
            <div className="p-6 bg-accent/5 rounded-3xl border border-border/50 space-y-4">
              <div className="space-y-1">
                <p className="font-bold text-lg">Смена пароля</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Мы отправим вам ссылку для смены пароля на вашу электронную почту. Рекомендуется менять пароль раз в несколько месяцев для защиты вашего Пульса.
                </p>
              </div>
              <Button 
                onClick={handlePasswordReset} 
                disabled={isLoading}
                className="w-full md:w-auto bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-12 px-8 transition-all active:scale-95 shadow-lg shadow-primary/20"
              >
                {isLoading ? "Отправка..." : "Сбросить текущий пароль"}
              </Button>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-primary mb-2">
              <Mail size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Учетная запись</h2>
            </div>
            
            <div 
              onClick={handleEmailChangeRequest}
              className="p-6 bg-accent/5 rounded-3xl border border-border/50 hover:bg-accent/10 transition-colors cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <p className="font-bold text-lg">Основной email</p>
                  <div className="flex items-center gap-2">
                    <p className="text-primary font-medium">{user?.email || 'Не привязан'}</p>
                    {user?.emailVerified && <Badge className="bg-green-500/20 text-green-500 border-none text-[10px] h-4">Подтвержден</Badge>}
                  </div>
                </div>
                <ChevronRight className="text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-black/40 rounded-2xl border border-white/5">
                <AlertCircle className="text-muted-foreground shrink-0 mt-0.5" size={16} />
                <p className="text-[12px] text-muted-foreground leading-relaxed">
                  В целях безопасности изменение основного email адреса доступно только через службу поддержки Pulse. Это защищает ваш аккаунт от несанкционированного захвата.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3 text-destructive mb-2">
              <Trash2 size={24} />
              <h2 className="text-xl font-black italic tracking-tight">Опасная зона</h2>
            </div>
            <div className="p-6 bg-destructive/5 rounded-3xl border border-destructive/20 space-y-6">
              <div className="space-y-1">
                <p className="font-bold text-lg text-destructive">Удалить аккаунт навсегда</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Это действие приведет к немедленному и безвозвратному удалению всех ваших постов, сообщений, лайков и медиафайлов. Вы не сможете восстановить доступ к этому аккаунту позже.
                </p>
              </div>
              <Button 
                variant="outline" 
                className="w-full md:w-auto border-destructive/30 text-destructive hover:bg-destructive hover:text-white font-black rounded-2xl h-12 px-8 transition-all"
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

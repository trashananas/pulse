"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, initiateEmailSignIn, initiateEmailSignUp, initiateAnonymousSignIn, initiatePasswordReset, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { doc, serverTimestamp } from 'firebase/firestore';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isResetView, setIsResetView] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      const userRef = doc(db, 'users', user.uid);
      setDocumentNonBlocking(userRef, {
        id: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0],
        username: `@${user.email?.split('@')[0]}`,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      router.push('/');
    }
  }, [user, isUserLoading, router, db]);

  const getErrorMessage = (error: any) => {
    const code = error?.code || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Неверный email или пароль. Попробуйте еще раз.';
      case 'auth/email-already-in-use':
        return 'Этот email уже зарегистрирован.';
      case 'auth/weak-password':
        return 'Пароль слишком простой (минимум 6 символов).';
      case 'auth/invalid-email':
        return 'Некорректный формат email.';
      default:
        return error?.message || 'Произошла ошибка.';
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    try {
      await initiateEmailSignIn(auth, email, password);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Ошибка входа",
        description: getErrorMessage(error)
      });
      setIsLoading(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    try {
      await initiateEmailSignUp(auth, email, password);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Ошибка регистрации",
        description: getErrorMessage(error)
      });
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        variant: "destructive",
        title: "Внимание",
        description: "Пожалуйста, введите ваш email."
      });
      return;
    }
    setIsLoading(true);
    try {
      await initiatePasswordReset(auth, email);
      toast({
        title: "Инструкции отправлены",
        description: `Проверьте почту ${email} для восстановления пароля.`
      });
      setIsResetView(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Ошибка сброса",
        description: getErrorMessage(error)
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnonymousSignIn = async () => {
    setIsLoading(true);
    try {
      await initiateAnonymousSignIn(auth);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: "Не удалось войти как гость."
      });
      setIsLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary animate-pulse text-2xl font-black italic tracking-tighter">ПУЛЬС...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <h1 className="text-6xl font-black tracking-tighter text-primary mb-2 italic">ПУЛЬС</h1>
        <p className="text-muted-foreground text-lg font-medium">Будь в ритме событий.</p>
      </div>

      <Card className="w-full max-w-[400px] bg-zinc-950 border-zinc-800 shadow-[0_0_50px_-12px_rgba(72,152,230,0.3)] rounded-3xl overflow-hidden">
        <CardContent className="pt-8">
          {isResetView ? (
            <div className="space-y-6">
              <button 
                onClick={() => setIsResetView(false)}
                className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-4"
              >
                <ArrowLeft size={18} />
                <span className="text-sm font-bold">Назад</span>
              </button>
              <div className="space-y-2">
                <h2 className="text-2xl font-black">Восстановление</h2>
                <p className="text-sm text-muted-foreground">Введите почту, и мы пришлем ссылку для сброса пароля.</p>
              </div>
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email" className="text-zinc-400 ml-1">Email</Label>
                  <Input 
                    id="reset-email" 
                    type="email" 
                    placeholder="name@example.com" 
                    className="bg-zinc-900 border-zinc-800 focus-visible:ring-primary rounded-xl h-12 text-white"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-xl text-lg mt-4 transition-all active:scale-95" disabled={isLoading}>
                  {isLoading ? "Отправка..." : "Сбросить пароль"}
                </Button>
              </form>
            </div>
          ) : (
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-zinc-900 mb-8 p-1 rounded-2xl">
                <TabsTrigger value="login" className="rounded-xl data-[state=active]:bg-zinc-800 data-[state=active]:text-primary font-bold">Вход</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-xl data-[state=active]:bg-zinc-800 data-[state=active]:text-primary font-bold">Регистрация</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login" className="space-y-6">
                <form onSubmit={handleEmailSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-zinc-400 ml-1">Email</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="name@example.com" 
                      className="bg-zinc-900 border-zinc-800 focus-visible:ring-primary rounded-xl h-12 text-white"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-1">
                      <Label htmlFor="password" className="text-zinc-400">Пароль</Label>
                      <button 
                        type="button" 
                        onClick={() => setIsResetView(true)}
                        className="text-xs text-primary hover:underline font-bold"
                      >
                        Забыли пароль?
                      </button>
                    </div>
                    <div className="relative">
                      <Input 
                        id="password" 
                        type={showPassword ? "text" : "password"} 
                        className="bg-zinc-900 border-zinc-800 focus-visible:ring-primary rounded-xl h-12 text-white pr-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-primary transition-colors"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-xl text-lg mt-4 transition-all active:scale-95" disabled={isLoading}>
                    {isLoading ? "Загрузка..." : "Войти"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="space-y-6">
                <form onSubmit={handleEmailSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-zinc-400 ml-1">Email</Label>
                    <Input 
                      id="signup-email" 
                      type="email" 
                      placeholder="name@example.com" 
                      className="bg-zinc-900 border-zinc-800 focus-visible:ring-primary rounded-xl h-12 text-white"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-zinc-400 ml-1">Пароль</Label>
                    <div className="relative">
                      <Input 
                        id="signup-password" 
                        type={showPassword ? "text" : "password"} 
                        className="bg-zinc-900 border-zinc-800 focus-visible:ring-primary rounded-xl h-12 text-white pr-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-primary transition-colors"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-black h-12 rounded-xl text-lg mt-4 transition-all active:scale-95" disabled={isLoading}>
                    {isLoading ? "Загрузка..." : "Создать аккаунт"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          )}

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-zinc-950 px-4 text-zinc-500 font-bold tracking-widest">Или</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full border-zinc-800 hover:bg-zinc-900 text-zinc-300 rounded-xl h-12 font-bold transition-all"
            onClick={handleAnonymousSignIn}
            disabled={isLoading}
          >
            Войти как гость
          </Button>
        </CardContent>
        <CardFooter className="pb-8 pt-4">
          <p className="text-[11px] text-zinc-500 text-center w-full leading-relaxed px-4">
            Входя в Пульс, вы принимаете Условия использования и Политику конфиденциальности.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

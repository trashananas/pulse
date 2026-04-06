
"use client"

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DeleteConfirmationPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedCells, setSelectedCells] = useState<Set<number>>(new Set());

  const toggleCell = (index: number) => {
    const newSelected = new Set(selectedCells);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedCells(newSelected);
  };

  const { formattedTime } = useMemo(() => {
    const count = selectedCells.size;
    if (count < 51) return { formattedTime: "Недостаточно полей" };

    let totalMinutes = 0;
    if (count <= 74) {
      // 51 = 24h (1440m), 74 = 1h (60m)
      // Linear decrease: (1440 - 60) / (74 - 51) = 1380 / 23 = 60 minutes per step
      totalMinutes = 1440 - (count - 51) * 60;
    } else if (count === 75) totalMinutes = 40;
    else if (count === 76) totalMinutes = 30;
    else if (count === 77) totalMinutes = 27;
    else if (count === 78) totalMinutes = 25;
    else if (count === 79) totalMinutes = 22.5;
    else if (count === 80) totalMinutes = 20;
    else {
      // 81+ is 20 min - 1 min per click
      totalMinutes = Math.max(1, 20 - (count - 80));
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
    const seconds = Math.floor((totalMinutes % 1) * 60);

    let str = "";
    if (hours > 0) str += `${hours}ч `;
    if (minutes > 0 || hours > 0) str += `${minutes}м `;
    if (seconds > 0 || (hours === 0 && minutes === 0)) str += `${seconds}с`;
    
    return { formattedTime: str.trim() };
  }, [selectedCells]);

  const handleNext = () => {
    if (selectedCells.size < 51) {
      toast({ 
        title: "Мы рады, что вы передумали!", 
        description: "Удаление отменено. Вы выбрали слишком мало полей.",
        variant: "default"
      });
      router.push('/');
      return;
    }

    toast({ 
      title: "Процесс запущен", 
      description: `Ваш аккаунт будет удален через ${formattedTime}.` 
    });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-black italic tracking-tighter text-destructive uppercase">Вы уверены?</h1>
          <p className="text-zinc-400 text-sm leading-relaxed px-4">
            Выберите хотя бы <span className="text-white font-bold">51 поле</span>. Чем больше полей вы выберете, тем быстрее ваш аккаунт будет удален.
          </p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-3xl border border-zinc-800 shadow-2xl">
          <div className="grid grid-cols-10 gap-1 aspect-square">
            {Array.from({ length: 100 }).map((_, i) => (
              <button
                key={i}
                onClick={() => toggleCell(i)}
                className={cn(
                  "w-full h-full rounded-sm transition-all flex items-center justify-center",
                  selectedCells.has(i) 
                    ? "bg-primary text-white scale-90" 
                    : "bg-zinc-800 hover:bg-zinc-700"
                )}
              >
                {selectedCells.has(i) && <Check size={12} strokeWidth={4} />}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center px-4 bg-zinc-950 py-4 rounded-2xl border border-zinc-800">
          <div className="text-left">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Выбрано</p>
            <p className="text-2xl font-black text-primary">{selectedCells.size} <span className="text-sm text-zinc-600">/ 100</span></p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Удаление через</p>
            <p className="text-xl font-black text-destructive">{formattedTime}</p>
          </div>
        </div>

        <Button 
          onClick={handleNext}
          className="w-full bg-white text-black hover:bg-zinc-200 h-14 rounded-2xl font-black text-lg transition-all active:scale-95"
        >
          Дальше
        </Button>
      </div>
    </div>
  );
}

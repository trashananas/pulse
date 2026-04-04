
"use client"

import { useState, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { IconImage, IconPlus } from '../icons/CustomIcons';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export const CreatePost = () => {
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePost = () => {
    // Logic to save post to Firebase
    setContent('');
    setSelectedImage(null);
  };

  const onImageClick = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="px-4 py-4 border-b">
      <div className="flex gap-4">
        <Avatar className="w-11 h-11 border border-border">
          <AvatarImage src={PlaceHolderImages[0]?.imageUrl} />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-3">
          <Textarea 
            placeholder="What's happening?" 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="border-none shadow-none text-xl min-h-[50px] focus-visible:ring-0 p-0 placeholder:text-muted-foreground resize-none overflow-hidden"
          />
          
          {selectedImage && (
            <div className="relative rounded-2xl overflow-hidden border aspect-video max-h-80 w-full group">
              <Image src={selectedImage} alt="Preview" fill className="object-cover" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
              >
                <IconPlus className="rotate-45 w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t mt-3">
            <div className="flex gap-1">
              <button 
                onClick={onImageClick}
                className="p-2 text-primary hover:bg-accent rounded-full transition-colors"
              >
                <IconImage size={20} />
              </button>
              <input 
                type="file" 
                hidden 
                ref={fileInputRef} 
                onChange={onFileChange} 
                accept="image/*"
              />
            </div>
            <Button 
              disabled={!content.trim() && !selectedImage}
              onClick={handlePost}
              className="rounded-full px-6 font-bold shadow-none"
            >
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

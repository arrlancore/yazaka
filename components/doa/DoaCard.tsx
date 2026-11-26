"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Book, Share2, Copy, Check, Heart } from "lucide-react";
import { DoaItem } from "@/types/doa";
import { isFavorite, toggleFavorite } from "@/lib/doa-client-utils";

interface DoaCardProps {
  index: number;
  doa: DoaItem;
  /** Standalone doa page: the doa is the page, so no list number, h1 title, hero Arabic. */
  single?: boolean;
}

const DoaCard: React.FC<DoaCardProps> = ({ index, doa, single = false }) => {
  const TitleTag = single ? "h1" : "h2";
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fav, setFav] = useState<boolean>(false);

  useEffect(() => {
    setFav(isFavorite(doa.slug));
    const handler = () => setFav(isFavorite(doa.slug));
    if (typeof window !== 'undefined') {
      window.addEventListener('doa-favorites-changed' as any, handler);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('doa-favorites-changed' as any, handler);
      }
    };
  }, [doa.slug]);

  const handleCopy = async () => {
    const text = `${doa.nama}\n\n${doa.ar}\n\n${doa.tr}\n\n${doa.idn}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      console.error("copy failed", e);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: doa.nama,
          text: `${doa.ar}\n\n${doa.idn}`,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
        });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <Card
      className={
        single
          ? "shadow-none rounded-none border-0 bg-transparent relative"
          : "sm:mb-4 shadow-none sm:shadow-sm rounded-none sm:rounded border-0 sm:border sm:border-border relative bg-white/80 dark:bg-slate-900/20"
      }
    >
      <CardContent className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            {!single && (
              <Badge variant="outline" className="text-lg font-bold min-w-[40px] justify-center">
                {index}
              </Badge>
            )}
            <div>
              <TitleTag className="text-xl font-bold leading-tight text-balance">{doa.nama}</TitleTag>
              {doa.tag?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {doa.tag.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center -mr-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              className="h-11 w-11 rounded-full"
              aria-label={fav ? "Hapus dari favorit" : "Tambah ke favorit"}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                const result = toggleFavorite(doa.slug);
                setFav(result);
              }}
            >
              <Heart className={`h-4 w-4 ${fav ? 'text-red-500 fill-red-500' : ''}`} />
            </Button>
            <Button variant="ghost" size="sm" className="h-11 w-11 rounded-full" aria-label="Bagikan doa" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="h-11 w-11 rounded-full" aria-label={copied ? "Doa tersalin" : "Salin doa"} onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Arabic */}
        <p
          className={`text-right text-foreground/90 leading-loose ${
            single ? "mt-8 mb-10 pb-8 border-b border-border" : "mb-6"
          }`}
          style={{
            fontSize: single ? "clamp(34px, 7vw, 44px)" : "32px",
            fontFamily: "var(--font-scheherazade), var(--font-noto-naskh), 'Uthmanic Hafs', serif",
            lineHeight: 2,
            direction: "rtl",
          }}
        >
          {doa.ar}
        </p>

        {/* Latin transliteration */}
        {doa.tr && (
          <p className="text-sm text-muted-foreground italic mb-2 leading-relaxed">
            {doa.tr}
          </p>
        )}

        {/* Indonesian translation */}
        {doa.idn && (
          <p className="text-muted-foreground leading-relaxed pt-4">
            {doa.idn}
          </p>
        )}

        {/* Source / Dalil collapsible */}
        {doa.tentang && (
          <div className="mt-4 pt-4 border-t border-border">
            <Button
              variant="ghost"
              className="w-full flex items-center justify-between text-muted-foreground"
              onClick={() => setShowSource(!showSource)}
            >
              <div className="flex items-center gap-2">
                <Book className="h-4 w-4" />
                <span>Dalil & Keterangan</span>
              </div>
              {showSource ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            {showSource && (
              <div className="mt-3 text-sm text-muted-foreground whitespace-pre-line">
                {doa.tentang}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DoaCard;

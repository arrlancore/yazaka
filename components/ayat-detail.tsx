"use client";

import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import Verse from "./verse";
import AyatNavigation from "./ayat-navigation";
import { useQuranLastRead } from "@/hooks/useQuranLastRead";
import React, { useEffect } from "react";
import useBrowserDetection from "@/hooks/useBrowserDetection";
import { Alert, AlertDescription } from "./ui/alert";

export type AyatDetailProps = {
  surahNumber: number;
  surahName: string;
  surahArabicName: string;
  surahMeaning: string;
  totalVerses: number;
  surahType: string;
  verse: {
    number: number;
    arabic: string;
    arabicTajweed?: string;
    translation: string;
    transliteration: string;
    audioUrl?: string;
    audioFallbacks?: string[];
    tafsir?: string;
    meta: {
      juz: number;
      page: number;
    };
  };
};

const AyatDetail: React.FC<AyatDetailProps> = ({
  surahNumber,
  surahName,
  surahArabicName,
  surahMeaning,
  totalVerses,
  surahType,
  verse,
}) => {
  const { lastRead, updateLastRead } = useQuranLastRead();
  const { isWebKit, isSafari } = useBrowserDetection();

  const handleSetLastRead = (ayatNumber: number) => {
    updateLastRead(surahNumber, surahName, ayatNumber);
  };

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [verse.number]);

  return (
    <Card className="border-none shadow-none bg-background text-foreground rounded-none p-0">
      <CardContent className="p-0">
        {/* Compact title: the verse is the hero, surah details follow below it */}
        <div className="px-4 pt-6 pb-2 sm:px-6">
          <h1 className="text-base font-semibold text-muted-foreground">
            Surah {surahName} Ayat {verse.number}
          </h1>
        </div>

        {isSafari && (
          <Alert variant="default" className="my-4 mx-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Tampilan Al-Qur&apos;an ini lebih optimal jika dibuka menggunakan
              browser Firefox, Chrome, atau Edge untuk pengalaman yang lebih
              baik.
            </AlertDescription>
          </Alert>
        )}

        {/* Verse Content */}
        <div className="bg-background p-0 sm:p-4">
          <Verse
            transliteration={verse.transliteration}
            arabic={verse.arabic}
            arabicTajweed={verse.arabicTajweed}
            translation={verse.translation}
            number={verse.number}
            audioUrl={verse.audioUrl}
            audioFallbacks={verse.audioFallbacks}
            tafsir={verse.tafsir}
            isLastRead={
              lastRead?.surahNumber === surahNumber &&
              lastRead?.ayatNumber === verse.number
            }
            onSetLastRead={(ayatNumber) => handleSetLastRead(ayatNumber)}
            isWebKit={isWebKit}
            hero
          />

          {/* Surah context, below the verse */}
          <div className="mt-2 px-4 sm:px-6 py-4 border-t border-border text-sm text-muted-foreground">
            <p className="font-medium text-foreground">
              {surahNumber}. {surahName}{" "}
              <span className="font-normal text-muted-foreground">
                · {surahArabicName} · {surahMeaning}
              </span>
            </p>
            <p className="mt-1 text-xs">
              {surahType} · {totalVerses} Ayat · Halaman {verse.meta.page} · Juz{" "}
              {verse.meta.juz}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <AyatNavigation
          surahNumber={surahNumber}
          surahName={surahName}
          currentAyatNumber={verse.number}
          totalVerses={totalVerses}
        />
      </CardContent>
    </Card>
  );
};

export default AyatDetail;

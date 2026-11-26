import { Metadata } from "next";
import SurahDetail, { SurahDetailProps } from "@/components/surah-detail";
import { fetchQuranSuratByNumber } from "@/services/quranServices";
import { surahsBahasa } from "@/content/quran/metadata";
import { appLocale, appUrl, brandName } from "@/config";
import MobilePage from "@/components/ui/mobile-page";
import HeaderMobilePage from "@/components/ui/header-mobile-page";
import { Button } from "@/components/ui/button";
import { Book } from "lucide-react";
import JsonLd from "@/components/json-ld";
import { aliasText, breadcrumbJsonLd } from "@/lib/seo/quran-seo";

const mapToSurahDetail = (surah: Surah): SurahDetailProps => {
  return {
    number: surah.number,
    name: surah.name.transliteration.id,
    arabicName: surah.name.short,
    meaning: surah.name.translation.id,
    totalVerses: surah.numberOfVerses,
    type: surah.revelation.id,
    preBismillah: surah.preBismillah
      ? {
          text: {
            arab: surah.preBismillah.text.arab,
            transliteration: surah.preBismillah.text.transliteration.en,
          },
          translation: {
            id: surah.preBismillah.translation.id,
          },
        }
      : undefined,
    verses: surah.verses.map((verse, i) => ({
      number: verse.number.inSurah,
      arabic: verse.text.arab,
      arabicTajweed: verse.text.arabTajweed,
      translation: verse.translation.id,
      transliteration: verse.text.transliteration.id,
      audioUrl: verse.audio.primary,
      audioFallbacks: verse.audio.secondary,
      meta: {
        juz: verse.meta.juz,
        page: verse.meta.page,
      },
    })),
  };
};
// All 114 surahs are prerendered at build time (static export).
export function generateStaticParams() {
  return surahsBahasa.map((surah) => ({
    id: `${surah.number}_${surah.name}`,
  }));
}

export const dynamicParams = false;

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const [number, name] = params?.id?.split("_");
  const surahDetail: SurahDetailResponse = await fetchQuranSuratByNumber(
    parseInt(number)
  );
  const surahName = surahDetail.data.name.transliteration.id;
  const surahNameEn = surahDetail.data.name.transliteration.en;
  const title = `Surah ${surahName}: Bacaan Arab, Latin & Terjemahan`;
  const description = `Baca Surah ${surahName} (${surahNameEn})${aliasText(
    parseInt(number)
  )}, surah ke-${number} dalam Al-Quran: teks Arab, latin, terjemahan Indonesia, audio dan tafsir.`;

  return {
    alternates: { canonical: `${appUrl}/quran/surah/${params.id}` },
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${appUrl}/quran/surah/${params.id}`,
      siteName: brandName,
      locale: appLocale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
async function SurahDetailPage(props: PageProps) {
  const params = await props.params;
  const [number, name] = params?.id?.split("_");
  const surahDetail: SurahDetailResponse = await fetchQuranSuratByNumber(
    parseInt(number)
  );

  const surah = surahDetail.data;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Beranda", url: appUrl },
          { name: "Al-Quran", url: `${appUrl}/quran` },
          {
            name: `Surah ${surah.name.transliteration.id}`,
            url: `${appUrl}/quran/surah/${params.id}`,
          },
        ])}
      />
      <MobilePage>
        <HeaderMobilePage
          title={`${surah.number}. ${surah.name.transliteration.id}`}
          subtitle={`${surah.name.short} • ${surah.name.translation.id}`}
          backUrl="/quran"
          rightContent={
            <>
              <div className="text-xs opacity-80">
                {surah.revelation.id} • {surah.numberOfVerses} Ayat
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-white/20"
              >
                <Book size={16} />
              </Button>
            </>
          }
        />
        <SurahDetail {...mapToSurahDetail(surahDetail.data)} />
      </MobilePage>
    </>
  );
}

export default SurahDetailPage;

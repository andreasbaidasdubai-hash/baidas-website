import type { Metadata } from "next";
import Site from "@/components/Site";
import { LanguageProvider } from "@/context/LanguageContext";

const languages = { "de-CH": "/", en: "/en", fr: "/fr", ru: "/ru", ar: "/ar", "x-default": "/" };

export const metadata: Metadata = {
  title: "Baidas & Baidas AG - Девелопмент недвижимости и инвестиции",
  description:
    "Baidas & Baidas AG строит эксклюзивную недвижимость в тщательно выбранных локациях Цюриха, Дубая и Абу-Даби. Основана Андреасом Байдасом.",
  alternates: { canonical: "/ru", languages },
};

export default function Page() {
  return (
    <LanguageProvider initial="ru">
      <Site />
    </LanguageProvider>
  );
}

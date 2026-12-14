import type { Metadata } from "next";
import Site from "@/components/Site";
import { LanguageProvider } from "@/context/LanguageContext";

const languages = { "de-CH": "/", en: "/en", fr: "/fr", ru: "/ru", ar: "/ar", "x-default": "/" };

export const metadata: Metadata = {
  alternates: { canonical: "/", languages },
};

export default function Page() {
  return (
    <LanguageProvider initial="de">
      <Site />
    </LanguageProvider>
  );
}

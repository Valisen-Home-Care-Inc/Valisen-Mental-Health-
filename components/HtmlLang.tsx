"use client";
import { useEffect } from "react";

/**
 * Declares a page written in another language on <html>. The root layout is
 * shared by every page and says English; this corrects it while the page is
 * open and puts it back when the visitor moves on.
 */
export default function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = previous;
    };
  }, [lang]);
  return null;
}

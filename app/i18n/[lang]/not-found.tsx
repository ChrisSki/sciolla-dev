import { lang } from "next/root-params";
import { NotFoundPage } from "@/app/not-found-page";
import { siteLocale } from "@/lib/i18n";

// not-found files get no params, so this one reads the language itself.
export default async function NotFound() {
  return <NotFoundPage locale={siteLocale((await lang()) ?? "") ?? "en"} />;
}

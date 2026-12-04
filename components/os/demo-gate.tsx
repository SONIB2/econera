import { toggleDemo } from "@/app/(os)/biznes-os/actions";
import { OsCard } from "@/components/os/ui";

/** Shown for modules that exist only as a demonstration: explains the status and offers to switch the demo on. */
export function DemoGate({ lang, title, back }: { lang: "sq" | "en"; title: string; back: string }) {
  const en = lang === "en";
  return (
    <OsCard>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-xl text-sm text-[#5b6f69]">{en ? "This module is in development. You can explore how it will work with labelled demonstration data; nothing is saved." : "Ky modul është në zhvillim. Mund të shihni si do të funksionojë me të dhëna demonstruese të etiketuara; asgjë nuk ruhet."}</p>
      <form action={toggleDemo} className="mt-4"><input type="hidden" name="back" value={back} /><button className="inline-flex h-9 items-center rounded-lg bg-[#0f4a43] px-3.5 text-[13px] font-semibold text-white">{en ? "Show demo" : "Shfaq demon"}</button></form>
    </OsCard>
  );
}

import { BagProvider } from "@/components/bag/BagProvider";
import { BagDrawer } from "@/components/bag/BagDrawer";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

// The public shop: header, bag and footer. The admin area has its own layout.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <BagProvider>
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
      <BagDrawer />
    </BagProvider>
  );
}

import Sidebar from "@/components/analytics/Sidebar";
import MobileNavigation from "@/components/analytics/MobileNavigation";

type PlatformLayoutProps = {
  children: React.ReactNode;
};

const PlatformLayout = ({ children }: PlatformLayoutProps) => {
  return (
    <div className="flex min-h-screen bg-[#F7F6F2]">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <MobileNavigation />

        <main className="min-w-0">
          <div className="mx-auto min-h-screen w-full max-w-[1600px] px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PlatformLayout;

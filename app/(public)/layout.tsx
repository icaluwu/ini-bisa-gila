import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PublicMotion from "@/components/PublicMotion";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PublicMotion>
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </PublicMotion>
  );
}

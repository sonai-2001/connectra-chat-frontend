import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import MockupChat from "../components/MockupChat";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30">
      <Navbar />
      
      <main className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 flex flex-col items-center justify-center min-h-screen text-center px-4">
        <Hero />
        <MockupChat />
      </main>
    </div>
  );
}

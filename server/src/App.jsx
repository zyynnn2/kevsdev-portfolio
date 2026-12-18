import { lazy, Suspense } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Skills from "./components/Skills.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import ChatBot from "./components/ChatBot.jsx";
const Background3D = lazy(() => import("./components/Background3D.jsx"));
import { nav } from "@/data/nav";
import { useActiveSection } from "@/hooks/useActiveSection";

export default function App() {
  const active = useActiveSection(nav.map((n) => n.id));

  return (
    <TooltipProvider delayDuration={150}>
      <Suspense fallback={null}>
        <Background3D />
      </Suspense>
      <div aria-hidden className="grain" />
      <Header active={active} />
      <main className="container space-y-28 pb-28 pt-10 lg:pt-14">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
      <ChatBot />
      <Toaster />
    </TooltipProvider>
  );
}

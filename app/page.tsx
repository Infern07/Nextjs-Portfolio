import SmoothScroll from "@/components/chess/SmoothScroll";
import Intro from "@/components/chess/Intro";
import Nav from "@/components/chess/Nav";
import Showroom from "@/components/chess/Showroom";
import About from "@/components/chess/About";
import Experience from "@/components/chess/Experience";
import Projects from "@/components/chess/Projects";
import Skills from "@/components/chess/Skills";
import Contact from "@/components/chess/Contact";

export default function Home() {
  return (
    <main className="relative">
      <SmoothScroll />
      <Intro />
      <Nav />
      <Showroom />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Contact />
    </main>
  );
}

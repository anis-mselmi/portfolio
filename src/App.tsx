import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hello } from './components/Hello';
import { Ticker } from './components/Ticker';
import { Hero } from './sections/Hero';
import { Education } from './sections/Education';
import { Experience } from './sections/Experience';
import { Projects } from './sections/Projects';
import { Hackathons } from './sections/Hackathons';
import { Footer } from './sections/Footer';

export default function App() {
  // The About window waits for the start-up greeting to clear before it zooms open.
  const [booted, setBooted] = useState(false);
  return (
    <div className="relative">
      <Hello onDone={() => setBooted(true)} />
      <Navbar />
      <Hero ready={booted} />
      <Ticker />
      <main>
        <Experience />
        <Projects />
        <Education />
        <Hackathons />
      </main>
      <Footer />
    </div>
  );
}

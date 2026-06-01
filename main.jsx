import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TrustBar from './components/TrustBar';
import Features from './components/Features';
import Footer from './components/Footer';
function App() {
  return (
    <div className="bg-zinc-950 text-white min-h-screen pt-20">
      <Navbar />
      <Hero />
      <TrustBar />
      <Features />
      <Footer />
    </div>
  );
}

export default App;
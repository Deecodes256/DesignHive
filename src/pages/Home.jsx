import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import TrustBar from "../components/TrustBar";
import Features from "../components/Features";
import Footer from "../components/Footer";
import DesignUpload from "../components/DesignUpload";
import DesignFeed from "../components/DesignFeeed";

export default function Home() {
  return (
    <div style={{
      background: "linear-gradient(160deg, #0a1628 0%, #0d2050 40%, #0a1a3a 100%)",
      color: "#fff",
      minHeight: "100vh",
      overflowX: "hidden",
    }}>
      <Navbar />
      <Hero />
      <TrustBar />
      <Features />

      <section id="upload" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "1rem 0" }}>
        <DesignUpload />
      </section>

      <section id="feed" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <DesignFeed maxItems={12} />
      </section>

      <Footer />
    </div>
  );
}
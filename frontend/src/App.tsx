import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import UploadForm from "./components/UploadForm";
import { ResultsDisplay } from "./components/ResultCard";
import Footer from "./components/Footer";
import { useLoanChecker } from "./hooks/useLoanChecker";
import type { UploadedFile } from "./types";

function App() {
  const [activeSection, setActiveSection] = useState("home");
  const { result, isLoading, error, checkLoanEligibility, reset } =
    useLoanChecker();

  // Handle scroll-based section detection
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "upload", "result"];
      const currentSection = sections.find((section) => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });

      if (currentSection) {
        setActiveSection(currentSection);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleGetStarted = () => {
    const uploadElement = document.getElementById("upload");
    if (uploadElement) {
      uploadElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveSection("upload");
  };

  const handleFileSubmit = (files: UploadedFile[]) => {
    checkLoanEligibility(files);

    // Scroll to result section after a brief delay
    setTimeout(() => {
      const resultElement = document.getElementById("result");
      if (resultElement) {
        resultElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setActiveSection("result");
    }, 500);
  };

  const handleRetry = () => {
    reset();
    const uploadElement = document.getElementById("upload");
    if (uploadElement) {
      uploadElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveSection("upload");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/20">
      <Navbar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      <main className="pt-20">
        <Hero onGetStarted={handleGetStarted} />
        <Features />
        <UploadForm onSubmit={handleFileSubmit} isLoading={isLoading} />

        {/* Result Section */}
        <section
          id="result"
          className="py-24 bg-gradient-to-b from-white to-slate-50/50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {(result || error || isLoading) && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-center mb-16"
              >
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                  Your{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Analysis Result
                  </span>
                </h2>
                {isLoading && (
                  <motion.p
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-xl text-slate-600"
                  >
                    Our AI is analyzing your documents...
                  </motion.p>
                )}
              </motion.div>
            )}

            {result && <ResultsDisplay result={result} onRetry={handleRetry} />}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default App;

"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useInView } from "framer-motion";
import { InteractiveNebulaShader } from "@/components/ui/liquid-shader";
import { FeatureSteps } from "@/components/ui/feature-section";
import { WorldMap } from "@/components/ui/world-map";
import { HyperText } from "@/components/ui/hyper-text";
import { Typewriter } from "@/components/ui/typewriter-text";
import { Navbar1 } from "@/components/ui/navbar-1";
import {
  Leaf,
  ShieldCheck,
  Building2,
  DollarSign,
} from "lucide-react";

/* ──────────────────────────────────────────────
   Animated Counter Hook
   ────────────────────────────────────────────── */
function useAnimatedCounter(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target, duration]);

  return { count, ref };
}



/* ──────────────────────────────────────────────
   Metric Card
   ────────────────────────────────────────────── */
function MetricCard({
  icon,
  value,
  suffix,
  label,
}: {
  icon: React.ReactNode;
  value: number;
  suffix: string;
  label: string;
}) {
  const { count, ref } = useAnimatedCounter(value);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="glass-card p-8 text-center group hover:border-primary/30 transition-all duration-300"
    >
      <div className="flex justify-center mb-4 text-primary group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <p className="text-4xl md:text-5xl font-bold text-foreground mb-2">
        {count.toLocaleString()}
        <span className="text-primary ml-1 text-2xl">{suffix}</span>
      </p>
      <p className="text-muted-foreground text-sm">{label}</p>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────
   How It Works Data
   ────────────────────────────────────────────── */
const howItWorksFeatures = [
  {
    step: "Step 1",
    title: "Before Image Capture",
    content:
      "NGOs photograph the polluted site before cleanup begins. GPS and timestamp metadata are captured automatically.",
    image:
      "https://images.unsplash.com/photo-1530587191325-3db32d826c18?q=80&w=2074&auto=format&fit=crop",
  },
  {
    step: "Step 2",
    title: "After Image Capture",
    content:
      "Post-cleanup photos are taken from the same vantage point, creating a verifiable before-and-after pair.",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=2070&auto=format&fit=crop",
  },
  {
    step: "Step 3",
    title: "AI Waste Detection",
    content:
      "Our YOLOv8 computer-vision model detects, classifies, and quantifies waste from the imagery in real time.",
    image:
      "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?q=80&w=2232&auto=format&fit=crop",
  },
  {
    step: "Step 4",
    title: "Metadata Verification",
    content:
      "GPS coordinates, timestamps, and image hashes are cross-verified to ensure data integrity and prevent fraud.",
    image:
      "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=2232&auto=format&fit=crop",
  },
  {
    step: "Step 5",
    title: "Smart Contract Execution",
    content:
      "Verified cleanups are recorded on-chain via Polygon, releasing CSR funds automatically through the smart contract.",
    image:
      "https://images.unsplash.com/photo-1639322537228-f710d846310a?q=80&w=2232&auto=format&fit=crop",
  },
];

/* ──────────────────────────────────────────────
   World Map Data
   ────────────────────────────────────────────── */
const cleanupLocations = [
  {
    start: { lat: 19.076, lng: 72.8777 },   // Mumbai
    end: { lat: 28.6139, lng: 77.209 },      // Delhi
  },
  {
    start: { lat: 19.076, lng: 72.8777 },   // Mumbai
    end: { lat: -1.2921, lng: 36.8219 },     // Nairobi
  },
  {
    start: { lat: 28.6139, lng: 77.209 },    // Delhi
    end: { lat: 51.5074, lng: -0.1278 },     // London
  },
  {
    start: { lat: 51.5074, lng: -0.1278 },   // London
    end: { lat: 40.7128, lng: -74.006 },     // New York
  },
  {
    start: { lat: 40.7128, lng: -74.006 },   // New York
    end: { lat: -23.5505, lng: -46.6333 },   // São Paulo
  },
  {
    start: { lat: 28.6139, lng: 77.209 },    // Delhi
    end: { lat: 35.6762, lng: 139.6503 },    // Tokyo
  },
];

/* ══════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════ */
export default function Home() {
  const router = useRouter();
  return (
    <main className="bg-background text-foreground overflow-x-hidden">
      <Navbar1 />

      {/* ── Hero ── */}
      <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
        {/* Nebula Shader Background */}
        <InteractiveNebulaShader
          disableCenterDimming
          className="!fixed inset-0 z-0"
        />

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-4 md:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="max-w-5xl mx-auto flex flex-col items-center"
          >
            {/* Small Branding / Title */}
            <HyperText
              text="CLEANCHAIN"
              className="text-primary text-8xl tracking-[0.3em] font-bold mb-6"
              duration={1000}
            />

            {/* Main Title - Big and Bold
            <HyperText
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold mb-8 tracking-tighter leading-[0.9] text-transparent bg-clip-text bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70"
            >
              Cleaning the <br className="hidden md:block" /> Planet with Proof
            </HyperText> */}

            {/* Subtitle with Typewriter effect */}
            <div className="mb-10 max-w-2xl mx-auto min-h-[4rem]">
              <Typewriter
                text={[
                  "AI-powered waste detection meets blockchain transparency.",
                  "Every cleanup verified, every impact measured.",
                  "Transparent fund release backed by proof-of-cleanup.",
                ]}
                speed={50}
                deleteSpeed={30}
                delay={2000}
                loop={true}
                className="text-xl sm:text-2xl md:text-3xl text-muted-foreground leading-relaxed font-sans"
              />
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="flex flex-col sm:flex-row gap-6 justify-center items-center mt-12 relative z-20"
            >
              <button
                onClick={() => router.push("/login")}
                className="px-10 py-5 text-lg sm:text-xl font-bold rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(46,204,113,0.3)] hover:shadow-[0_0_30px_rgba(46,204,113,0.5)] border border-primary/20 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
              >
                Start Cleanup Verification
              </button>
              <button
                onClick={() => router.push("/login")}
                className="px-10 py-5 text-lg sm:text-xl font-bold rounded-full bg-white/10 text-white backdrop-blur-md border border-white/20 hover:bg-white/20 shadow-xl transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-background"
              >
                Get Started
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Impact Metrics ── */}
      <section className="relative py-24 px-4" id="technology">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold text-center mb-16"
          >
            Proven Impact,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-300">
              On-Chain
            </span>
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              icon={<Leaf className="w-10 h-10" />}
              value={12450}
              suffix="kg"
              label="Waste Removed"
            />
            <MetricCard
              icon={<ShieldCheck className="w-10 h-10" />}
              value={2300}
              suffix=""
              label="Verified Cleanups"
            />
            <MetricCard
              icon={<Building2 className="w-10 h-10" />}
              value={120}
              suffix=""
              label="Partner NGOs"
            />
            <MetricCard
              icon={<DollarSign className="w-10 h-10" />}
              value={45000}
              suffix="$"
              label="Funds Released"
            />
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="relative py-24" id="how-it-works">
        <div className="max-w-7xl mx-auto px-4">
          <FeatureSteps
            features={howItWorksFeatures}
            title="How CleanChain Works"
            autoPlayInterval={4000}
            className="glass-card"
          />
        </div>
      </section>

      {/* ── Global Cleanup Network ── */}
      <section className="relative py-24 px-4" id="solutions">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Global{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-300">
                Cleanup Network
              </span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              CleanChain connects NGOs, corporates, and communities across the
              world for transparent, verifiable environmental impact.
            </p>
          </motion.div>

          <div className="glass-card p-4 md:p-8">
            <WorldMap dots={cleanupLocations} lineColor="#2ECC71" />
          </div>
        </div>
      </section>


      {/* ── Footer ── */}
      <footer className="border-t border-border py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/cleanchain_logo.png"
              alt="CleanChain"
              width={32}
              height={32}
            />
            <span className="text-sm text-muted-foreground">
              © 2026 CleanChain AI. Verifiably Green.
            </span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms
            </a>
            <a
              href="https://github.com/shraaaa17/CLEANCHAIN.AI"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

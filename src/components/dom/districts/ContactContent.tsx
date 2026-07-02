"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { HiEnvelope } from "react-icons/hi2";
import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import GlassPanel from "@/components/ui/GlassPanel";
import MagneticButton from "@/components/ui/MagneticButton";

const CHANNELS = [
  { icon: FaGithub, label: "GitHub", href: "https://github.com" },
  { icon: FaLinkedin, label: "LinkedIn", href: "https://linkedin.com" },
  { icon: FaXTwitter, label: "X", href: "https://x.com" },
];

export default function ContactContent() {
  const [transmitted, setTransmitted] = useState(false);

  return (
    <GlassPanel className="p-6">
      <p className="text-xs leading-relaxed text-frost-dim">
        The city listens on every frequency. Open a channel — a drone will
        carry your signal down through the clouds.
      </p>

      <div className="mt-5 flex items-center gap-3">
        <MagneticButton
          ariaLabel="Open a communication channel via email"
          onClick={() => {
            setTransmitted(true);
            window.location.href = "mailto:signal@elysium.city";
          }}
        >
          <span className="flex items-center gap-2">
            <HiEnvelope size={13} aria-hidden="true" />
            {transmitted ? "SIGNAL SENT" : "TRANSMIT"}
          </span>
        </MagneticButton>
      </div>

      <div className="mt-6 flex items-center gap-4 border-t border-frost/10 pt-5">
        {CHANNELS.map((channel, i) => (
          <motion.a
            key={channel.label}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={channel.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08 }}
            whileHover={{ y: -3, scale: 1.12 }}
            className="text-frost-dim transition-colors duration-300 hover:text-cyan"
          >
            <channel.icon size={17} />
          </motion.a>
        ))}
        <p className="ml-auto font-mono text-[9px] tracking-[0.3em] text-frost-dim/60">
          LAT 11.2KM · DRIFT STEADY
        </p>
      </div>
    </GlassPanel>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "8801894302115";
const MESSENGER_URL = "https://m.me/kickwear02"; // facebook.com/kickwear02

// Pages where a floating button would sit on top of the order form
const HIDDEN_ON = ["/checkout", "/cart"];

function MessengerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.2 5.42 3.15 7.16.16.14.26.35.27.57l.05 1.78c.02.57.6.94 1.12.71l1.98-.87c.17-.07.35-.09.52-.04.91.25 1.88.38 2.91.38 5.64 0 10-4.13 10-9.7S17.64 2 12 2Zm6 7.46-2.94 4.66c-.47.74-1.47.93-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.19-.69-.64l2.94-4.66c.47-.74 1.47-.93 2.17-.4l2.34 1.75c.21.16.5.16.72 0l3.16-2.4c.42-.32.97.19.69.64Z" />
    </svg>
  );
}

export default function FloatingContact() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Assalamu Alaikum, I want to know about a jersey.",
  )}`;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      <a
        href={MESSENGER_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on Messenger"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-[#0099ff] via-[#a033ff] to-[#ff5280] text-white shadow-lg transition-transform hover:scale-105"
      >
        <MessengerIcon className="h-6 w-6" />
      </a>

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-12 items-center gap-2 rounded-full bg-green-500 px-4 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105 md:h-14 md:px-5"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Chat with us</span>
      </a>
    </div>
  );
}
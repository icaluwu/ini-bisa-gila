"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { animate } from "animejs/animation";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!submitted || !successRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const animation = animate(successRef.current, {
      scale: [0.92, 1],
      rotate: [-1.5, 0],
      opacity: [0.65, 1],
      duration: 520,
      ease: "outBack(1.45)",
    });

    return () => {
      animation.revert();
    };
  }, [submitted]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API request delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-12 py-12 px-4 md:px-8 max-w-4xl mx-auto">
      <div data-motion="hero" className="border-b-4 border-foreground pb-4">
        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight uppercase">
          Contact <span className="text-primary">Me</span>
        </h1>
      </div>

      <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Contact Info */}
        <div data-motion-item className="md:col-span-5 flex flex-col gap-6">
          <h2 className="text-2xl font-heading font-black">Let&apos;s Build Something!</h2>
          <p className="text-md text-foreground/80 leading-relaxed">
            Have a project in mind, want to hire me, or just want to chat about technology, design, or coding? Drop a message!
          </p>

          <div className="flex flex-col gap-4 pt-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 border-2 border-foreground p-2 rounded">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-foreground/50">Email</span>
                <a href="mailto:rizdian31@gmail.com" className="text-sm font-bold hover:text-secondary">
                  rizdian31@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-secondary/10 border-2 border-foreground p-2 rounded">
                <Phone className="h-5 w-5 text-secondary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-foreground/50">WhatsApp</span>
                <span className="text-sm font-bold">+62 878-9654-2511</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-accent/20 border-2 border-foreground p-2 rounded">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-foreground/50">Location</span>
                <span className="text-sm font-bold">Indonesia</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div data-motion-item className="md:col-span-7">
          {submitted ? (
            <div ref={successRef} className="neo-card p-8 text-center flex flex-col items-center gap-4 bg-accent/15">
              <CheckCircle2 className="h-16 w-16 text-primary stroke-[2.5]" />
              <h2 className="text-3xl font-heading font-black">Message Sent!</h2>
              <p className="text-md text-foreground/80 leading-relaxed">
                Thank you for reaching out, Ical will get back to you as soon as possible.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="neo-btn-secondary px-6 py-2 text-sm mt-2"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} data-motion-card className="motion-card neo-card p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className="text-sm font-bold">Name</label>
                <input
                  type="text"
                  id="name"
                  required
                  className="neo-input w-full"
                  placeholder="Your Name"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-sm font-bold">Email</label>
                <input
                  type="email"
                  id="email"
                  required
                  className="neo-input w-full"
                  placeholder="name@example.com"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className="text-sm font-bold">Message</label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  className="neo-input w-full resize-none"
                  placeholder="Hi Ical, I'd like to talk about..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="neo-btn-primary py-3 flex items-center justify-center gap-2 mt-2"
              >
                <span>{loading ? "Sending..." : "Send Message"}</span>
                <Send className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

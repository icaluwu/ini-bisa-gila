"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { animate } from "animejs/animation";
import { createAnimatable } from "animejs/animatable";
import { onScroll } from "animejs/events";
import { createScope } from "animejs/scope";
import { stagger } from "animejs/utils";

export default function PublicMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const scope = createScope({
      root,
      defaults: { ease: "out(3)" },
      mediaQueries: {
        mobile: "(max-width: 767px)",
        finePointer: "(pointer: fine)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
    }).add((self) => {
      const reduceMotion = Boolean(self?.matches.reduceMotion);
      const mobile = Boolean(self?.matches.mobile);
      const finePointer = Boolean(self?.matches.finePointer);

      if (reduceMotion) return;

      const cleanup: Array<() => void> = [];
      const heroItems = root.querySelectorAll<HTMLElement>("[data-motion='hero']");
      if (heroItems.length) {
        animate(heroItems, {
          opacity: [0, 1],
          y: [mobile ? 14 : 28, 0],
          scale: [0.98, 1],
          delay: stagger(mobile ? 55 : 85),
          duration: mobile ? 520 : 720,
        });
      }

      root.querySelectorAll<HTMLElement>("[data-motion='reveal']").forEach((element) => {
        animate(element, {
          opacity: [0, 1],
          y: [mobile ? 18 : 34, 0],
          duration: mobile ? 500 : 680,
          autoplay: onScroll({
            target: element,
            enter: "bottom-=8% top",
            repeat: false,
          }),
        });
      });

      root.querySelectorAll<HTMLElement>("[data-motion='stagger']").forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-motion-item]");
        if (!items.length) return;

        animate(items, {
          opacity: [0, 1],
          y: [mobile ? 14 : 24, 0],
          x: group.hasAttribute("data-motion-alternate") && !mobile
            ? (_item?: unknown, index = 0) => [index % 2 === 0 ? -18 : 18, 0]
            : 0,
          scale: [0.97, 1],
          delay: stagger(mobile ? 45 : 75),
          duration: mobile ? 480 : 620,
          autoplay: onScroll({
            target: group,
            enter: "bottom-=6% top",
            repeat: false,
          }),
        });
      });

      const timeline = root.querySelector<HTMLElement>("[data-motion='timeline']");
      if (timeline) {
        animate(timeline, {
          scaleY: [0, 1],
          duration: 1_100,
          ease: "out(4)",
          autoplay: onScroll({ target: timeline, enter: "bottom top", repeat: false }),
        });
      }

      const timelineMarkers = root.querySelectorAll<HTMLElement>("[data-motion='marker']");
      if (timelineMarkers.length) {
        animate(timelineMarkers, {
          scale: [0, 1],
          rotate: ["-45deg", "0deg"],
          delay: stagger(100),
          duration: 520,
          autoplay: onScroll({
            target: timelineMarkers[0],
            enter: "bottom-=8% top",
            repeat: false,
          }),
        });
      }

      const shapes = root.querySelectorAll<HTMLElement>("[data-motion-shape]");
      if (shapes.length) {
        animate(shapes, {
          y: mobile ? [-4, 4] : [-9, 9],
          rotate: ["-4deg", "5deg"],
          delay: stagger(180),
          duration: mobile ? 2_400 : 3_200,
          loop: true,
          alternate: true,
          ease: "inOut(2)",
        });
      }

      if (finePointer && !mobile) {
        root.querySelectorAll<HTMLElement>("[data-motion-card]").forEach((card) => {
          const cardMotion = createAnimatable(card, {
            rotateX: { unit: "deg", duration: 260, ease: "out(3)" },
            rotateY: { unit: "deg", duration: 260, ease: "out(3)" },
            scale: { duration: 260, ease: "out(3)" },
          });

          const onPointerMove = (event: PointerEvent) => {
            const bounds = card.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            cardMotion.rotateX(y * -5);
            cardMotion.rotateY(x * 6);
            cardMotion.scale(1.012);
          };

          const resetCard = () => {
            cardMotion.rotateX(0);
            cardMotion.rotateY(0);
            cardMotion.scale(1);
          };

          card.addEventListener("pointermove", onPointerMove);
          card.addEventListener("pointerleave", resetCard);
          cleanup.push(() => {
            card.removeEventListener("pointermove", onPointerMove);
            card.removeEventListener("pointerleave", resetCard);
            cardMotion.revert();
          });
        });
      }

      const progress = root.querySelector<HTMLElement>("[data-motion='reading-progress']");
      const article = root.querySelector<HTMLElement>("[data-reading-article]");
      if (progress && article) {
        const progressMotion = createAnimatable(progress, {
          scaleX: { duration: 90, ease: "linear" },
        });
        const updateProgress = () => {
          const articleBounds = article.getBoundingClientRect();
          const travel = Math.max(articleBounds.height - window.innerHeight, 1);
          const completed = Math.min(Math.max(-articleBounds.top / travel, 0), 1);
          progressMotion.scaleX(completed);
        };

        updateProgress();
        window.addEventListener("scroll", updateProgress, { passive: true });
        window.addEventListener("resize", updateProgress);
        cleanup.push(() => {
          window.removeEventListener("scroll", updateProgress);
          window.removeEventListener("resize", updateProgress);
          progressMotion.revert();
        });
      }

      return () => cleanup.forEach((dispose) => dispose());
    });

    return () => scope.revert();
  }, [pathname]);

  return (
    <div ref={rootRef} className="min-h-screen flex flex-col overflow-x-clip">
      {children}
    </div>
  );
}

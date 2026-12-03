"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useLocale } from "next-intl";

const AUTOPLAY_INTERVAL = 4000;

// Localized content
const translations = {
  tr: {
    title: "Konaklamanızı Değerlendirin",
    description:
      "Konaklama deneyiminizi paylaşarak görüşlerinizle bize katkıda bulunun.",
    action: "Değerlendirin",
  },
  en: {
    title: "Review Your Stay",
    description:
      "Share your stay experience and help us improve with your feedback.",
    action: "Leave a review",
  },
  de: {
    title: "Bewerten Sie Ihren Aufenthalt",
    description:
      "Teilen Sie Ihre Erfahrungen und helfen Sie uns mit Ihrem Feedback.",
    action: "Bewertung abgeben",
  },
  ru: {
    title: "Оцените ваше пребывание",
    description:
      "Поделитесь своими впечатлениями и помогите нам стать лучше.",
    action: "Оставить отзыв",
  },
};

// Individual logo sizes
const logoSizes = {
  google: "max-h-8 sm:max-h-10 lg:max-h-11",
  booking: "max-h-14 sm:max-h-16 lg:max-h-20",
  expedia: "max-h-10 sm:max-h-12 lg:max-h-13",
  etstur: "max-h-10 sm:max-h-12 lg:max-h-14",
  airbnb: "max-h-10 sm:max-h-12 lg:max-h-16",
  tatilsepeti: "max-h-14 sm:max-h-16 lg:max-h-20",
  tatilbudur: "max-h-12 sm:max-h-14 lg:max-h-16",
  otelz: "max-h-7 sm:max-h-8 lg:max-h-10",
  enuygun: "max-h-12 sm:max-h-14 lg:max-h-18",
  setur: "max-h-10 sm:max-h-12 lg:max-h-16",
  jolly: "max-h-12 sm:max-h-14 lg:max-h-16",
  sorgulamax: "max-h-12 sm:max-h-14 lg:max-h-16",
};

const defaultLogoSize =
  "max-h-14 sm:max-h-16 lg:max-h-[72px]";

export default function OTAReviewChannels({
  platforms = [],
  eyebrow,
  className = "",
}) {
  const locale = useLocale();
  const content = translations[locale] || translations.tr;

  const sliderRef = useRef(null);
  const groupRef = useRef(null);
  const groupWidthRef = useRef(0);
  const scrollTimeoutRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [sideCopies, setSideCopies] = useState(2);

  const dragRef = useRef({
    isDown: false,
    hasMoved: false,
    lastX: 0,
    pointerId: null,
  });

  const totalCopies = sideCopies * 2 + 1;

  // Initialize the infinite slider
  useLayoutEffect(() => {
    const slider = sliderRef.current;
    const group = groupRef.current;

    if (!slider || !group) return;

    function initializeSlider() {
      const groupWidth = group.getBoundingClientRect().width;

      if (!groupWidth) return;

      groupWidthRef.current = groupWidth;

      const requiredCopies = Math.max(
        2,
        Math.ceil(slider.clientWidth / groupWidth) + 1,
      );

      if (requiredCopies !== sideCopies) {
        setSideCopies(requiredCopies);
        return;
      }

      slider.scrollLeft = groupWidth * sideCopies;
    }

    initializeSlider();

    const observer = new ResizeObserver(initializeSlider);

    observer.observe(slider);
    observer.observe(group);

    return () => {
      observer.disconnect();
      window.clearTimeout(scrollTimeoutRef.current);
    };
  }, [platforms.length, sideCopies]);

  // Automatically scroll every 4 seconds
  useEffect(() => {
    if (
      isDragging ||
      isHovered ||
      isTouching ||
      isFocused ||
      platforms.length <= 1
    ) {
      return;
    }

    const slider = sliderRef.current;
    const group = groupRef.current;

    if (!slider || !group) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const interval = window.setInterval(() => {
      if (
        document.hidden ||
        reducedMotion.matches ||
        dragRef.current.isDown
      ) {
        return;
      }

      const card = group.firstElementChild;

      if (!card) return;

      const cardWidth = card.getBoundingClientRect().width;

      const gap =
        parseFloat(
          window.getComputedStyle(group).columnGap,
        ) || 0;

      slider.scrollBy({
        left: cardWidth + gap,
        behavior: "smooth",
      });
    }, AUTOPLAY_INTERVAL);

    return () => window.clearInterval(interval);
  }, [
    isDragging,
    isHovered,
    isTouching,
    isFocused,
    platforms.length,
    sideCopies,
  ]);

  // Keep the slider inside the central loop
  function normalizeScroll() {
    const slider = sliderRef.current;
    const groupWidth = groupWidthRef.current;

    if (!slider || !groupWidth) return;

    const start = groupWidth * sideCopies;
    const end = start + groupWidth;

    if (
      slider.scrollLeft < start ||
      slider.scrollLeft >= end
    ) {
      const offset =
        ((slider.scrollLeft - start) % groupWidth +
          groupWidth) %
        groupWidth;

      slider.scrollLeft = start + offset;
    }
  }

  // Normalize after smooth or native scrolling ends
  function handleScroll() {
    window.clearTimeout(scrollTimeoutRef.current);

    if (dragRef.current.isDown) return;

    scrollTimeoutRef.current = window.setTimeout(() => {
      if (!dragRef.current.isDown) {
        normalizeScroll();
      }
    }, 160);
  }

  // Mouse drag start
  function handlePointerDown(event) {
    dragRef.current.hasMoved = false;

    if (
      event.pointerType !== "mouse" ||
      event.button !== 0
    ) {
      return;
    }

    window.clearTimeout(scrollTimeoutRef.current);

    dragRef.current = {
      isDown: true,
      hasMoved: false,
      lastX: event.clientX,
      pointerId: event.pointerId,
    };
  }

  // Mouse drag movement
  function handlePointerMove(event) {
    const slider = sliderRef.current;
    const drag = dragRef.current;

    if (
      !slider ||
      !drag.isDown ||
      drag.pointerId !== event.pointerId
    ) {
      return;
    }

    const distance = event.clientX - drag.lastX;

    if (!drag.hasMoved && Math.abs(distance) > 5) {
      drag.hasMoved = true;

      setIsDragging(true);

      slider.setPointerCapture(event.pointerId);
    }

    if (drag.hasMoved) {
      event.preventDefault();

      slider.scrollLeft -= distance;
      drag.lastX = event.clientX;

      normalizeScroll();
    }
  }

  // Mouse drag end
  function handlePointerUp(event) {
    const slider = sliderRef.current;

    if (dragRef.current.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current.isDown = false;
    dragRef.current.pointerId = null;

    setIsDragging(false);

    if (slider?.hasPointerCapture(event.pointerId)) {
      slider.releasePointerCapture(event.pointerId);
    }

    normalizeScroll();
  }

  function handlePointerLeave() {
    if (!dragRef.current.hasMoved) {
      dragRef.current.isDown = false;
      dragRef.current.pointerId = null;

      setIsDragging(false);
    }
  }

  // Prevent opening a platform while dragging
  function handleClickCapture(event) {
    if (
      dragRef.current.hasMoved &&
      event.detail !== 0
    ) {
      event.preventDefault();
      event.stopPropagation();

      dragRef.current.hasMoved = false;
    }
  }

  if (!platforms.length) return null;

  return (
    <section
      aria-label={content.title}
      className={`
        overflow-hidden bg-[#f7f5f0]
        py-8 text-[#19334F]
        sm:py-10 lg:py-12
        ${className}
      `}
    >
      {/* Section heading */}
      <div className="mx-auto mb-8 max-w-3xl px-5 text-center sm:mb-12">
        {eyebrow && (
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-[#8b7352] sm:text-xs">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-3 font-display text-3xl font-medium leading-tight sm:text-4xl lg:text-5xl">
          {content.title}
        </h2>

        <span
          aria-hidden="true"
          className="mx-auto mt-5 block h-px w-12 bg-[#b69d79]"
        />

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#657387] sm:text-base">
          {content.description}
        </p>
      </div>

      {/* Infinite review slider */}
      <div className="mx-auto max-w-[1650px] px-5 sm:px-8">
        <div
          ref={sliderRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsTouching(true)}
          onTouchEnd={() => setIsTouching(false)}
          onTouchCancel={() => setIsTouching(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget,
              )
            ) {
              setIsFocused(false);
            }
          }}
          onScroll={handleScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onClickCapture={handleClickCapture}
          onDragStart={(event) => event.preventDefault()}
          className={`
            w-full select-none overflow-x-auto
            overflow-y-hidden overscroll-x-none
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
            ${
              isDragging
                ? "cursor-grabbing"
                : "cursor-grab"
            }
          `}
        >
          <div className="flex w-max py-2">
            {Array.from(
              { length: totalCopies },
              (_, copyIndex) => {
                const isOriginal =
                  copyIndex === sideCopies;

                return (
                  <ul
                    key={copyIndex}
                    ref={
                      isOriginal
                        ? groupRef
                        : undefined
                    }
                    aria-hidden={!isOriginal || undefined}
                    className="
                      flex shrink-0 items-center
                      gap-4 pr-4
                      sm:gap-6 sm:pr-6
                      lg:gap-8 lg:pr-8
                    "
                  >
                    {platforms.map((platform) => (
                      <li
                        key={platform.id}
                        className="
                          w-[145px] shrink-0
                          sm:w-[175px]
                          lg:w-[200px]
                        "
                      >
                        <a
                          href={
                            platform.reviewHref ||
                            platform.href
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          draggable={false}
                          tabIndex={isOriginal ? 0 : -1}
                          aria-label={`${platform.name} — ${content.action}`}
                          className="
                            group flex w-full
                            cursor-inherit flex-col
                            items-center justify-center
                            px-3
                            focus-visible:outline-2
                            focus-visible:outline-offset-[-2px]
                            focus-visible:outline-[#19334F]
                          "
                        >
                          {/* Platform logo */}
                          <span
                            className="
                              flex h-[65px] w-full
  items-center justify-center
  sm:h-[80px]
  lg:h-[90px]
                            "
                          >
                            <Image
                              src={platform.logo}
                              alt=""
                              width={platform.logoWidth}
                              height={platform.logoHeight}
                              draggable={false}
                              unoptimized
                              className={`
                                pointer-events-none
                                h-auto w-auto max-w-full
                                object-contain
                                transition-transform
                                duration-300
                                group-hover:scale-110
                                motion-reduce:transform-none
                                motion-reduce:transition-none
                                ${
                                  logoSizes[platform.id] ||
                                  defaultLogoSize
                                }
                              `}
                            />
                          </span>

                          {/* Review action */}
                          <span
                            className="
                              mt-0 flex min-h-6
                              items-center justify-center
                              gap-1.5 text-center
                              text-xs font-medium
                              text-[#657387]
                              transition-colors
                              group-hover:text-[#19334F]
                              sm:text-sm
                            "
                          >
                            {content.action}

                            <ArrowUpRight
                              aria-hidden="true"
                              strokeWidth={1.5}
                              className="
                                h-3.5 w-3.5 shrink-0
                                text-[#b69d79]
                                transition-transform
                                duration-300
                                group-hover:-translate-y-0.5
                                group-hover:translate-x-0.5
                                motion-reduce:transform-none
                              "
                            />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                );
              },
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
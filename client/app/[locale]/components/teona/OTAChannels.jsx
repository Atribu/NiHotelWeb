"use client";

import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useLocale } from "next-intl";

const logoSizes = {
  google: "h-[32px] sm:h-[36px] lg:h-[40px]",
  booking: "h-[56px] sm:h-[64px] lg:h-[80px]",
  expedia: "h-[36px] sm:h-[40px] lg:h-[40px]",
  etstur: "h-[40px] sm:h-[44px] lg:h-[48px]",
  airbnb: "h-[40px] sm:h-[44px] lg:h-[44px]",
  tatilsepeti: "h-[48px] sm:h-[52px] lg:h-[52px]",
  tatilbudur: "h-[48px] sm:h-[52px] lg:h-[56px]",
  otelz: "h-[24px] sm:h-[28px] lg:h-[32px]",
  enuygun: "h-[28px] sm:h-[36px] lg:h-[36px]",
  setur: "h-[28px] sm:h-[32px] lg:h-[36px]",
  jolly: "h-[48px] sm:h-[52px] lg:h-[56px]",
  sorgulamax: "h-[48px] sm:h-[56px] lg:h-[64px]",
};

const defaultLogoSize =
  "h-[56px] sm:h-[64px] lg:h-[72px]";

export default function OTAChannels({
  platforms = [],
  eyebrow,
  className = "",
}) {
  const locale = useLocale();

const titles = {
  tr: "Rezervasyon Platformlarımız",
  en: "Our Booking Platforms",
  de: "Unsere Buchungsplattformen",
  ru: "Наши платформы бронирования",
};

  const title = titles[locale] || titles.tr;

  const sliderRef = useRef(null);
  const groupRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
const [isTouching, setIsTouching] = useState(false);
const [isFocused, setIsFocused] = useState(false);
  const [sideCopies, setSideCopies] = useState(2);

  const groupWidthRef = useRef(0);

  const dragRef = useRef({
    isDown: false,
    hasMoved: false,
    lastX: 0,
    pointerId: null,
  });

  const totalCopies = sideCopies * 2 + 1;

  // Calculate the required number of platform copies.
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

    return () => observer.disconnect();
  }, [platforms.length, sideCopies]);

  // Automatically scroll to the next platform every 4 seconds.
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
    if (document.hidden || reducedMotion.matches) return;

    const card = group.firstElementChild;

    if (!card) return;

    const cardWidth = card.getBoundingClientRect().width;
    const gap = parseFloat(
      window.getComputedStyle(group).columnGap,
    ) || 0;

    slider.scrollBy({
      left: cardWidth + gap,
      behavior: "smooth",
    });
  }, 3000);

  return () => window.clearInterval(interval);
}, [
  isDragging,
  isHovered,
  isTouching,
  isFocused,
  platforms.length,
  sideCopies,
]);

  // Keep the slider inside the central loop.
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

  // Mouse drag
  function handlePointerDown(event) {
    if (
      event.pointerType !== "mouse" ||
      event.button !== 0
    ) {
      return;
    }

    dragRef.current = {
      isDown: true,
      hasMoved: false,
      lastX: event.clientX,
      pointerId: event.pointerId,
    };
  }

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
  }

  function handlePointerLeave() {
    if (!dragRef.current.hasMoved) {
      dragRef.current.isDown = false;
      dragRef.current.pointerId = null;

      setIsDragging(false);
    }
  }

  // Prevent opening a link while dragging.
  function handleClickCapture(event) {
    if (dragRef.current.hasMoved && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();

      dragRef.current.hasMoved = false;
    }
  }

  if (!platforms.length) return null;

  

  return (
  <section
    aria-label={title}
    className={`overflow-hidden bg-[#f7f5f0] py-12 text-[#19334F] sm:py-16 lg:py-20 ${className}`}
  >
    {/* Section heading */}
    <div className="mx-auto mb-4 max-w-3xl px-5 text-center sm:mb-8">
      {eyebrow && (
        <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-[#8b7352] sm:text-xs">
          {eyebrow}
        </p>
      )}

      <h2 className="mt-3 font-display text-3xl font-medium leading-tight sm:text-4xl lg:text-5xl">
        {title}
      </h2>

      <span
        aria-hidden="true"
        className="mx-auto mt-5 block h-px w-12 bg-[#b69d79]"
      />
    </div>

      {/* Infinite OTA slider */}
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
        <div
  ref={sliderRef}
  onMouseEnter={() => setIsHovered(true)}
  onMouseLeave={() => setIsHovered(false)}
  onTouchStart={() => setIsTouching(true)}
  onTouchEnd={() => setIsTouching(false)}
  onTouchCancel={() => setIsTouching(false)}
  onFocusCapture={() => setIsFocused(true)}
  onBlurCapture={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  }}
  onScroll={normalizeScroll}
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
    ${isDragging ? "cursor-grabbing" : "cursor-grab"}
  `}
>
          <div className="flex w-max py-4">
            {Array.from(
              { length: totalCopies },
              (_, copyIndex) => {
                const isOriginal = copyIndex === sideCopies;

                return (
                  <ul
                    key={copyIndex}
                    ref={isOriginal ? groupRef : undefined}
                    aria-hidden={!isOriginal || undefined}
                    className="flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 lg:gap-10 lg:pr-8"
                  >
                  {platforms.map((platform) => (
  <li
    key={platform.id}
    className="w-[145px] shrink-0 sm:w-[175px] lg:w-[190px]"
  >
    <a
      href={platform.href}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      tabIndex={isOriginal ? 0 : -1}
      aria-label={platform.name}
      className="
        group flex h-[85px] w-full
        cursor-inherit items-center
        justify-center
        px-3 py-3
        focus-visible:outline-2
        focus-visible:outline-offset-[-2px]
        focus-visible:outline-[#19334F]
        sm:h-[100px]
        lg:h-[110px]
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
    transition-transform duration-300
    group-hover:scale-110
    motion-reduce:transform-none
    motion-reduce:transition-none
    ${logoSizes[platform.id] || defaultLogoSize}
  `}
/>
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
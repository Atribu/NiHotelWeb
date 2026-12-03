"use client";

import Image from "next/image";
import {
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useLocale } from "next-intl";

export default function OTAChannels({
  platforms = [],
  eyebrow,
  className = "",
}) {
  const locale = useLocale();

const titles = {
  tr: "Bizi Online Keşfedin",
  en: "Discover Us Online",
  de: "Entdecken Sie uns online",
  ru: "Откройте для себя наш отель онлайн",
};

  const title = titles[locale] || titles.tr;

  const sliderRef = useRef(null);
  const groupRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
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
    <div className="mx-auto mb-8 max-w-3xl px-5 text-center sm:mb-12">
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
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div
          ref={sliderRef}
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
                    className="flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 lg:gap-8 lg:pr-8"
                  >
                    {platforms.map((platform) => (
                      <li
                        key={platform.id}
                        className="w-[145px] shrink-0 sm:w-[175px] lg:w-[200px]"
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
                            justify-center border
                            border-[#dec7a6] bg-white
                            px-6 py-4
                            transition-all duration-300
                            hover:border-[#b69d79]
                            hover:shadow-[0_6px_20px_#10273d0d]
                            focus-visible:outline-2
                            focus-visible:outline-offset-[-2px]
                            focus-visible:outline-[#19334F]
                            motion-reduce:transition-none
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
                            className="
                              pointer-events-none
                              h-auto max-h-10 w-auto
                              max-w-full object-contain
                              transition-transform duration-300
                              group-hover:scale-105
                              motion-reduce:transform-none
                              motion-reduce:transition-none
                              sm:max-h-12
                            "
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
"use client";

import Link from "next/link";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";

import styles from "./homepage-hero.module.css";


// ==================================================
// MCTELL CUSTOMS
// PREMIUM ANIMATED HOMEPAGE HERO
// ==================================================

const MOTION_QUERY =
  "(prefers-reduced-motion: reduce)";

const ROTATION_INTERVAL = 6000;

const SWIPE_THRESHOLD = 48;


// ==================================================
// REDUCED-MOTION PREFERENCE
// ==================================================

function subscribeToMotionPreference(callback) {
  const mediaQuery =
    window.matchMedia(MOTION_QUERY);

  mediaQuery.addEventListener(
    "change",
    callback
  );

  return () => {
    mediaQuery.removeEventListener(
      "change",
      callback
    );
  };
}

function getMotionPreference() {
  return window.matchMedia(
    MOTION_QUERY
  ).matches;
}

function getServerMotionPreference() {
  return true;
}


// ==================================================
// MAIN HOMEPAGE HERO
// ==================================================

export default function HomepageHero({
  slides = [],
}) {
  const [activeIndex, setActiveIndex] =
    useState(0);

  const [isPaused, setIsPaused] =
    useState(false);

  const [isHovered, setIsHovered] =
    useState(false);

  const [hasFocus, setHasFocus] =
    useState(false);

  const [isTouching, setIsTouching] =
    useState(false);


  const touchStartRef =
    useRef(null);

  const suppressClickUntilRef =
    useRef(0);


  const prefersReducedMotion =
    useSyncExternalStore(
      subscribeToMotionPreference,
      getMotionPreference,
      getServerMotionPreference
    );


  const slideCount =
    slides.length;

  const hasProducts =
    slideCount > 0;

  const hasMultipleSlides =
    slideCount > 1;

  const currentIndex =
    activeIndex % Math.max(slideCount, 1);

  const activeSlide =
    slides[currentIndex];


  // Floating motion is available even when
  // only one product has been published.

  const canAnimate =
    hasProducts &&
    !isPaused &&
    !isHovered &&
    !hasFocus &&
    !isTouching &&
    !prefersReducedMotion;


  const canRotate =
    hasMultipleSlides &&
    canAnimate;


// ==================================================
// AUTOMATIC CAROUSEL ROTATION
// ==================================================

  useEffect(() => {
    if (!canRotate) {
      return;
    }

    const interval = window.setInterval(
      () => {

        setActiveIndex(
          (previousIndex) =>
            (previousIndex + 1) % slideCount
        );

      },

      ROTATION_INTERVAL
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [canRotate, slideCount]);


// ==================================================
// MANUAL NAVIGATION
// ==================================================

  function showNextSlide() {
    if (!hasMultipleSlides) {
      return;
    }

    setIsPaused(true);

    setActiveIndex(
      (previousIndex) =>
        (previousIndex + 1) % slideCount
    );
  }


  function showPreviousSlide() {
    if (!hasMultipleSlides) {
      return;
    }

    setIsPaused(true);

    setActiveIndex(
      (previousIndex) =>
        (previousIndex - 1 + slideCount) %
        slideCount
    );
  }


  function selectSlide(index) {
    setIsPaused(true);

    setActiveIndex(index);
  }


  function togglePlayback() {
    setIsPaused(
      (previousValue) => !previousValue
    );
  }


// ==================================================
// MOBILE SWIPE NAVIGATION
// ==================================================

  function handleTouchStart(event) {
    if (
      !hasMultipleSlides ||
      event.touches.length !== 1
    ) {
      touchStartRef.current = null;

      setIsTouching(false);

      return;
    }

    suppressClickUntilRef.current = 0;

    const touch =
      event.touches[0];

    touchStartRef.current = {
      x: touch.clientX,

      y: touch.clientY,
    };

    setIsTouching(true);
  }


  function handleTouchEnd(event) {
    const start =
      touchStartRef.current;

    touchStartRef.current = null;

    setIsTouching(false);

    if (
      !start ||
      !hasMultipleSlides ||
      event.touches.length !== 0
    ) {
      return;
    }

    const touch =
      event.changedTouches[0];

    if (!touch) {
      return;
    }

    const horizontalDistance =
      touch.clientX - start.x;

    const verticalDistance =
      touch.clientY - start.y;


    const isHorizontalSwipe =
      Math.abs(horizontalDistance) >=
        SWIPE_THRESHOLD &&

      Math.abs(horizontalDistance) >
        Math.abs(verticalDistance) * 1.25;


    if (!isHorizontalSwipe) {
      return;
    }


    // Prevent a completed swipe from
    // accidentally opening the product.

    suppressClickUntilRef.current =
      Date.now() + 400;


    if (horizontalDistance < 0) {

      showNextSlide();

    } else {

      showPreviousSlide();

    }
  }


  function handleTouchCancel() {
    touchStartRef.current = null;

    setIsTouching(false);
  }


  function handleSlideClickCapture(event) {
    const shouldSuppress =
      event.detail !== 0 &&
      Date.now() <
        suppressClickUntilRef.current;

    if (shouldSuppress) {
      event.preventDefault();

      event.stopPropagation();

      suppressClickUntilRef.current = 0;
    }
  }


// ==================================================
// HERO PRESENTATION
// ==================================================

  return (
    <section
      aria-label="Homepage product showcase"
      aria-roledescription={
        hasMultipleSlides
          ? "carousel"
          : undefined
      }
      className="mc-container pt-5 sm:pt-7"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setHasFocus(false);
        }
      }}
    >

      <div
        className={[
          "relative isolate grid overflow-hidden",

          "rounded-[1.75rem] bg-[#10243A]",

          "sm:rounded-[2rem]",

          hasProducts

            ? "lg:grid-cols-[1.1fr_0.9fr]"

            : "min-h-[420px]",
        ].join(" ")}
      >

        {/* Decorative background */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-48 -top-56 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#143E65] opacity-60"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-56 -right-44 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#FF6B00] opacity-10"
        />


        {/* Hero information */}

        <div className="relative z-10 flex min-w-0 flex-col justify-center px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20 xl:px-16">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFAA70] sm:text-sm">

            Retail & Wholesale

          </p>


          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">

            Discover more.

            <span className="mt-1 block text-[#FF934D]">

              Shop smarter.

            </span>

          </h1>


          <p className="mt-6 max-w-lg text-base leading-7 text-slate-200 sm:text-lg">

            Explore our products and discover
            convenient retail and wholesale
            purchasing options for your home
            and business.

          </p>


          <div className="mt-8 flex flex-wrap gap-3">

            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#FF934D] px-6 py-3 text-sm font-bold text-[#10243A] transition-colors hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >

              Shop now

              <ArrowRight
                size={19}
                aria-hidden="true"
              />

            </Link>


            <Link
              href={
                hasProducts
                  ? activeSlide.href
                  : "/contact"
              }
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >

              {
                hasProducts
                  ? "View product"
                  : "Contact our team"
              }

            </Link>

          </div>

        </div>


        {/* Live product showcase */}

        {hasProducts && (

          <div className="relative isolate flex min-w-0 flex-col items-center justify-center overflow-hidden bg-[#F0EAE1] px-5 py-8 sm:px-10 lg:min-h-[540px]">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60"
            />


            <p className="mb-5 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#914000]">

              Product showcase

            </p>


            {/* Animated product photography */}

            <div
              key={activeSlide.id}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchCancel}
              onClickCapture={handleSlideClickCapture}
              className={[
                styles.slideEntrance,

                styles.swipeArea,

                styles.floatingArtwork,

                "relative w-full max-w-[320px]",

                "sm:max-w-[350px]",

                canAnimate

                  ? ""

                  : styles.motionPaused,
              ].join(" ")}
            >

              {activeSlide.content}

            </div>


            {/* Accessible active-slide announcement */}

            <p
              className="sr-only"
              aria-live={
                canRotate
                  ? "off"
                  : "polite"
              }
            >

              {activeSlide.name}

              {hasMultipleSlides &&
                `, product ${currentIndex + 1} of ${slideCount}`}

            </p>


            {/* Carousel and motion controls */}

            {(hasMultipleSlides ||
              !prefersReducedMotion) && (

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">

                {hasMultipleSlides && (

                  <>

                    <button
                      type="button"
                      onClick={showPreviousSlide}
                      aria-label="Previous product"
                      className={styles.controlButton}
                    >

                      <ChevronLeft
                        size={21}
                        aria-hidden="true"
                      />

                    </button>


                    {/* Product selection dots */}

                    <div
                      className="flex items-center gap-1"
                      aria-label="Choose product"
                    >

                      {slides.map((slide, index) => (

                        <button
                          key={slide.id}
                          type="button"
                          aria-label={`Show ${slide.name}`}
                          aria-current={
                            currentIndex === index
                              ? "true"
                              : undefined
                          }
                          onClick={() => selectSlide(index)}
                          className="flex h-11 w-7 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-[#10243A]"
                        >

                          <span
                            aria-hidden="true"
                            className={[
                              "h-2.5 rounded-full",

                              "motion-safe:transition-all",

                              currentIndex === index

                                ? "w-6 bg-[#B94700]"

                                : "w-2.5 bg-slate-400",
                            ].join(" ")}
                          />

                        </button>

                      ))}

                    </div>


                    <button
                      type="button"
                      onClick={showNextSlide}
                      aria-label="Next product"
                      className={styles.controlButton}
                    >

                      <ChevronRight
                        size={21}
                        aria-hidden="true"
                      />

                    </button>

                  </>

                )}


                {/* Pause or resume all motion */}

                {!prefersReducedMotion && (

                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={
                      isPaused

                        ? "Play product animation"

                        : "Pause product animation"
                    }
                    title={
                      isPaused

                        ? "Play product animation"

                        : "Pause product animation"
                    }
                    className={styles.controlButton}
                  >

                    {isPaused ? (

                      <Play
                        size={19}
                        aria-hidden="true"
                      />

                    ) : (

                      <Pause
                        size={19}
                        aria-hidden="true"
                      />

                    )}

                  </button>

                )}

              </div>

            )}

          </div>

        )}

      </div>

    </section>
  );
}
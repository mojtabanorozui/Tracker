"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const slides = [
  {
    title: "Do you want to improve your life?",
    description:
      "Small changes. Better habits. A stronger version of yourself. Your journey starts with taking responsibility for your daily actions.",
    icon: "✦",
  },
  {
    title: "Take control of your time.",
    description:
      "Your time is valuable. Understand how you spend it, reduce distractions, and focus on the things that actually matter.",
    icon: "◷",
  },
  {
    title: "Become the person you want to be.",
    description:
      "Set goals, build discipline, complete your tasks, and track your progress. Every day is another opportunity to improve.",
    icon: "♛",
  },
];

const tourSteps = [
  {
    href: "/",
    title: "Your Dashboard",
    description:
      "This is your daily control center. Here you can see your completed tasks, current goals, XP, streaks, and daily activity. Open this page whenever you want to check how your day is going.",
  },
  {
    href: "/tasks",
    title: "Manage Your Tasks",
    description:
      "Add everything you need to get done today. Create tasks, mark them as completed, and track your daily progress. Write down what needs to be done and work through your list.",
  },
  {
    href: "/goals",
    title: "Build Your Future",
    description:
      "Goals are bigger than daily tasks. Want to learn programming, get a job, or reach a fitness target? Create a goal, set a deadline, and track your progress toward it.",
  },
  {
    href: "/screen-time",
    title: "Control Your Screen Time",
    description:
      "Track how much time you spend on apps like YouTube, Instagram, and Telegram. Enter your usage and compare it with your daily limits. Find out where your time actually goes.",
  },
  {
    href: "/reports",
    title: "Understand Your Progress",
    description:
      "Review your productivity, completed tasks, screen time, and habits. Compare your daily and weekly performance to understand what's improving and what needs attention.",
  },
  {
    href: "/nofap",
    title: "Track Your Discipline",
    description:
      "Track your NoFap streak, celebrate milestones, and follow your rank progression from NOOB to GOD. Use your milestones to recognize your consistency and progress.",
  },
];

type Rect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const spring = {
  type: "spring" as const,
  stiffness: 120,
  damping: 22,
  mass: 0.8,
};

export default function Onboarding() {
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<"welcome" | "slides" | "tour">("welcome");
  const [slide, setSlide] = useState(0);
  const [tourStep, setTourStep] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [cardPosition, setCardPosition] = useState({
    top: 0,
    left: 0,
  });

  useEffect(() => {
    let active = true;

    async function checkOnboarding() {
      const { data, error } = await supabase.auth.getUser();

      if (!active || error || !data.user) return;

      const key = `daytrack_onboarding_completed_${data.user.id}`;

      if (localStorage.getItem(key) !== "true") {
        setVisible(true);
      }
    }

    checkOnboarding();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!visible || stage !== "tour") return;

    const current = tourSteps[tourStep];

    const updatePosition = () => {
      const target = document.querySelector(
        `a[href="${current.href}"]`,
      ) as HTMLElement | null;

      if (!target) {
        setTargetRect(null);
        return;
      }

      const rect = target.getBoundingClientRect();

      setTargetRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });

      setCardPosition({
        top: Math.max(20, Math.min(window.innerHeight - 270, rect.top)),
        left: Math.min(window.innerWidth - 490, Math.max(20, rect.right + 35)),
      });
    };

    const target = document.querySelector(
      `a[href="${current.href}"]`,
    ) as HTMLElement | null;

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }

    const timeout = window.setTimeout(updatePosition, 300);

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [visible, stage, tourStep]);

  async function finishOnboarding() {
    const { data } = await supabase.auth.getUser();

    if (data.user) {
      localStorage.setItem(
        `daytrack_onboarding_completed_${data.user.id}`,
        "true",
      );
    }

    setVisible(false);
  }

  if (!visible) return null;

  const buttonStyle = {
    background: "linear-gradient(135deg, #9333ea, #6d28d9)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    padding: "13px 25px",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
  } as const;

  const currentTour = tourSteps[tourStep];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            color: "white",
            fontFamily: "inherit",
            pointerEvents: "none",
          }}
        >
          {/* WELCOME */}
          {stage === "welcome" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "absolute",
                inset: 0,
                background: "#080514",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                pointerEvents: "auto",
                padding: 24,
              }}
            >
              <div>
                <motion.p
                  initial={{ opacity: 0, letterSpacing: "15px" }}
                  animate={{ opacity: 1, letterSpacing: "7px" }}
                  transition={{ duration: 1.5 }}
                  style={{
                    color: "#c084fc",
                    fontSize: 13,
                    marginBottom: 25,
                  }}
                >
                  YOUR JOURNEY STARTS HERE
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 35, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  style={{
                    fontSize: "clamp(42px, 8vw, 82px)",
                    fontWeight: 900,
                    margin: 0,
                    background:
                      "linear-gradient(90deg, #c084fc, #9333ea, #e9d5ff)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    textShadow: "0 0 50px rgba(147,51,234,0.2)",
                  }}
                >
                  Welcome to DayTrack
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7, duration: 1 }}
                  style={{
                    color: "#a1a1aa",
                    fontSize: 18,
                    marginTop: 25,
                  }}
                >
                  Your time. Your goals. Your life.
                </motion.p>

                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.3 }}
                  style={{ ...buttonStyle, marginTop: 35 }}
                  onClick={() => setStage("slides")}
                >
                  Let's begin →
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* INTRO SLIDES */}
          {stage === "slides" && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "#080514",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
                pointerEvents: "auto",
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide}
                  initial={{ opacity: 0, y: 25, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
                  transition={{ duration: 0.55 }}
                  style={{
                    maxWidth: 550,
                    width: "100%",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 65,
                      color: "#c084fc",
                      marginBottom: 25,
                    }}
                  >
                    {slides[slide].icon}
                  </div>

                  <p
                    style={{
                      color: "#a78bfa",
                      fontSize: 12,
                      letterSpacing: 4,
                    }}
                  >
                    DAYTRACK · {slide + 1}/3
                  </p>

                  <h2
                    style={{
                      fontSize: "clamp(28px, 5vw, 42px)",
                      margin: "20px 0",
                    }}
                  >
                    {slides[slide].title}
                  </h2>

                  <p
                    style={{
                      color: "#a1a1aa",
                      fontSize: 17,
                      lineHeight: 1.8,
                    }}
                  >
                    {slides[slide].description}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      gap: 9,
                      margin: "35px 0",
                    }}
                  >
                    {slides.map((_, index) => (
                      <motion.div
                        key={index}
                        animate={{
                          width: slide === index ? 28 : 8,
                          background: slide === index ? "#a855f7" : "#3f3f46",
                        }}
                        style={{
                          height: 8,
                          borderRadius: 10,
                        }}
                      />
                    ))}
                  </div>

                  <button
                    style={buttonStyle}
                    onClick={() => {
                      if (slide < slides.length - 1) {
                        setSlide(slide + 1);
                      } else {
                        setStage("tour");
                      }
                    }}
                  >
                    {slide === slides.length - 1
                      ? "Explore DayTrack →"
                      : "Next →"}
                  </button>

                  <div>
                    <button
                      onClick={() => setStage("tour")}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#71717a",
                        marginTop: 20,
                        cursor: "pointer",
                      }}
                    >
                      Skip introduction
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* GUIDED TOUR */}
          {stage === "tour" && (
            <>
              {/* Dark background */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(8,5,20,0.72)",
                  pointerEvents: "none",
                }}
              />

              {/* Animated spotlight */}
              {targetRect && (
                <motion.div
                  initial={false}
                  animate={{
                    top: targetRect.top - 6,
                    left: targetRect.left - 6,
                    width: targetRect.width + 12,
                    height: targetRect.height + 12,
                  }}
                  transition={spring}
                  style={{
                    position: "fixed",
                    zIndex: 2,
                    border: "2px solid #c084fc",
                    borderRadius: 12,
                    background: "rgba(147,51,234,0.08)",
                    boxShadow:
                      "0 0 15px #9333ea, 0 0 40px rgba(147,51,234,0.4)",
                    pointerEvents: "none",
                  }}
                />
              )}

              {/* Explanation card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  top: cardPosition.top,
                  left: cardPosition.left,
                }}
                transition={spring}
                style={{
                  position: "fixed",
                  width: "min(440px, calc(100vw - 40px))",
                  padding: 28,
                  border: "1px solid rgba(168,85,247,0.4)",
                  borderRadius: 20,
                  background: "#181026",
                  boxShadow: "0 20px 80px rgba(0,0,0,0.65)",
                  zIndex: 5,
                  pointerEvents: "auto",
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tourStep}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p
                      style={{
                        color: "#c084fc",
                        fontSize: 12,
                        letterSpacing: 3,
                        marginBottom: 14,
                      }}
                    >
                      GETTING STARTED · {tourStep + 1}/{tourSteps.length}
                    </p>

                    <h2
                      style={{
                        fontSize: 26,
                        margin: "0 0 12px",
                      }}
                    >
                      {currentTour.title}
                    </h2>

                    <p
                      style={{
                        color: "#c4c4cc",
                        lineHeight: 1.8,
                        fontSize: 15,
                        margin: "0 0 25px",
                      }}
                    >
                      {currentTour.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <button
                    onClick={finishOnboarding}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#a1a1aa",
                      cursor: "pointer",
                    }}
                  >
                    Skip tour
                  </button>

                  <div style={{ display: "flex", gap: 10 }}>
                    {tourStep > 0 && (
                      <button
                        style={{
                          ...buttonStyle,
                          background: "#30213f",
                        }}
                        onClick={() => setTourStep(tourStep - 1)}
                      >
                        Back
                      </button>
                    )}

                    <button
                      style={buttonStyle}
                      onClick={() => {
                        if (tourStep < tourSteps.length - 1) {
                          setTourStep(tourStep + 1);
                        } else {
                          finishOnboarding();
                        }
                      }}
                    >
                      {tourStep === tourSteps.length - 1
                        ? "Finish ✓"
                        : "Next →"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

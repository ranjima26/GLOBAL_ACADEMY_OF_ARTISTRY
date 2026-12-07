"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  FloatingObjectType,
  MessagePriority,
  RobotBodyAnimation,
  RobotExpression,
  RobotMessage,
  RobotState,
  SpeechBubbleItem,
} from "@/types/robot";
import {
  IDLE_MESSAGES,
  SUBMISSION_MESSAGES,
  WELCOME_SEQUENCE,
} from "@/config/robotMessages";

interface UseGAABuddyOptions {
  open: boolean;
}

export function useGAABuddy({ open }: UseGAABuddyOptions) {
  const [robotState, setRobotState] = useState<RobotState>("idle");
  const [expression, setExpression] = useState<RobotExpression>("happy");
  const [animation, setAnimation] = useState<RobotBodyAnimation>("idle");
  const [floatingObjects, setFloatingObjects] = useState<FloatingObjectType[]>([]);
  const [bubbles, setBubbles] = useState<SpeechBubbleItem[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  const currentPriorityRef = useRef<MessagePriority | 0>(0);
  const welcomeIndexRef = useRef(0);
  const idleIndexRef = useRef(0);
  const hasCompletedWelcomeRef = useRef(false);
  const isPausedRef = useRef(false);

  const messageTimerRef = useRef<number | null>(null);
  const sequenceTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const lastMessageIdRef = useRef<string>("");

  const runNextIdleRef = useRef<() => void>(() => {});
  const runWelcomeStepRef = useRef<() => void>(() => {});

  const clearTimers = useCallback(() => {
    if (messageTimerRef.current) {
      window.clearTimeout(messageTimerRef.current);
      messageTimerRef.current = null;
    }
    if (sequenceTimerRef.current) {
      window.clearTimeout(sequenceTimerRef.current);
      sequenceTimerRef.current = null;
    }
    if (sleepTimerRef.current) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
  }, []);

  const scheduleSleep = useCallback(() => {
    if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = window.setTimeout(() => {
      setRobotState("sleeping");
      setExpression("sleeping");
      setAnimation("sleeping");
      setFloatingObjects([]);
      currentPriorityRef.current = 0;
    }, 28000);
  }, []);

  const pushMessage = useCallback(
    (msg: RobotMessage, { allowDuplicate = false }: { allowDuplicate?: boolean } = {}) => {
      if (msg.priority < currentPriorityRef.current) return false;
      if (
        !allowDuplicate &&
        msg.id === lastMessageIdRef.current &&
        currentPriorityRef.current >= msg.priority
      ) {
        return false;
      }

      if (messageTimerRef.current) {
        window.clearTimeout(messageTimerRef.current);
        messageTimerRef.current = null;
      }
      if (msg.priority >= 2 && sequenceTimerRef.current) {
        window.clearTimeout(sequenceTimerRef.current);
        sequenceTimerRef.current = null;
      }

      lastMessageIdRef.current = msg.id;
      currentPriorityRef.current = msg.priority;

      setRobotState(msg.nextState === "idle" ? "talking" : msg.nextState);
      setExpression(msg.expression);
      setAnimation(msg.animation);
      setFloatingObjects(msg.floatingObjects ?? []);

      const newBubble: SpeechBubbleItem = {
        key: `${msg.id}-${Date.now()}`,
        id: msg.id,
        text: msg.text,
        tone: msg.tone ?? "light",
        showTypingDots: msg.showTypingDots,
        icon: msg.icon,
      };

      setBubbles((prev) => [
        ...prev.filter((b) => b.id !== msg.id).slice(-1),
        newBubble,
      ]);
      scheduleSleep();

      messageTimerRef.current = window.setTimeout(() => {
        currentPriorityRef.current = 0;
        setRobotState(msg.nextState);
        if (msg.nextState === "idle") {
          setExpression("neutral");
          setAnimation("idle");
        }
        setBubbles((prev) => prev.filter((b) => b.key !== newBubble.key));
      }, msg.duration);

      return true;
    },
    [scheduleSleep]
  );

  const runNextIdle = useCallback(() => {
    if (!open || isPausedRef.current) return;
    const msg = IDLE_MESSAGES[idleIndexRef.current % IDLE_MESSAGES.length];
    idleIndexRef.current += 1;
    pushMessage(msg, { allowDuplicate: true });
    sequenceTimerRef.current = window.setTimeout(
      () => runNextIdleRef.current(),
      msg.duration + 6500
    );
  }, [open, pushMessage]);

  const runWelcomeStep = useCallback(() => {
    if (!open || isPausedRef.current) return;
    const idx = welcomeIndexRef.current;
    if (idx >= WELCOME_SEQUENCE.length) {
      hasCompletedWelcomeRef.current = true;
      sequenceTimerRef.current = window.setTimeout(
        () => runNextIdleRef.current(),
        7000
      );
      return;
    }

    const msg = WELCOME_SEQUENCE[idx];
    welcomeIndexRef.current = idx + 1;
    pushMessage(msg, { allowDuplicate: true });

    sequenceTimerRef.current = window.setTimeout(
      () => runWelcomeStepRef.current(),
      msg.duration + 450
    );
  }, [open, pushMessage]);

  useEffect(() => {
    runNextIdleRef.current = runNextIdle;
    runWelcomeStepRef.current = runWelcomeStep;
  }, [runNextIdle, runWelcomeStep]);

  const startWelcome = useCallback(() => {
    clearTimers();
    currentPriorityRef.current = 0;
    lastMessageIdRef.current = "";
    welcomeIndexRef.current = 0;
    hasCompletedWelcomeRef.current = false;
    setBubbles([]);
    setIsPaused(false);
    isPausedRef.current = false;

    sequenceTimerRef.current = window.setTimeout(() => {
      runWelcomeStepRef.current();
    }, 350);
  }, [clearTimers]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      isPausedRef.current = next;
      if (next) {
        if (sequenceTimerRef.current) {
          window.clearTimeout(sequenceTimerRef.current);
          sequenceTimerRef.current = null;
        }
      } else if (open) {
        if (!hasCompletedWelcomeRef.current) {
          runWelcomeStepRef.current();
        } else {
          runNextIdleRef.current();
        }
      }
      return next;
    });
  }, [open]);

  const triggerSuccessSequence = useCallback(() => {
    clearTimers();
    currentPriorityRef.current = 0;
    pushMessage(SUBMISSION_MESSAGES.successPrimary, { allowDuplicate: true });
    sequenceTimerRef.current = window.setTimeout(() => {
      currentPriorityRef.current = 0;
      pushMessage(SUBMISSION_MESSAGES.successSecondary, { allowDuplicate: true });
    }, 2600);
  }, [clearTimers, pushMessage]);

  const wakeUp = useCallback(() => {
    scheduleSleep();
    if (robotState === "sleeping") {
      setRobotState("idle");
      setExpression("neutral");
      setAnimation("idle");
    }
  }, [robotState, scheduleSleep]);

  useEffect(() => {
    const bootTimer = window.setTimeout(() => {
      if (open) {
        startWelcome();
      } else {
        clearTimers();
        setBubbles([]);
        setFloatingObjects([]);
        currentPriorityRef.current = 0;
      }
    }, 0);

    return () => {
      window.clearTimeout(bootTimer);
      clearTimers();
    };
  }, [open, clearTimers, startWelcome]);

  return {
    robotState,
    expression,
    animation,
    floatingObjects,
    bubbles,
    isPaused,
    pushMessage,
    togglePause,
    replayIntro: startWelcome,
    triggerSuccessSequence,
    wakeUp,
  };
}

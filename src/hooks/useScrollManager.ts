import { useEffect, useRef, useState, useLayoutEffect } from "react";

export const useScrollManager = (deps: any[] = []) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const userScrolledUp = useRef(false);
  const isAutoScrolling = useRef(false);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    if (containerRef.current) {
      if (behavior === "auto") {
        isAutoScrolling.current = true;
      }
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior,
      });
    }
  };

  const handleScroll = () => {
    if (!containerRef.current) return;
    if (isAutoScrolling.current) {
      isAutoScrolling.current = false;
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 1;
    userScrolledUp.current = !isAtBottom;
    if (isAtBottom) {
      setHasNewMessage(false);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll, { passive: true });
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, []);

  useLayoutEffect(() => {
    if (userScrolledUp.current) {
      setHasNewMessage(true);
    } else {
      // 不再自动滚动，尊重用户停留在底部的选择
      setHasNewMessage(false);
    }
  }, deps);

  const ensureBottomIfAtBottom = () => {
    // 仅当当前就在底部（未上滑）时，才保持在底部
    if (!userScrolledUp.current) {
      scrollToBottom("auto");
    }
  };

  return {
    containerRef,
    hasNewMessage,
    scrollToBottom: () => {
      userScrolledUp.current = false;
      scrollToBottom("smooth");
    },
    ensureBottomIfAtBottom,
  };
};
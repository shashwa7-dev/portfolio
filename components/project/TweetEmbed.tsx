"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/app/hooks/useTheme";

type TwitterWidget = {
  widgets: {
    createTweet(
      id: string,
      target: HTMLElement,
      options: { theme: string; dnt: boolean; conversation: "none"; align: "center" },
    ): Promise<HTMLElement | undefined>;
  };
};

export default function TweetEmbed({ url }: { url: string }) {
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const fallback = useRef<HTMLAnchorElement>(null);
  const id = url.match(/\/status\/(\d+)/)?.[1];

  useEffect(() => {
    const twitter = (window as Window & { twttr?: TwitterWidget }).twttr;
    const link = fallback.current;
    if (!ready || !id || !twitter?.widgets || !host.current || !link) return;

    // Isolate each render so a late response cannot replace a newer theme.
    const target = document.createElement("div");
    host.current.append(target);
    twitter.widgets
      .createTweet(id, target, { theme, dnt: true, conversation: "none", align: "center" })
      .then((tweet) => {
        if (tweet && target.isConnected) link.hidden = true;
      })
      .catch(() => target.remove());

    return () => {
      target.remove();
      link.hidden = false;
    };
  }, [id, ready, theme]);

  return (
    <div className="text-center text-sm">
      <div ref={host} />
      <a ref={fallback} href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
        View the post on X
      </a>
      <Script src="https://platform.twitter.com/widgets.js" onReady={() => setReady(true)} />
    </div>
  );
}

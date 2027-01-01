"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import InstallCard from "./InstallCard";
import { createClient } from "@/lib/supabase/client";

type Step = { path: string; title: string; text: string; target?: string; frame?: string; done?: () => boolean; install?: boolean; auto?: boolean; required?: boolean; quiet?: boolean };

const visible = (selector: string) => [...document.querySelectorAll(selector)].find((el) => el.getClientRects().length);
const on = (path: string) => location.pathname === path;
const calendar = '[data-tour="calendar"]';

const steps: Step[] = [
  { path: "/", title: "Welcome to Dayleaf", text: "Your safe place for keeping every memory, all year round and tracking your wins." },
  { path: "/", title: "Write your first note", text: "Type something. Whatever you type saves automatically. Once you’re done, click Next.", target: '[data-tour="page"]', required: true,
    done: () => on("/") && (visible('[data-tour="page"] textarea') as HTMLTextAreaElement).value.trim().length > 2 },
  { path: "/days", title: "Look back", text: "Yellow days are saved. Grey days are empty.", target: calendar, frame: calendar },
  { path: "/days", title: "Open a day", text: "Tap today’s yellow box.", target: '[data-tour="today"]', frame: calendar, quiet: true,
    done: () => on("/days") && location.hash.length > 1 },
  { path: "/wins", title: "Add a win", text: "Tap “Share today’s win”, type a win, then tap Add. Click Next when you’re done.", target: '[data-tour="win"]',
    done: () => on("/wins") && !!visible("article") },
  { path: "/wins", title: "Pin a favourite", text: "Tap the star to pin your favourite wins. You can pin five.", target: 'article button[aria-label$="in"]',
    done: () => !!visible('article button[aria-label="Unpin"]') },
  { path: "/", title: "Your settings", text: "Tap Profile.", target: '[data-tour="me"]', done: () => on("/profile"), auto: true },
  { path: "/profile", title: "Keep Dayleaf close", text: "Install it to open it like any other app.", install: true },
];

export default function Guide() {
  const path = usePathname();
  const router = useRouter();
  const [index, setIndex] = useState(-1);
  const [box, setBox] = useState<DOMRect | null>(null);
  const [done, setDone] = useState(false);
  const [typing, setTyping] = useState(false);
  const step = steps[index];
  const onLogin = path === "/login" || path === "/privacy";

  useEffect(() => {
    if (onLogin) return;
    createClient().auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user && !user.user_metadata.guided) setIndex(0);
    });
  }, [onLogin]);

  useEffect(() => {
    if (!step || ["/login", "/privacy"].includes(location.pathname)) return;
    setBox(null);
    setDone(!step.done);
    if (location.pathname !== step.path || location.hash) router.push(step.path);
    // Extra room so the page can scroll the calendar to the top
    if (step.frame) document.body.style.paddingBottom = "60vh";

    let scrolled = false;
    const timer = setInterval(() => {
      const frame = step.frame && visible(step.frame);
      if (frame && !scrolled) {
        window.scrollBy(0, frame.getBoundingClientRect().top - 8);
        scrolled = true;
      }
      setBox((step.target && visible(step.target)?.getBoundingClientRect()) || null);
      setTyping(!!document.activeElement?.matches("input, textarea"));
      let passed = false;
      try { passed = !!step.done?.(); } catch { }
      if (passed && step.auto) {
        clearInterval(timer);
        setIndex((i) => i + 1);
        return;
      }
      if (passed) setDone(true);
    }, 250);

    return () => {
      clearInterval(timer);
      document.body.style.paddingBottom = "";
      window.scrollTo(0, 0);
    };
  }, [step, router]);

  if (!step || onLogin) return null;

  const last = index === steps.length - 1;
  const next = () => {
    if (!last) return setIndex(index + 1);
    createClient().auth.updateUser({ data: { guided: true } });
    setIndex(-1);
    router.push("/");
  };

  const shade = "pointer-events-auto fixed bg-black/60";
  const slim = !!step.frame;
  const top = !slim && (typing || (!!box && box.top > window.innerHeight * 0.5));

   return (
    <div className="pointer-events-none fixed inset-0 z-[25]">
      {box ? (
        <>
          <div className={shade} style={{ top: 0, left: 0, right: 0, height: Math.max(box.top, 0) }} />
          <div className={shade} style={{ top: box.bottom, left: 0, right: 0, bottom: 0 }} />
          <div className={shade} style={{ top: box.top, left: 0, width: box.left, height: box.height }} />
          <div className={shade} style={{ top: box.top, left: box.right, right: 0, height: box.height }} />
          {/* With nothing to do on this step, block taps on the highlight too */}
          <div className={`fixed rounded-lg border-4 border-mark ${step.done ? "" : "pointer-events-auto"}`} style={{ top: box.top - 4, left: box.left - 4, width: box.width + 8, height: box.height + 8 }} />
        </>
      ) : (
        <div className={`pointer-events-auto fixed inset-0 ${step.target ? "" : "bg-black/60"}`} />
      )}

      <div role="dialog" aria-label={step.title} className={`ink pointer-events-auto absolute mx-auto max-h-[85dvh] max-w-sm overflow-y-auto bg-card ${slim ? "inset-x-3 flex items-center gap-3 p-3 text-left" : "inset-x-5 p-4 text-center"} ${top ? "top-[calc(env(safe-area-inset-top)+0.5rem)]" : "bottom-[calc(env(safe-area-inset-bottom)+0.5rem)]"}`}>
        {(!typing || slim) && !(step.quiet && done) && (
          <div className="flex-1">
            <h2 className={`font-bold text-accent ${slim ? "text-xl" : "text-3xl"}`}>{step.title}</h2>
            <p className={slim ? "leading-5" : "mt-1 text-lg"}>{step.text}</p>
            {step.install && <InstallCard />}
          </div>
        )}
        <div className={`flex items-center ${slim ? "ml-auto flex-col gap-1" : "mt-2 justify-between"}`}>
          <span className="text-muted">{index + 1} / {steps.length}</span>
          <div className="flex items-center gap-2">
            {step.done && !done && !step.required && (
              <button onClick={next} className="h-11 px-2 text-muted underline">Skip</button>
            )}
            <button onClick={next} disabled={!done} className="ink h-11 bg-mark px-5 disabled:bg-tile disabled:text-muted">
              {last ? "Skip" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
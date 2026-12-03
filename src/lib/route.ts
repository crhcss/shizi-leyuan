import { useEffect, useState } from "react";
import { findLesson, SITE, type LessonContent } from "../content/lessons";

export type AppPage =
  | { kind: "home"; title: string }
  | { kind: "parent"; title: string }
  | { kind: "lesson"; title: string; lesson: LessonContent }
  | { kind: "practice"; title: string; lesson: LessonContent }
  | { kind: "done"; title: string; lesson: LessonContent };

/** 用 hash 路由，静态托管时刷新也不会丢页面。 */
export function useHashPath(): string {
  const [path, setPath] = useState(() => normalizePath(window.location.hash));
  useEffect(() => {
    const sync = () => {
      setPath(normalizePath(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return path;
}

export function goTo(path: string): void {
  window.location.hash = path;
}

export function resolvePage(path: string): AppPage {
  if (path === "/parent") return { kind: "parent", title: SITE.parentTitle };
  const matched = /^\/lesson\/(\d+)(\/practice|\/done)?$/.exec(path);
  if (!matched) return homePage();
  const lesson = findLesson(Number(matched[1]));
  if (!lesson) return homePage();
  if (matched[2] === "/practice") return { kind: "practice", title: lesson.title, lesson };
  if (matched[2] === "/done") return { kind: "done", title: SITE.rewardTitle, lesson };
  return { kind: "lesson", title: lesson.title, lesson };
}

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

function homePage(): AppPage {
  return { kind: "home", title: SITE.name };
}

function normalizePath(hash: string): string {
  const trimmed = hash.replace(/^#/, "");
  if (trimmed === "" || trimmed === "/") return "/";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

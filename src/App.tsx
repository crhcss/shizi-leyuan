import { AppErrorBoundary } from "./components/ErrorBoundary";
import { DonePage } from "./pages/DonePage";
import { HomePage } from "./pages/HomePage";
import { LessonPage } from "./pages/LessonPage";
import { ParentPage } from "./pages/ParentPage";
import { PracticePage } from "./pages/PracticePage";
import { resolvePage, useHashPath, type AppPage } from "./lib/route";

export function App() {
  const path = useHashPath();
  const page = resolvePage(path);
  return (
    <AppErrorBoundary>
      <div className="app-shell">
        <PageSwitch page={page} />
      </div>
    </AppErrorBoundary>
  );
}

function PageSwitch({ page }: { page: AppPage }) {
  if (page.kind === "parent") return <ParentPage />;
  if (page.kind === "lesson") return <LessonPage key={page.lesson.id} lesson={page.lesson} />;
  if (page.kind === "practice") return <PracticePage key={page.lesson.id} lesson={page.lesson} />;
  if (page.kind === "done") return <DonePage key={page.lesson.id} lesson={page.lesson} />;
  return <HomePage />;
}

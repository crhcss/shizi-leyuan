import { SITE } from "../content/lessons";
import { TopBar } from "../components/Chrome";
import { goTo, usePageTitle } from "../lib/route";

export function ParentPage() {
  usePageTitle(SITE.parentTitle);
  return (
    <main className="page page-parent">
      <TopBar title={SITE.parentTitle} speechText={SITE.parentSpeech} onBack={() => goTo("/")} />
      <div className="parent-copy">
        {SITE.parentParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <button type="button" className="primary-button" onClick={() => goTo("/")}>
        {SITE.parentOk}
      </button>
    </main>
  );
}

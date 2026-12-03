import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { assertLessonContent } from "./content/lessons";
import { prepareVoices } from "./lib/speech";
import "./styles.css";

assertLessonContent();
prepareVoices();

const root = document.getElementById("root");
if (!root) throw new Error("找不到页面根节点");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

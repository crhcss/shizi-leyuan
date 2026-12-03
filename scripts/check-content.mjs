import assert from "node:assert/strict";
import fs from "node:fs";
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
  logLevel: "error",
});

try {
  const lessons = await server.ssrLoadModule("/src/content/lessons.ts");
  const exercises = await server.ssrLoadModule("/src/lib/exercises.ts");
  const progress = await server.ssrLoadModule("/src/lib/progress.ts");
  const route = await server.ssrLoadModule("/src/lib/route.ts");
  lessons.assertLessonContent();
  assert.equal(lessons.LESSONS.length, 4);
  assert.equal(lessons.lessonCharacterCount(), 20);
  assert.equal(lessons.COMING_SOON.map((subject) => subject.title).join(""), "英语数学古诗");
  assert.equal(route.resolvePage("/").kind, "home");
  assert.equal(route.resolvePage("/parent").kind, "parent");
  assert.equal(route.resolvePage("/lesson/1").kind, "lesson");
  assert.equal(route.resolvePage("/lesson/1/practice").kind, "practice");
  assert.equal(route.resolvePage("/lesson/4/done").kind, "done");
  assert.equal(route.resolvePage("/lesson/99").kind, "home");
  assert.equal(route.resolvePage("/lesson/english").kind, "home");
  assert.equal(lessons.shouldUseFileVideo({ mode: "animation", src: "/videos/lesson-1.mp4" }, false), false);
  assert.equal(lessons.shouldUseFileVideo({ mode: "file", src: "/videos/lesson-1.mp4" }, false), true);
  assert.equal(lessons.shouldUseFileVideo({ mode: "file", src: "/videos/lesson-1.mp4" }, true), false);
  assert.equal(progress.starsForAccuracy(10, 10), 3);
  assert.equal(progress.starsForAccuracy(6, 10), 2);
  assert.equal(progress.starsForAccuracy(1, 10), 1);
  assert.equal(progress.parseProgress(null).lessons && true, true);
  assert.equal(Object.keys(progress.parseProgress("{}").lessons).length, 0);
  assert.throws(() => progress.parseProgress("{"));
  const parsed = progress.parseProgress(
    JSON.stringify({ lessons: { "lesson-1": { isCompleted: true, stars: 9, learnedCharacterIds: ["ren", 3] } } }),
  );
  assert.equal(parsed.lessons["lesson-1"].stars, 3);
  assert.deepEqual(parsed.lessons["lesson-1"].learnedCharacterIds, ["ren"]);

  const slots = new Set();
  for (const lesson of lessons.LESSONS) {
    const questions = exercises.buildExercises(lesson, lessons.LESSONS);
    assert.equal(questions.length, 10);
    assert.deepEqual(questions, exercises.buildExercises(lesson, lessons.LESSONS));
    questions.forEach((question, index) => {
      assert.equal(question.optionCharacterIds.length, 4);
      assert.equal(new Set(question.optionCharacterIds).size, 4);
      const hits = question.optionCharacterIds.filter((characterId) => characterId === question.answerCharacterId);
      assert.equal(hits.length, 1);
      slots.add(question.optionCharacterIds.indexOf(question.answerCharacterId));
      const expectedKind = index < 5 ? "listen-pick-char" : "see-char-pick-picture";
      assert.equal(question.kind, expectedKind);
    });
    assert.match(questions[5].promptSpeech, /接下来看图/);
    assert.equal(questions[6].promptSpeech.includes("接下来看图"), false);
    for (const character of lesson.characters) {
      const file = `public${character.image}`;
      const svg = fs.readFileSync(file, "utf8");
      assert.match(svg, /<svg/);
    }
  }
  assert.ok(slots.size >= 2, "正确答案不应总在同一个位置");
  console.log("内容检查通过：4 课 20 字，练习可判定，即将推出不可进入。");
} finally {
  await server.close();
}

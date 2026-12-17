import courseConfig from "./config.js";
import { students } from "./data.js";
import getPassedStudents from "./data.js";

const passed = getPassedStudents(students, courseConfig.passingScore);

console.log("Course:", courseConfig.courseName);
console.log("Passing threshold:", courseConfig.passingScore);
console.log("Passed students:", passed);

const titleEl = document.querySelector("#course-title");
if (titleEl) {
  titleEl.textContent = `${courseConfig.courseName} — Passing Students (≥ ${courseConfig.passingScore}/${courseConfig.maxScore})`;
}

const output = document.querySelector("#output");
if (output) {
  output.innerHTML = passed
    .map((s) => `<li>${s.name} — ${s.score}/${courseConfig.maxScore}</li>`)
    .join("");
}

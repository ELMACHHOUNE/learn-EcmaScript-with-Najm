export const students = [
  { id: 1, name: "Youssef", score: 13 },
  { id: 2, name: "Salma", score: 15 },
  { id: 3, name: "Adam", score: 19 },
];

export default function getPassedStudents(list, passingScore = 15) {
  return list.filter((student) => student.score >= passingScore);
}

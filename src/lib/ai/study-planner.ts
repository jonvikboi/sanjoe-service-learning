export type StudySubject = { id: number; name: string; exam: string; minutes: number; priority: number; difficulty: number };
export type StudyBlock = { id: string; subject: string; date: string; minutes: number };
export type StudyPlan = { blocks: StudyBlock[]; shortfalls: { name: string; minutes: number }[] };
const DAY = 86_400_000;

function dateNumber(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Enter a valid date.");
  const time = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new Error("Enter a valid date.");
  return time;
}

export function createStudyPlan(startDate: string, dailyMinutes: number, subjects: StudySubject[]): StudyPlan {
  const start = dateNumber(startDate);
  if (!Number.isInteger(dailyMinutes) || dailyMinutes < 15 || dailyMinutes > 480) throw new Error("Choose 15 to 480 study minutes per day.");
  if (subjects.length === 0 || subjects.length > 12) throw new Error("Add 1 to 12 subjects.");
  const names = new Set<string>();
  const ids = new Set<number>();
  const targets = subjects.map((subject) => {
    const name = subject.name.trim();
    if (!name || name.length > 50 || names.has(name.toLowerCase()) || ids.has(subject.id)) throw new Error("Each subject needs a different name of up to 50 characters.");
    names.add(name.toLowerCase());
    ids.add(subject.id);
    const due = dateNumber(subject.exam);
    if (due <= start || due > start + 90 * DAY) throw new Error("Exam dates must be after the start date and within 90 days.");
    if (!Number.isInteger(subject.minutes) || subject.minutes < 15 || subject.minutes > 3600) throw new Error("Enter 15 to 3600 preparation minutes per subject.");
    if (![1, 2, 3].includes(subject.priority) || ![1, 2, 3].includes(subject.difficulty)) throw new Error("Select valid priority and difficulty levels.");
    return { ...subject, name, due, remaining: subject.minutes };
  });
  targets.sort((a, b) => a.due - b.due || b.priority - a.priority || b.difficulty - a.difficulty || a.id - b.id);
  const blocks: StudyBlock[] = [];
  const end = targets[targets.length - 1].due;
  for (let day = start; day < end && targets.some((task) => task.remaining > 0 && day < task.due); day += DAY) {
    let capacity = dailyMinutes;
    const date = new Date(day).toISOString().slice(0, 10);
    for (const task of targets) {
      if (task.due <= day || !task.remaining || !capacity) continue;
      const minutes = Math.min(capacity, task.remaining);
      let left = minutes;
      for (let session = 1; left > 0; session++) {
        const length = Math.min(45, left);
        blocks.push({ id: date + ":" + task.id + ":" + session, subject: task.name, date, minutes: length });
        left -= length;
      }
      capacity -= minutes;
      task.remaining -= minutes;
    }
  }
  return { blocks, shortfalls: targets.filter((task) => task.remaining > 0).map((task) => ({ name: task.name, minutes: task.remaining })) };
}

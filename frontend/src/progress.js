export const progress = (missions) => {
  const done = missions.filter((m) => m.done).length;
  return { done, pct: missions.length ? Math.round((done / missions.length) * 100) : 0 };
};

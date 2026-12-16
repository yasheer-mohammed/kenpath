function summarizeReadings(values) {
  if (!values.length) {
    return {
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    };
  }

  const count = values.length;
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  const total = values.reduce((sum, value) => sum + value, 0);
  const average = Math.round((total / count) * 10) / 10;

  return { count, highest, lowest, average };
}

module.exports = { summarizeReadings };

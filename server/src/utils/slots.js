const SLOTS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const SLOT_KEYS = Object.keys(SLOTS);

const SLOT_ORDER = {
  morning_fasting: 1,
  after_breakfast: 2,
  after_lunch: 3,
  after_dinner: 4,
};

function slotLabel(slot) {
  return SLOTS[slot] || slot;
}

function sortBySlot(a, b) {
  return (SLOT_ORDER[a.slot] || 99) - (SLOT_ORDER[b.slot] || 99);
}

module.exports = { SLOTS, SLOT_KEYS, SLOT_ORDER, slotLabel, sortBySlot };

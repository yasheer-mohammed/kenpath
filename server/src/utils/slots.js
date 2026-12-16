const SLOTS = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const SLOT_KEYS = Object.keys(SLOTS);

function slotLabel(slot) {
  return SLOTS[slot] || slot;
}

module.exports = { SLOTS, SLOT_KEYS, slotLabel };

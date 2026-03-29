function rankBySignals({ candidates, interactionsByUserId }) {
  return candidates
    .map((candidate) => {
      const interactions = interactionsByUserId.get(String(candidate.targetUser)) || { chats: 0, joins: 0, profileViews: 0 };
      const behaviorBoost = 0.05 * interactions.chats + 0.03 * interactions.joins + 0.01 * interactions.profileViews;
      return {
        ...candidate,
        score: Math.min(1, candidate.score + behaviorBoost),
      };
    })
    .sort((a, b) => b.score - a.score);
}

module.exports = { rankBySignals };

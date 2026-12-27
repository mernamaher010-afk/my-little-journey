/* My Little Journey - Rewards */

window.JourneyRewards = {
  getRewards(startWeight, currentWeight) {
    const lost = Math.max(0, startWeight - currentWeight);
    const rewards = [];

    for (let kg = 5; kg <= lost; kg += 5) {
      rewards.push({
        kg,
        title: `مبروك نزول ${kg} كيلو 🎉`,
        unlocked: true
      });
    }

    return rewards;
  },

  render(startWeight, currentWeight) {
    const rewards = this.getRewards(startWeight, currentWeight);

    if (!rewards.length) {
      return `
        <div class="paper">
          <h3>🎁 مكافآتي</h3>
          <p>أول مكافأة عند نزول 5 كيلو 💗</p>
        </div>
      `;
    }

    return `
      <div class="paper">
        <h3>🎁 مكافآتي</h3>
        ${rewards.map(reward => `
          <p>🏆 ${reward.title}</p>
        `).join("")}
      </div>
    `;
  }
};

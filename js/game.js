/* My Little Journey - Game */

window.JourneyGame = {
  calculateProgress(startWeight, currentWeight, goalWeight) {
    const total = startWeight - goalWeight;
    const lost = startWeight - currentWeight;

    if (total <= 0) return 0;

    return Math.max(0, Math.min(100, (lost / total) * 100));
  },

  render(startWeight, currentWeight, goalWeight) {
    const progress = this.calculateProgress(
      startWeight,
      currentWeight,
      goalWeight
    );

    const lost = Math.max(0, startWeight - currentWeight);
    const rewards = Math.floor(lost / 5);

    return `
      <div class="game">
        <h2>رحلة نزول الوزن 🌷</h2>

        <div class="game-track">
          <div class="game-character">🚶🏻‍♀️</div>

          <div class="game-path">
            <div class="game-progress"
                 style="width:${progress}%"></div>
          </div>
        </div>

        <p>نزلتي ${lost.toFixed(1)} كجم</p>
        <p>وصلتي لـ ${progress.toFixed(1)}%</p>
        <p class="game-reward">🏆 المكافآت: ${rewards}</p>
      </div>
    `;
  }
};

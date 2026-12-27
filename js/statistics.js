/* My Little Journey - Statistics */

window.JourneyStatistics = {
  calculate(startWeight, currentWeight, goalWeight) {
    const lost = Math.max(0, startWeight - currentWeight);
    const remaining = Math.max(0, currentWeight - goalWeight);

    return { lost, remaining };
  },

  render(startWeight, currentWeight, goalWeight) {
    const { lost, remaining } = this.calculate(
      startWeight,
      currentWeight,
      goalWeight
    );

    return `
      <div class="paper">
        <h3>📊 إحصائياتي</h3>
        <p>نزلتي: ${lost.toFixed(1)} كجم</p>
        <p>المتبقي لهدفك: ${remaining.toFixed(1)} كجم</p>
      </div>
    `;
  }
};

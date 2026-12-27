/* My Little Journey - Tracker */

window.JourneyTracker = {
  calculateMeals(meals = []) {
    return meals.reduce(
      (total, meal) => {
        total.calories += Number(meal.calories) || 0;
        total.protein += Number(meal.protein) || 0;
        return total;
      },
      { calories: 0, protein: 0 }
    );
  },

  render(meals = [], water = 0) {
    const totals = this.calculateMeals(meals);

    return `
      <div class="paper">
        <h3>🍽️ أكلي النهارده</h3>
        <p>السعرات: ${totals.calories} كالوري</p>
        <p>البروتين: ${totals.protein} جم</p>
        <p>المياه: ${Number(water) || 0} كوب</p>
      </div>
    `;
  }
};

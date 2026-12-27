/* My Little Journey - Measurements */

window.JourneyMeasurements = {
  calculateChange(oldValue, newValue) {
    return (Number(oldValue) || 0) - (Number(newValue) || 0);
  },

  render(measurements = []) {
    const fields = [
      { key: "chest", label: "الصدر" },
      { key: "waist", label: "الخصر" },
      { key: "belly", label: "البطن" },
      { key: "hips", label: "الأرداف" },
      { key: "thigh", label: "الفخذ" },
      { key: "arm", label: "الذراع" }
    ];

    if (!measurements.length) {
      return `
        <div class="paper">
          <h3>📏 قياسات جسمي</h3>
          <p>لسه مفيش قياسات مسجلة.</p>
        </div>
      `;
    }

    const latest = measurements[measurements.length - 1];

    return `
      <div class="paper">
        <h3>📏 قياسات جسمي</h3>

        ${fields.map(field => `
          <p>${field.label}: ${latest[field.key] ?? "—"} سم</p>
        `).join("")}
      </div>
    `;
  }
};

// My Little Journey - app.js

window.App = {
  user: null,
  currentPage: "home",
  currentDate: new Date().toLocaleDateString("en-CA"),
  data: {},
  settings: {},
  measurements: [],

  async init() {
    try {
      if (!window.sb) {
        this.notify("الاتصال بقاعدة البيانات غير متاح", true);
        this.hideLoader();
        return;
      }

      const { data, error } = await window.sb.auth.getSession();

      if (error) throw error;

      if (data.session) {
        this.user = data.session.user;
        await this.loadData();
        this.showApp();
      } else {
        this.showAuth();
      }

      window.sb.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          this.user = session.user;
          await this.loadData();
          this.showApp();
        } else if (event === "SIGNED_OUT") {
          this.user = null;
          this.showAuth();
        }
      });

      this.bindEvents();
    } catch (error) {
      console.error(error);
      this.notify("حصلت مشكلة في تشغيل الموقع", true);
    } finally {
      this.hideLoader();
    }
  },

  hideLoader() {
    const loader = document.getElementById("loader");
    if (loader) loader.style.display = "none";
  },

  showAuth() {
    const auth = document.getElementById("auth-screen");
    const app = document.getElementById("app");

    if (auth) auth.style.display = "flex";
    if (app) app.style.display = "none";
  },

  showApp() {
    const auth = document.getElementById("auth-screen");
    const app = document.getElementById("app");

    if (auth) auth.style.display = "none";
    if (app) app.style.display = "block";

    this.renderHome();
  },

  notify(message, isError = false) {
    const toast = document.createElement("div");

    toast.textContent = message;

    Object.assign(toast.style, {
      position: "fixed",
      bottom: "25px",
      right: "25px",
      padding: "14px 22px",
      borderRadius: "16px",
      background: isError ? "#b83250" : "#527d59",
      color: "#fff",
      zIndex: "99999",
      fontSize: "16px",
      boxShadow: "0 8px 25px #0003"
    });

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
  },

  async loadData() {
    if (!this.user) return;

    try {
      const [days, settings, measurements] = await Promise.all([
        window.sb
          .from("days")
          .select("*")
          .eq("user_id", this.user.id),

        window.sb
          .from("settings")
          .select("*")
          .eq("user_id", this.user.id)
          .maybeSingle(),

        window.sb
          .from("measurements")
          .select("*")
          .eq("user_id", this.user.id)
          .order("date", { ascending: false })
      ]);

      if (days.error) throw days.error;
      if (settings.error) throw settings.error;
      if (measurements.error) throw measurements.error;

      this.data = {};

      (days.data || []).forEach(day => {
        this.data[day.date] = day;
      });

      this.settings = settings.data?.data || {};
      this.measurements = measurements.data || [];

    } catch (error) {
      console.error("Load error:", error);
      this.notify("تعذر تحميل بياناتك", true);
    }
  },

  getToday() {
    return this.data[this.currentDate]?.data || {
      meals: [],
      water: 0,
      sleep: 0,
      exercise: "",
      notes: ""
    };
  },

  async saveDay(dayData, completed = false) {
    if (!this.user) {
      this.notify("سجلي دخول الأول", true);
      return false;
    }

    try {
      const { data, error } = await window.sb
        .from("days")
        .upsert({
          user_id: this.user.id,
          date: this.currentDate,
          data: dayData,
          completed: completed
        }, {
          onConflict: "user_id,date"
        })
        .select()
        .single();

      if (error) throw error;

      this.data[this.currentDate] = data;

      this.notify("اتحفظ بنجاح 🤍");
      this.renderHome();

      return true;

    } catch (error) {
      console.error("Save day error:", error);
      this.notify("الحفظ فشل، حاولي تاني", true);
      return false;
    }
  },

  async addMeal(name, calories, protein = 0, type = "snack") {
    if (!name.trim()) {
      this.notify("اكتبي اسم الأكل", true);
      return;
    }

    const day = this.getToday();

    if (!Array.isArray(day.meals)) {
      day.meals = [];
    }

    day.meals.push({
      id: Date.now(),
      name: name.trim(),
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      type
    });

    await this.saveDay(day);
  },

  async deleteMeal(id) {
    const day = this.getToday();

    day.meals = (day.meals || []).filter(
      meal => String(meal.id) !== String(id)
    );

    await this.saveDay(day);
  },

  async updateWater(amount) {
    const day = this.getToday();

    day.water = Math.max(
      0,
      (Number(day.water) || 0) + Number(amount)
    );

    await this.saveDay(day);
  },

  async saveMeasurements(values) {
    if (!this.user) return;

    try {
      const { data, error } = await window.sb
        .from("measurements")
        .upsert({
          user_id: this.user.id,
          date: this.currentDate,
          data: {
            weight: Number(values.weight) || 0,
            chest: Number(values.chest) || 0,
            waist: Number(values.waist) || 0,
            belly: Number(values.belly) || 0,
            hips: Number(values.hips) || 0,
            thigh: Number(values.thigh) || 0,
            arm: Number(values.arm) || 0,
            notes: values.notes || ""
          }
        }, {
          onConflict: "user_id,date"
        })
        .select()
        .single();

      if (error) throw error;

      this.measurements = [
        data,
        ...this.measurements.filter(item => item.date !== data.date)
      ];

      this.notify("القياسات اتحفظت 🤍");
      this.renderHome();

    } catch (error) {
      console.error(error);
      this.notify("تعذر حفظ القياسات", true);
    }
  },

  async saveSettings(values) {
    if (!this.user) return;

    try {
      const { data, error } = await window.sb
        .from("settings")
        .upsert({
          user_id: this.user.id,
          data: values
        }, {
          onConflict: "user_id"
        })
        .select()
        .single();

      if (error) throw error;

      this.settings = data.data || {};
      this.notify("الإعدادات اتحفظت");

    } catch (error) {
      console.error(error);
      this.notify("تعذر حفظ الإعدادات", true);
    }
  },

  async completeDay() {
    const day = this.getToday();
    const saved = await this.saveDay(day, true);

    if (saved) {
      this.notify("شطورة! يوم جديد في رحلتك ✨");
    }
  },

  getTotals() {
    const meals = this.getToday().meals || [];

    return meals.reduce((total, meal) => {
      total.calories += Number(meal.calories) || 0;
      total.protein += Number(meal.protein) || 0;
      return total;
    }, {
      calories: 0,
      protein: 0
    });
  },

  getProgress() {
    const startWeight = Number(this.settings.startWeight) || 103;
    const goalWeight = Number(this.settings.goalWeight) || 75;

    const latestWeight =
      Number(this.measurements[0]?.data?.weight) ||
      startWeight;

    const lost = Math.max(0, startWeight - latestWeight);

    const total = Math.max(1, startWeight - goalWeight);

    return {
      startWeight,
      goalWeight,
      latestWeight,
      lost,
      percentage: Math.min(100, Math.round(lost / total * 100))
    };
  },

  setText(ids, value) {
    ids.forEach(id => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    });
  },

  renderHome() {
    const day = this.getToday();
    const totals = this.getTotals();
    const progress = this.getProgress();

    this.setText(
      ["total-calories", "calories-total"],
      totals.calories
    );

    this.setText(
      ["total-protein", "protein-total"],
      totals.protein + " g"
    );

    this.setText(
      ["water-count", "water-total"],
      day.water || 0
    );

    this.setText(
      ["current-weight", "weight-current"],
      progress.latestWeight + " kg"
    );

    this.setText(
      ["lost-weight", "weight-lost"],
      progress.lost.toFixed(1) + " kg"
    );

    this.setText(
      ["journey-progress", "progress-percent"],
      progress.percentage + "%"
    );

    const bar = document.getElementById("progress-bar");

    if (bar) {
      bar.style.width = progress.percentage + "%";
    }

    this.renderMeals();
  },

  renderMeals() {
    const list =
      document.getElementById("meals-list") ||
      document.getElementById("meal-list");

    if (!list) return;

    list.innerHTML = "";

    const meals = this.getToday().meals || [];

    if (!meals.length) {
      const empty = document.createElement("p");
      empty.textContent = "لسه مفيش وجبات النهارده 🤍";
      list.appendChild(empty);
      return;
    }

    meals.forEach(meal => {
      const row = document.createElement("div");

      row.className = "meal-item";

      const info = document.createElement("span");

      info.textContent =
        `${meal.name} — ${meal.calories} kcal — ${meal.protein}g protein`;

      const button = document.createElement("button");

      button.type = "button";
      button.textContent = "×";
      button.setAttribute("aria-label", "حذف الوجبة");

      button.addEventListener("click", () => {
        this.deleteMeal(meal.id);
      });

      row.append(info, button);
      list.appendChild(row);
    });
  },

  navigate(page) {
    this.currentPage = page;

    document.querySelectorAll("[data-page]").forEach(section => {
      section.style.display =
        section.dataset.page === page ? "" : "none";
    });

    document.querySelectorAll("[data-nav]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.nav === page
      );
    });
  },

  bindEvents() {
    if (this.eventsBound) return;
    this.eventsBound = true;

    document.addEventListener("click", event => {
      const nav = event.target.closest("[data-nav]");

      if (nav) {
        this.navigate(nav.dataset.nav);
      }

      const water = event.target.closest("[data-water]");

      if (water) {
        this.updateWater(water.dataset.water);
      }

      if (event.target.closest("#complete-day")) {
        this.completeDay();
      }
    });

    const mealForm = document.getElementById("meal-form");

    if (mealForm) {
      mealForm.addEventListener("submit", async event => {
        event.preventDefault();

        const name =
          document.getElementById("meal-name")?.value || "";

        const calories =
          document.getElementById("meal-calories")?.value || 0;

        const protein =
          document.getElementById("meal-protein")?.value || 0;

        const type =
          document.getElementById("meal-type")?.value || "snack";

        await this.addMeal(name, calories, protein, type);

        mealForm.reset();
      });
    }

    const measurementForm =
      document.getElementById("measurement-form");

    if (measurementForm) {
      measurementForm.addEventListener("submit", async event => {
        event.preventDefault();

        const fields = [
          "weight",
          "chest",
          "waist",
          "belly",
          "hips",
          "thigh",
          "arm",
          "notes"
        ];

        const values = {};

        fields.forEach(field => {
          values[field] =
            document.getElementById(field)?.value || "";
        });

        await this.saveMeasurements(values);
      });
    }

    const dateInput = document.getElementById("selected-date");

    if (dateInput) {
      dateInput.value = this.currentDate;

      dateInput.addEventListener("change", () => {
        this.currentDate = dateInput.value;
        this.renderHome();
      });
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.App.init();
});

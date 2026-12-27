window.Storage = {
  async getUser() {
    const { data, error } = await window.sb.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error('سجلي الدخول أولاً');
    return data.user;
  },

  async getDay(date) {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('days')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', date)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async saveDay(date, values, completed = false) {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('days')
      .upsert({
        user_id: user.id,
        date: date,
        data: values,
        completed: completed
      }, { onConflict: 'user_id,date' })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getDays() {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('days')
      .select('*')
      .eq('user_id', user.id)
      .order('date');

    if (error) throw error;
    return data || [];
  },

  async saveMeasurement(date, values) {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('measurements')
      .upsert({
        user_id: user.id,
        date: date,
        data: values
      }, { onConflict: 'user_id,date' })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getMeasurements() {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('measurements')
      .select('*')
      .eq('user_id', user.id)
      .order('date');

    if (error) throw error;
    return data || [];
  },

  async saveSettings(values) {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('settings')
      .upsert({
        user_id: user.id,
        data: values
      }, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getSettings() {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async saveReward(kg, values = {}) {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('rewards')
      .upsert({
        user_id: user.id,
        kg: kg,
        data: values
      }, { onConflict: 'user_id,kg' })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getRewards() {
    const user = await this.getUser();

    const { data, error } = await window.sb
      .from('rewards')
      .select('*')
      .eq('user_id', user.id)
      .order('kg');

    if (error) throw error;
    return data || [];
  }
};

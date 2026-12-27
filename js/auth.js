window.auth = {
  async signUp(email, password) {
    const { data, error } = await window.sb.auth.signUp({
      email: email.trim(),
      password: password
    });

    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    const { data, error } = await window.sb.auth.signInWithPassword({
      email: email.trim(),
      password: password
    });

    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await window.sb.auth.signOut();
    if (error) throw error;
  },

  async getUser() {
    const { data, error } = await window.sb.auth.getUser();
    if (error) throw error;
    return data.user;
  },

  async getSession() {
    const { data, error } = await window.sb.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async resetPassword(email) {
    const { data, error } = await window.sb.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: window.location.origin +
          window.location.pathname
      }
    );

    if (error) throw error;
    return data;
  },

  onChange(callback) {
    return window.sb.auth.onAuthStateChange(callback);
  }
};

import http from './http';

export default {
  /**
   * 用户登录
   * @param {Object} data - 登录信息 {username, password}
   * @returns {Promise} - 返回登录结果
   */
  login(data) {
    return http.post('/pmp-ai-analysis/auth/login', data);
  },

  /**
   * 用户登出
   * @returns {Promise} - 返回登出结果
   */
  logout() {
    return http.post('/pmp-ai-analysis/auth/logout');
  }
};
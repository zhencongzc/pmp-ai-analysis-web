import http from './http';

const API_BASE = '/pmp-ai-analysis/patient';

export default {
  // 查询病人列表
  findPatientList(params) {
    return http.post(`${API_BASE}/findList`, params);
  },

  // 获取病人详情
  getPatientDetail(id) {
    return http.get(`${API_BASE}/detail`, { id });
  }
}; 
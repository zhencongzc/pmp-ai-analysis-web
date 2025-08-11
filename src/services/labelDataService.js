import http from './http';

const API = '/pmp-ai-analysis/ct-module/labelData/find';

export default {
  findLabelData(params) {
    return http.post(API, params);
  }
}; 
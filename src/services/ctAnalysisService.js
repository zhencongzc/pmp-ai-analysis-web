import http from './http';

const API_BASE = '/pmp-ai-analysis/ct-module/dicom';

export default {
  // 查询CT分析列表
  findCtAnalysis(params) {
    return http.post(`${API_BASE}/find`, params);
  },

  // 查看CT分析详情
  getCtAnalysisDetail(id) {
    return http.get(`${API_BASE}/detail`, { id });
  },

  // 批量上传DICOM文件
  uploadDicomFiles(files) {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('file', file);
      console.log(`添加文件 ${index + 1}:`, file.name, file.size, 'bytes');
    });
    console.log('FormData内容:', formData);
    return http.upload(`${API_BASE}/upload`, formData);
  },

  // 获取图片预览列表
  getGroupPicture(accessionNumber) {
    return http.get(`${API_BASE}/findGroupPicture`, { accessionNumber });
  },

  // 获取分析报告
  getAnalysisReport(accessionNumber) {
    return http.get(`${API_BASE}/findReport`, { accessionNumber });
  }
}; 
import axios from 'axios';
import router from '../router';

const service = axios.create({
  baseURL: 'http://60.205.166.16',
  timeout: 5000,
  headers: {
    'Accept': '*/*',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache'
  }
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 添加token到请求头
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = token;
    }
    console.log('请求配置:', config);
    return config;
  },
  error => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    console.log('响应数据:', response.data);
    return response.data;
  },
  error => {
    console.error('响应错误:', error);
    if (error.response) {
      // 处理401未授权错误，跳转到登录页
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('expireTime');
        router.push('/login');
      }
    } else if (error.message === 'Network Error') {
      console.error('网络错误，可能是跨域问题');
    }
    return Promise.reject(error);
  }
);

export default {
  get(url, params = {}, config = {}) {
    return service.get(url, { params, ...config });
  },
  post(url, data = {}, config = {}) {
    return service.post(url, data, config);
  },
  upload(url, formData, config = {}) {
    return service.post(url, formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        'Accept': 'application/json'
      },
      ...config
    });
  },
  download(url, params = {}, config = {}) {
    return service.get(url, { params, responseType: 'blob', ...config });
  }
};
<template>
  <div id="app">
    <el-container v-if="isLoggedIn">
      <el-header style="background: #545c64; color: white; line-height: 60px;">
        <div class="header-container">
          <el-menu 
            :default-active="$route.path" 
            mode="horizontal" 
            background-color="#545c64" 
            text-color="#fff" 
            active-text-color="#ffd04b"
            router
            class="main-menu"
          >
            <el-menu-item index="/">CT分析列表</el-menu-item>
            <el-menu-item index="/patient">病患管理</el-menu-item>
            <el-menu-item index="/label-data">标注数据</el-menu-item>
          </el-menu>
          <div class="user-actions">
            <el-dropdown @command="handleCommand">
              <span class="el-dropdown-link">
                <i class="el-icon-user"></i> 用户操作<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
    <router-view v-else /><!-- 未登录时只显示当前路由组件（登录页） -->
  </div>
</template>

<script>
import authService from './services/authService';

export default {
  name: 'App',
  data() {
    return {
      isLoggedIn: false
    };
  },
  created() {
    // 检查登录状态
    this.checkLoginStatus();
    // 监听路由变化，更新登录状态
    this.$router.beforeEach((to, from, next) => {
      this.checkLoginStatus();
      next();
    });
  },
  methods: {
    checkLoginStatus() {
      const token = localStorage.getItem('token');
      this.isLoggedIn = !!token;
    },
    async handleCommand(command) {
      if (command === 'logout') {
        try {
          // 调用登出接口
          await authService.logout();
          // 清除本地存储的token
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('expireTime');
          
          this.$message.success('已退出登录');
          // 跳转到登录页
          this.$router.push('/login');
        } catch (error) {
          console.error('登出错误:', error);
          this.$message.error('登出失败: ' + (error.message || '未知错误'));
        }
      }
    }
  }
};
</script>

<style>
#app {
  min-height: 100vh;
  background: #f5f7fa;
}

.el-header {
  padding: 0;
}

.el-main {
  padding: 0;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.main-menu {
  flex: 1;
}

.user-actions {
  margin-right: 20px;
}

.el-dropdown-link {
  color: white;
  cursor: pointer;
}

.el-dropdown-link:hover {
  color: #ffd04b;
}
</style>

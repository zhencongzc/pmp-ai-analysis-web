<template>
  <div class="patient-list">
    <el-card>
      <div slot="header">
        <span>病患管理</span>
      </div>
      
      <!-- 筛选表单 -->
      <el-form :inline="true" :model="filters" class="filter-form" @submit.native.prevent="onSearch">
        <div class="filter-row">
          <el-form-item label="病人ID" class="filter-item">
            <el-input v-model="filters.patientId" placeholder="请输入病人ID" clearable size="small" />
          </el-form-item>
          <el-form-item label="病人名称" class="filter-item">
            <el-input v-model="filters.patientName" placeholder="请输入病人名称" clearable size="small" />
          </el-form-item>
          <el-form-item label="性别" class="filter-item">
            <el-select v-model="filters.sex" placeholder="请选择性别" clearable size="small">
              <el-option label="男" value="M" />
              <el-option label="女" value="F" />
            </el-select>
          </el-form-item>
          <el-form-item label="开始时间" class="filter-item">
            <el-date-picker v-model="filters.dateStart" type="datetime" placeholder="选择开始时间" value-format="yyyy-MM-dd HH:mm:ss" size="small" />
          </el-form-item>
          <el-form-item label="结束时间" class="filter-item">
            <el-date-picker v-model="filters.dateEnd" type="datetime" placeholder="选择结束时间" value-format="yyyy-MM-dd HH:mm:ss" size="small" />
          </el-form-item>
        </div>
        <div class="filter-buttons">
          <el-button type="primary" @click="onSearch" size="small">查询</el-button>
          <el-button @click="onReset" size="small">重置</el-button>
        </div>
      </el-form>

      <!-- 数据表格 -->
      <el-table 
        :data="tableData" 
        style="width: 100%; margin-top: 20px;"
        border
        stripe
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
        :cell-style="{ borderColor: '#ebeef5' }"
        :row-class-name="tableRowClassName"
        v-loading="loading"
      >
        <el-table-column prop="patientId" label="病人ID" width="220" align="center" />
        <el-table-column prop="patientName" label="病人名称" width="200" align="center" />
        <el-table-column prop="sex" label="性别" width="180" align="center">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.sex === 'M'" type="primary" size="small">男</el-tag>
            <el-tag v-else-if="scope.row.sex === 'F'" type="danger" size="small">女</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="birthDay" label="出生年月" width="200" align="center" />
        <el-table-column prop="createTime" label="创建时间" width="250" align="center" />
        <el-table-column label="操作" width="120" align="center">
          <template slot-scope="scope">
            <el-button 
              type="text" 
              size="mini" 
              @click="showPatientDetail(scope.row.id)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div style="margin-top: 20px; text-align: right;">
        <el-pagination
          background
          layout="prev, pager, next, jumper, ->, total"
          :total="total"
          :page-size="filters.pageRow"
          :current-page.sync="filters.page"
          @current-change="onPageChange"
        />
      </div>
    </el-card>

    <!-- 病人详情弹窗 -->
    <el-dialog
      title="病人详情"
      :visible.sync="detailDialogVisible"
      width="50%"
      :before-close="handleDetailClose"
    >
      <div v-if="detailData" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="ID">{{ detailData.id }}</el-descriptions-item>
          <el-descriptions-item label="病人ID">{{ detailData.patientId }}</el-descriptions-item>
          <el-descriptions-item label="病人名称">{{ detailData.patientName }}</el-descriptions-item>
          <el-descriptions-item label="性别">
            <el-tag v-if="detailData.sex === 'M'" type="primary" size="small">男</el-tag>
            <el-tag v-else-if="detailData.sex === 'F'" type="danger" size="small">女</el-tag>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="出生年月">{{ detailData.birthDay }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ detailData.createTime }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import patientService from '../services/patientService';

export default {
  name: 'PatientList',
  data() {
    return {
      filters: {
        patientId: '',
        patientName: '',
        sex: '',
        dateStart: '',
        dateEnd: '',
        page: 1,
        pageRow: 10
      },
      tableData: [],
      total: 0,
      loading: false,
      detailDialogVisible: false,
      detailData: null
    };
  },
  methods: {
    async fetchData() {
      this.loading = true;
      try {
        const params = { ...this.filters };
        // 空字符串转null
        Object.keys(params).forEach(key => {
          if (params[key] === '') params[key] = null;
        });
        const res = await patientService.findPatientList(params);
        if (res && res.code === 200) {
          this.tableData = res.data || [];
          this.total = res.count || 0;
        }
      } catch (error) {
        console.error('获取数据失败:', error);
        this.$message.error('获取数据失败');
      } finally {
        this.loading = false;
      }
    },
    onSearch() {
      this.filters.page = 1;
      this.fetchData();
    },
    onReset() {
      this.filters = {
        patientId: '',
        patientName: '',
        sex: '',
        dateStart: '',
        dateEnd: '',
        page: 1,
        pageRow: 10
      };
      this.fetchData();
    },
    onPageChange(page) {
      this.filters.page = page;
      this.fetchData();
    },
    async showPatientDetail(id) {
      try {
        const res = await patientService.getPatientDetail(id);
        if (res && res.code === 200) {
          this.detailData = res.data;
          this.detailDialogVisible = true;
        }
      } catch (error) {
        console.error('获取详情失败:', error);
        this.$message.error('获取详情失败');
      }
    },
    handleDetailClose(done) {
      this.detailDialogVisible = false;
      this.detailData = null;
      done();
    },
    tableRowClassName() {
      return 'no-hover';
    }
  },
  mounted() {
    this.fetchData();
  }
};
</script>

<style scoped>
.patient-list {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.filter-form {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: flex-end;
  margin-bottom: 15px;
}

.filter-item {
  margin-bottom: 0;
  flex: 1;
  min-width: 180px;
}

.filter-item .el-form-item__label {
  font-size: 13px;
  padding-right: 8px;
  white-space: nowrap;
}

.filter-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}

.el-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.el-card__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px 8px 0 0;
  font-weight: bold;
}

.el-table {
  border-radius: 8px;
  overflow: hidden;
}

.el-table th {
  background: #f5f7fa !important;
  color: #606266;
  font-weight: 600;
}

.el-table td {
  border-color: #ebeef5;
}

/* 去掉表格行悬浮效果 */
.el-table .no-hover:hover > td {
  background-color: transparent !important;
}

.el-table .el-table__row:hover > td {
  background-color: transparent !important;
}

.detail-content {
  max-height: 500px;
  overflow-y: auto;
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}
</style> 
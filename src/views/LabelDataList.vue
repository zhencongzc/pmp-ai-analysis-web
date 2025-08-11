<template>
  <div class="label-data-list">
    <el-card>
      <div slot="header">
        <span>标注数据</span>
      </div>
      <el-form :inline="true" :model="filters" class="filter-form" @submit.native.prevent="onSearch">
        <div class="filter-row">
          <el-form-item label="设备名称" class="filter-item">
            <el-input v-model="filters.computerName" placeholder="请输入设备名称" clearable size="small" />
          </el-form-item>
          <el-form-item label="病人ID" class="filter-item">
            <el-input v-model="filters.patientId" placeholder="请输入病人ID" clearable size="small" />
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
      <el-table 
        :data="tableData" 
        style="width: 100%; margin-top: 20px;"
        border
        stripe
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
        :cell-style="{ borderColor: '#ebeef5' }"
        :row-class-name="tableRowClassName"
      >
        <el-table-column prop="computerName" label="设备名称" width="120" align="center" />
        <el-table-column prop="patientId" label="病人ID" width="120" align="center" />
        <el-table-column label="标签数据" min-width="300">
          <template slot-scope="scope">
            <div class="label-data-cell">
              <pre class="label-data-preview">{{ formatJsonPreview(scope.row.labelData) }}</pre>
              <el-button 
                type="text" 
                size="mini" 
                @click="showLabelDataDetail(scope.row.labelData)"
                style="margin-top: 5px;"
              >
                查看详情
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center" />
      </el-table>
      
      <!-- 标签数据详情弹窗 -->
      <el-dialog
        title="标签数据详情"
        :visible.sync="dialogVisible"
        width="60%"
        :before-close="handleClose"
      >
        <div class="label-data-detail">
          <pre>{{ formatJson(currentLabelData) }}</pre>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
        </span>
      </el-dialog>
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
  </div>
</template>

<script>
import labelDataService from '../services/labelDataService';
export default {
  name: 'LabelDataList',
  data() {
    return {
      filters: {
        computerName: '',
        patientId: '',
        dateStart: '',
        dateEnd: '',
        page: 1,
        pageRow: 10
      },
      tableData: [],
      total: 0,
      loading: false,
      dialogVisible: false,
      currentLabelData: {}
    };
  },
  methods: {
    async fetchData() {
      this.loading = true;
      const params = { ...this.filters };
      // 空字符串转null
      Object.keys(params).forEach(key => {
        if (params[key] === '') params[key] = null;
      });
      const res = await labelDataService.findLabelData(params);
      if (res && res.code === 200) {
        this.tableData = res.data || [];
        this.total = res.count || 0;
      }
      this.loading = false;
    },
    onSearch() {
      this.filters.page = 1;
      this.fetchData();
    },
    onReset() {
      this.filters = {
        computerName: '',
        patientId: '',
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
    formatJson(obj) {
      try {
        return JSON.stringify(obj, null, 2);
      } catch (e) {
        return '';
      }
    },
    formatJsonPreview(obj) {
      try {
        const jsonStr = JSON.stringify(obj, null, 2);
        const lines = jsonStr.split('\n');
        if (lines.length <= 2) {
          return jsonStr;
        }
        return lines.slice(0, 2).join('\n') + '\n...';
      } catch (e) {
        return '';
      }
    },
    showLabelDataDetail(labelData) {
      this.currentLabelData = labelData;
      this.dialogVisible = true;
    },
    handleClose(done) {
      this.dialogVisible = false;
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
.label-data-list {
  max-width: 1400px;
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

/* 标签数据单元格样式 */
.label-data-cell {
  padding: 8px;
}

.label-data-preview {
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.4;
  max-height: 60px;
  overflow: hidden;
}

/* 标签数据详情弹窗样式 */
.label-data-detail {
  max-height: 400px;
  overflow-y: auto;
  background: #f8f9fa;
  padding: 16px;
  border-radius: 4px;
}

.label-data-detail pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}
</style> 
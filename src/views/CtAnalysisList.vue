<template>
  <div class="ct-analysis-list">
    <el-card>
      <div slot="header">
        <span>CT分析列表</span>
        <el-button 
          type="primary" 
          size="small" 
          style="float: right; margin-left: 10px;"
          @click="showUploadDialog"
        >
          添加
        </el-button>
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
        <el-table-column prop="patientId" label="病人ID" width="150" align="center" />
        <el-table-column prop="patientName" label="病人名称" width="150" align="center" />
        <el-table-column prop="accessionNumber" label="医院唯一标识号" width="180" align="center" />
        <el-table-column prop="seriesNumber" label="系列编号" width="80" align="center" />
        <el-table-column prop="instanceNumber" label="实例编号" width="80" align="center" />
        <el-table-column prop="seriesDate" label="CT扫描日期" width="150" align="center" />
        <el-table-column prop="modality" label="成像模态" width="110" align="center" />
        <el-table-column prop="createTime" label="创建时间" width="177" align="center" />
        <el-table-column label="操作" width="360" align="center">
          <template slot-scope="scope">
            <el-button 
              type="text" 
              size="mini" 
              @click="showDetail(scope.row.id)"
            >
              查看详情
            </el-button>
            <el-button 
              type="text" 
              size="mini" 
              @click="previewImages(scope.row.accessionNumber)"
              :disabled="!scope.row.accessionNumber"
            >
              预览图片
            </el-button>
            <el-button 
              type="text" 
              size="mini" 
              @click="downloadDicom(scope.row.dicomPath)"
              :disabled="!scope.row.dicomPath"
            >
              下载原DICOM
            </el-button>
            <el-button 
              type="text" 
              size="mini" 
              @click="showAnalysisReport(scope.row.accessionNumber)"
              :disabled="!scope.row.accessionNumber"
            >
              分析报告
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

    <!-- 详情弹窗 -->
    <el-dialog
      title="CT分析详情"
      :visible.sync="detailDialogVisible"
      width="70%"
      :before-close="handleDetailClose"
    >
      <div v-if="detailData" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="ID">{{ detailData.id }}</el-descriptions-item>
          <el-descriptions-item label="全球唯一标识符">{{ detailData.sopInstanceUid }}</el-descriptions-item>
          <el-descriptions-item label="病人ID">{{ detailData.patientId }}</el-descriptions-item>
          <el-descriptions-item label="病人名称">{{ detailData.patientName }}</el-descriptions-item>
          <el-descriptions-item label="医院唯一标识号">{{ detailData.accessionNumber }}</el-descriptions-item>
          <el-descriptions-item label="研究编号">{{ detailData.studyId }}</el-descriptions-item>
          <el-descriptions-item label="系列编号">{{ detailData.seriesNumber }}</el-descriptions-item>
          <el-descriptions-item label="实例编号">{{ detailData.instanceNumber }}</el-descriptions-item>
          <el-descriptions-item label="CT扫描日期">{{ detailData.seriesDate }}</el-descriptions-item>
          <el-descriptions-item label="CT扫描时间">{{ detailData.seriesTime }}</el-descriptions-item>
          <el-descriptions-item label="研究描述">{{ detailData.studyDescription }}</el-descriptions-item>
          <el-descriptions-item label="成像模态">{{ detailData.modality }}</el-descriptions-item>
          <el-descriptions-item label="系列描述">{{ detailData.seriesDescription }}</el-descriptions-item>
          <el-descriptions-item label="行数">{{ detailData.rows }}</el-descriptions-item>
          <el-descriptions-item label="列数">{{ detailData.columns }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ detailData.createTime }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 上传弹窗 -->
    <el-dialog
      title="批量上传DICOM文件"
      :visible.sync="uploadDialogVisible"
      width="50%"
      :before-close="handleUploadClose"
    >
      <!-- Android WebView环境 -->
      <div v-if="isAndroidWebView" class="android-upload">
        <div class="upload-area" @click="triggerAndroidFileSelect">
          <i class="el-icon-upload"></i>
          <div class="upload-text">点击选择DICOM文件</div>
          <div class="upload-tip">支持选择多个.dcm文件</div>
        </div>
        <input 
          ref="androidFileInput"
          type="file" 
          multiple 
          accept=".dcm"
          @change="handleAndroidFileChange"
          style="display: none;"
        />
        <div class="file-list" v-if="androidFileList.length > 0">
          <div class="file-item" v-for="(file, index) in androidFileList" :key="index">
            <span class="file-name">{{ file.name }}</span>
            <el-button 
              type="text" 
              size="mini" 
              @click="removeAndroidFile(index)"
              style="color: #f56c6c;"
            >
              删除
            </el-button>
          </div>
        </div>
      </div>
      
      <!-- 普通浏览器环境 -->
      <el-upload
        v-else
        ref="upload"
        action="javascript:void(0)"
        :auto-upload="false"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        :file-list="fileList"
        multiple
        accept=".dcm"
        drag
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip" slot="tip">只能上传dcm文件</div>
      </el-upload>
      
      <span slot="footer" class="dialog-footer">
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="isAndroidWebView ? uploadAndroidFiles() : uploadFiles()" 
          :loading="uploading"
        >
          上传
        </el-button>
      </span>
    </el-dialog>

    <!-- 图片预览弹窗 -->
    <el-dialog
      title="图片预览"
      :visible.sync="imagePreviewVisible"
      width="80%"
      :before-close="handleImagePreviewClose"
    >
      <div v-if="imageList.length > 0" class="image-preview-container">
        <div class="image-preview-header">
          <span>共 {{ imageList.length }} 张图片</span>
          <el-button 
            type="text" 
            size="small" 
            @click="downloadAllImages"
            :loading="downloadingAll"
          >
            下载全部
          </el-button>
        </div>
        <div class="image-grid">
          <div 
            v-for="(image, index) in imageList" 
            :key="index" 
            class="image-item"
            @click="previewSingleImage(image, index)"
          >
            <img :src="image" :alt="`图片${index + 1}`" />
            <div class="image-overlay">
              <span class="image-index">{{ index + 1 }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="no-images">
        <i class="el-icon-picture-outline"></i>
        <p>暂无预览图片</p>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="imagePreviewVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 单张图片预览弹窗 -->
    <el-dialog
      title="图片详情"
      :visible.sync="singleImageVisible"
      width="60%"
      :before-close="handleSingleImageClose"
    >
      <div v-if="currentImage" class="single-image-container">
        <img :src="currentImage" :alt="`图片${currentImageIndex + 1}`" class="single-image" />
        <div class="image-navigation">
          <el-button 
            icon="el-icon-arrow-left" 
            @click="prevImage"
            :disabled="currentImageIndex === 0"
          >
            上一张
          </el-button>
          <span class="image-counter">{{ currentImageIndex + 1 }} / {{ imageList.length }}</span>
          <el-button 
            icon="el-icon-arrow-right" 
            @click="nextImage"
            :disabled="currentImageIndex === imageList.length - 1"
          >
            下一张
          </el-button>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="downloadCurrentImage">下载当前图片</el-button>
        <el-button @click="singleImageVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 分析报告弹窗 -->
    <el-dialog
      title="CT分析报告"
      :visible.sync="reportDialogVisible"
      width="70%"
      :before-close="handleReportClose"
    >
      <div v-if="reportData" class="report-content">
        <!-- 基本信息 -->
        <el-card class="report-section">
          <div slot="header">
            <span>基本信息</span>
          </div>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <label>病人ID：</label>
                <span>{{ reportData.patientId }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <label>病人名称：</label>
                <span>{{ reportData.patientName }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <label>医院唯一标识号：</label>
                <span>{{ reportData.accessionNumber }}</span>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 分析结果 -->
        <el-card class="report-section">
          <div slot="header">
            <span>分析结果</span>
          </div>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="result-item">
                <label>检测结果：</label>
                <el-tag :type="reportData.isPositive === 1 ? 'danger' : 'success'" size="medium">
                  {{ reportData.isPositive === 1 ? '阳性' : '阴性' }}
                </el-tag>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="result-item">
                <label>阳性概率：</label>
                <span class="probability">{{ (reportData.positiveRate * 100).toFixed(1) }}%</span>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- PCI评分详情 -->
        <el-card class="report-section">
          <div slot="header">
            <span>PCI评分详情</span>
            <el-tag type="primary" style="margin-left: 10px;">总分：{{ reportData.pciScore }}</el-tag>
          </div>
          <div class="pci-grid">
            <div class="pci-item">
              <label>中央区域：</label>
              <el-tag :type="getPciTagType(reportData.pci0Central)">{{ reportData.pci0Central }}</el-tag>
            </div>
            <div class="pci-item">
              <label>右上区域：</label>
              <el-tag :type="getPciTagType(reportData.pci1RightUpper)">{{ reportData.pci1RightUpper }}</el-tag>
            </div>
            <div class="pci-item">
              <label>上腹部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci2Epigastrium)">{{ reportData.pci2Epigastrium }}</el-tag>
            </div>
            <div class="pci-item">
              <label>左上区域：</label>
              <el-tag :type="getPciTagType(reportData.pci3LeftUpper)">{{ reportData.pci3LeftUpper }}</el-tag>
            </div>
            <div class="pci-item">
              <label>左侧腹部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci4LeftFlank)">{{ reportData.pci4LeftFlank }}</el-tag>
            </div>
            <div class="pci-item">
              <label>左下区域：</label>
              <el-tag :type="getPciTagType(reportData.pci5LeftLower)">{{ reportData.pci5LeftLower }}</el-tag>
            </div>
            <div class="pci-item">
              <label>盆腔区域：</label>
              <el-tag :type="getPciTagType(reportData.pci6Pelvis)">{{ reportData.pci6Pelvis }}</el-tag>
            </div>
            <div class="pci-item">
              <label>右下区域：</label>
              <el-tag :type="getPciTagType(reportData.pci7RightLower)">{{ reportData.pci7RightLower }}</el-tag>
            </div>
            <div class="pci-item">
              <label>右侧腹部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci8RightFlank)">{{ reportData.pci8RightFlank }}</el-tag>
            </div>
            <div class="pci-item">
              <label>空肠上部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci9UpperJejunum)">{{ reportData.pci9UpperJejunum }}</el-tag>
            </div>
            <div class="pci-item">
              <label>空肠下部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci10LowerJejunum)">{{ reportData.pci10LowerJejunum }}</el-tag>
            </div>
            <div class="pci-item">
              <label>回肠上部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci11UpperIleum)">{{ reportData.pci11UpperIleum }}</el-tag>
            </div>
            <div class="pci-item">
              <label>回肠下部区域：</label>
              <el-tag :type="getPciTagType(reportData.pci12LowerIleum)">{{ reportData.pci12LowerIleum }}</el-tag>
            </div>
          </div>
        </el-card>

        <!-- 时间信息 -->
        <el-card class="report-section">
          <div slot="header">
            <span>时间信息</span>
          </div>
          <div class="info-item">
            <label>创建时间：</label>
            <span>{{ reportData.createTime }}</span>
          </div>
        </el-card>
      </div>
      <div v-else class="no-report">
        <i class="el-icon-document"></i>
        <p>暂无分析报告</p>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="reportDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ctAnalysisService from '../services/ctAnalysisService';

export default {
  name: 'CtAnalysisList',
  data() {
    return {
      filters: {
        patientId: '',
        patientName: '',
        dateStart: '',
        dateEnd: '',
        page: 1,
        pageRow: 10
      },
      tableData: [],
      total: 0,
      loading: false,
      detailDialogVisible: false,
      detailData: null,
      uploadDialogVisible: false,
      fileList: [],
      uploading: false,
      // Android WebView相关
      isAndroidWebView: false,
      androidFileList: [],
      // 图片预览相关
      imagePreviewVisible: false,
      singleImageVisible: false,
      imageList: [],
      currentImage: '',
      currentImageIndex: 0,
      downloadingAll: false,
      // 分析报告相关
      reportDialogVisible: false,
      reportData: null
    };
  },
  methods: {
    // 检测是否为Android WebView环境
    detectAndroidWebView() {
      const userAgent = navigator.userAgent.toLowerCase();
      const isAndroid = /android/.test(userAgent);
      const isWebView = /wv/.test(userAgent) || /webview/.test(userAgent);
      this.isAndroidWebView = isAndroid && isWebView;
      console.log('检测到环境:', { isAndroid, isWebView, isAndroidWebView: this.isAndroidWebView });
    },
    
    async fetchData() {
      this.loading = true;
      try {
        const params = { ...this.filters };
        // 空字符串转null
        Object.keys(params).forEach(key => {
          if (params[key] === '') params[key] = null;
        });
        const res = await ctAnalysisService.findCtAnalysis(params);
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
    async showDetail(id) {
      try {
        const res = await ctAnalysisService.getCtAnalysisDetail(id);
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
    showUploadDialog() {
      this.uploadDialogVisible = true;
      this.fileList = [];
      this.androidFileList = [];
    },
    handleUploadClose(done) {
      this.uploadDialogVisible = false;
      this.fileList = [];
      this.androidFileList = [];
      done();
    },
    handleFileChange(file, fileList) {
      this.fileList = fileList;
    },
    handleFileRemove(file, fileList) {
      this.fileList = fileList;
    },
    // Android WebView文件处理
    handleAndroidFileChange(event) {
      const files = Array.from(event.target.files);
      this.androidFileList = files;
      console.log('Android文件选择:', files.length, '个文件');
    },
    removeAndroidFile(index) {
      this.androidFileList.splice(index, 1);
      // 清空input的value，允许重新选择相同文件
      this.$refs.androidFileInput.value = '';
    },
    triggerAndroidFileSelect() {
      this.$refs.androidFileInput.click();
    },
    async uploadFiles() {
      if (this.fileList.length === 0) {
        this.$message.warning('请选择要上传的文件');
        return;
      }
      
      this.uploading = true;
      try {
        const files = this.fileList.map(item => item.raw);
        console.log('准备上传文件:', files.length, '个文件');
        const res = await ctAnalysisService.uploadDicomFiles(files);
        console.log('上传响应:', res);
        
        if (res && res.code === 200) {
          this.$message.success(`成功上传 ${files.length} 个文件`);
          this.uploadDialogVisible = false;
          this.fileList = [];
          this.fetchData(); // 刷新列表
        } else {
          this.$message.error((res && res.message) || '上传失败');
        }
      } catch (error) {
        console.error('上传失败:', error);
        this.$message.error('上传失败: ' + (error.message || '网络错误'));
      } finally {
        this.uploading = false;
      }
    },
    // Android WebView文件上传
    async uploadAndroidFiles() {
      if (this.androidFileList.length === 0) {
        this.$message.warning('请选择要上传的文件');
        return;
      }
      
      this.uploading = true;
      try {
        console.log('准备上传Android文件:', this.androidFileList.length, '个文件');
        const res = await ctAnalysisService.uploadDicomFiles(this.androidFileList);
        console.log('Android上传响应:', res);
        
        if (res && res.code === 200) {
          this.$message.success(`成功上传 ${this.androidFileList.length} 个文件`);
          this.uploadDialogVisible = false;
          this.androidFileList = [];
          this.fetchData(); // 刷新列表
        } else {
          this.$message.error((res && res.message) || '上传失败');
        }
      } catch (error) {
        console.error('Android上传失败:', error);
        this.$message.error('上传失败: ' + (error.message || '网络错误'));
      } finally {
        this.uploading = false;
      }
    },
    tableRowClassName() {
      return 'no-hover';
    },
    // 预览图片列表
    async previewImages(accessionNumber) {
      if (!accessionNumber) {
        this.$message.warning('暂无图片数据');
        return;
      }
      
      try {
        const res = await ctAnalysisService.getGroupPicture(accessionNumber);
        if (res && res.code === 200 && res.data && res.data.length > 0) {
          // 拼接完整的图片URL
          const baseUrl = 'http://60.205.166.16';
          this.imageList = res.data.map(path => baseUrl + path);
          this.imagePreviewVisible = true;
        } else {
          this.$message.warning('暂无预览图片');
        }
      } catch (error) {
        console.error('获取图片列表失败:', error);
        this.$message.error('获取图片列表失败');
      }
    },
    downloadDicom(dicomPath) {
      if (!dicomPath) {
        this.$message.warning('暂无下载链接');
        return;
      }
      
      // 创建一个隐藏的a标签来下载文件
      const link = document.createElement('a');
      link.href = dicomPath;
      link.download = ''; // 让浏览器自动获取文件名
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.$message.success('开始下载DICOM文件');
    },
    // 图片预览相关方法
    handleImagePreviewClose(done) {
      this.imagePreviewVisible = false;
      this.imageList = [];
      done();
    },
    handleSingleImageClose(done) {
      this.singleImageVisible = false;
      this.currentImage = '';
      this.currentImageIndex = 0;
      done();
    },
    previewSingleImage(image, index) {
      this.currentImage = image;
      this.currentImageIndex = index;
      this.singleImageVisible = true;
    },
    prevImage() {
      if (this.currentImageIndex > 0) {
        this.currentImageIndex--;
        this.currentImage = this.imageList[this.currentImageIndex];
      }
    },
    nextImage() {
      if (this.currentImageIndex < this.imageList.length - 1) {
        this.currentImageIndex++;
        this.currentImage = this.imageList[this.currentImageIndex];
      }
    },
    downloadCurrentImage() {
      if (!this.currentImage) return;
      
      const link = document.createElement('a');
      link.href = this.currentImage;
      link.download = `image_${this.currentImageIndex + 1}.png`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.$message.success('开始下载当前图片');
    },
    downloadAllImages() {
      if (this.imageList.length === 0) return;
      
      this.downloadingAll = true;
      
      // 使用JSZip库下载所有图片（如果可用）
      if (typeof JSZip !== 'undefined') {
        this.downloadImagesAsZip();
      } else {
        // 逐个下载
        this.downloadImagesOneByOne();
      }
    },
    downloadImagesAsZip() {
      // 这里可以集成JSZip库来打包下载
      // 暂时使用逐个下载的方式
      this.downloadImagesOneByOne();
    },
    downloadImagesOneByOne() {
      this.imageList.forEach((image, index) => {
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = image;
          link.download = `image_${index + 1}.png`;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 100); // 延迟下载避免浏览器阻止
      });
      
      this.$message.success(`开始下载 ${this.imageList.length} 张图片`);
      this.downloadingAll = false;
    },
    // 分析报告相关方法
    async showAnalysisReport(accessionNumber) {
      if (!accessionNumber) {
        this.$message.warning('暂无分析报告数据');
        return;
      }
      
      try {
        const res = await ctAnalysisService.getAnalysisReport(accessionNumber);
        if (res && res.code === 200 && res.data) {
          this.reportData = res.data;
          this.reportDialogVisible = true;
        } else {
          this.$message.warning('暂无分析报告');
        }
      } catch (error) {
        console.error('获取分析报告失败:', error);
        this.$message.error('获取分析报告失败');
      }
    },
    handleReportClose(done) {
      this.reportDialogVisible = false;
      this.reportData = null;
      done();
    },
    getPciTagType(score) {
      if (score >= 3) return 'danger';
      if (score >= 2) return 'warning';
      return 'success';
    }
  },
  mounted() {
    this.detectAndroidWebView();
    this.fetchData();
  }
};
</script>

<style scoped>
.ct-analysis-list {
  max-width: 1480px;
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

/* Android WebView上传样式 */
.android-upload {
  padding: 20px;
}

.upload-area {
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  text-align: center;
  padding: 40px 20px;
  transition: border-color 0.3s;
}

.upload-area:hover {
  border-color: #409eff;
}

.upload-area i {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
  display: block;
}

.upload-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.upload-tip {
  font-size: 12px;
  color: #c0c4cc;
}

.file-list {
  margin-top: 20px;
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 10px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.file-item:last-child {
  border-bottom: none;
}

.file-name {
  flex: 1;
  margin-right: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 图片预览样式 */
.image-preview-container {
  max-height: 600px;
  overflow-y: auto;
}

.image-preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.image-item {
  position: relative;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.image-item:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.image-item img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  display: block;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.image-index {
  color: white;
  font-size: 18px;
  font-weight: bold;
}

.no-images {
  text-align: center;
  padding: 40px;
  color: #909399;
}

.no-images i {
  font-size: 48px;
  margin-bottom: 16px;
  display: block;
}

.single-image-container {
  text-align: center;
}

.single-image {
  max-width: 100%;
  max-height: 500px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.image-navigation {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  gap: 20px;
}

.image-counter {
  font-size: 16px;
  color: #606266;
  min-width: 80px;
  text-align: center;
}

/* 分析报告样式 */
.report-content {
  max-height: 600px;
  overflow-y: auto;
}

.report-section {
  margin-bottom: 20px;
}

.report-section:last-child {
  margin-bottom: 0;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.info-item label {
  font-weight: bold;
  color: #606266;
  min-width: 120px;
  margin-right: 10px;
}

.info-item span {
  color: #303133;
}

.result-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.result-item label {
  font-weight: bold;
  color: #606266;
  min-width: 100px;
  margin-right: 10px;
}

.probability {
  font-size: 18px;
  font-weight: bold;
  color: #e6a23c;
}

.pci-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.pci-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
}

.pci-item label {
  font-weight: bold;
  color: #606266;
  flex: 1;
}

.pci-item .el-tag {
  min-width: 40px;
  text-align: center;
}

.no-report {
  text-align: center;
  padding: 40px;
  color: #909399;
}

.no-report i {
  font-size: 48px;
  margin-bottom: 16px;
  display: block;
}
</style> 
// Vue 3 主应用
const { createApp } = Vue

// 主应用组件
const App = {
  data() {
    return {
      currentPage: Utils.getCurrentPage(), // 从URL获取当前页面
      showConfigModal: false,
      showLicenseModal: false,
      showResultModal: false,
      showPowerConfModal: false,

      powerConfContent: '',
      isGenerating: false,
      config: {
        licenseName: '',
        assigneeName: ''
      },
      licenseConfig: {
        expiryDate: '',
        licenseType: 'PERPETUAL',
        userCount: 1
      },
      licenseTypes: Object.values(Utils.LicenseType),
      selectedItem: null,
      licenseHistoryConfigKey: {},
      generatedLicense: '',
      currentPageNum: 1,
      pageSize: 10,
      currentRecordTab: 'code', // 当前记录页面的 Tab: 'code' 或 'plugin'
      pluginUpdatePageNum: 1,
      // 插件分页数据（服务端分页）
      pluginPage: { list: [], total: 0, pageNum: 1, pageSize: 12, pages: 0 },
      pluginPageNum: 1,
      pluginPageSize: 12,
      pluginTotal: 0,          // 无搜索关键字时的插件总数
      pluginSearchQuery: '',   // 插件搜索输入框内容（输入时不自动查询，点击搜索按钮/回车后生效）
      pluginKeyword: '',       // 已生效的插件搜索关键字（实际参与查询）
      pluginResultKeyword: '', // 当前列表结果对应的关键字（徽标/空态/特殊卡片以此为准，避免请求期间闪烁）
      pluginLoading: false,
      pluginRequestSeq: 0,     // 请求序号，用于丢弃过期响应
      products: [],
      pluginsUpdateTime: [],
      productsUpdateTime: [],
      filteredProducts: [],
      lastPluginUpdateTime: "",
      lastProductUpdateTime: "",
      version: "",
      searchQuery: '',
      navItems: [
        { id: 'home', name: '首页', icon: 'fas fa-home', show: true },
        { id: 'usage', name: '说明', icon: 'fas fa-book', show: true },
        { id: 'products', name: '产品', icon: 'fas fa-cube', show: true },
        { id: 'plugins', name: '插件', icon: 'fas fa-puzzle-piece', show: true },
        { id: 'records', name: '记录', icon: 'fas fa-history', show: true },
        { id: 'sponsor', name: '赞助', icon: 'fas fa-heart', show: false }
      ],
      showBackToTop: false
    }
  },

  computed: {
    serverUrl() {
      return `${window.location.origin}`
    },

    jrebelServerUrl() {
      const uuid = Utils.generateUUID()
      return `${window.location.origin}/${uuid}`
    },

    // 插件更新时间倒序排序
    sortedPluginsUpdateTime() {
      return [...this.pluginsUpdateTime].sort((a, b) => {
        return new Date(b.updateTime) - new Date(a.updateTime);
      });
    },

    // 插件更新时间分页
    paginatedPluginsUpdateTime() {
      const start = (this.pluginUpdatePageNum - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.sortedPluginsUpdateTime.slice(start, end);
    },

    // 插件更新时间总页数
    pluginUpdateTotalPages() {
      return Math.ceil(this.sortedPluginsUpdateTime.length / this.pageSize);
    },

    // 特殊产品：All Jetbrains's Product Or Plugin（productCode 为空）
    specialProduct() {
      return this.products.find(product => product.productCode === '') || null
    },

    // 插件分页页码按钮（页数较多时显示省略号）
    pluginPageItems() {
      const total = this.pluginPage.pages || 0
      const current = this.pluginPage.pageNum || 1
      if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1)
      }
      let start = Math.max(2, current - 1)
      let end = Math.min(total - 1, current + 1)
      if (current <= 4) {
        start = 2
        end = 5
      } else if (current >= total - 3) {
        start = total - 4
        end = total - 1
      }
      const items = [1]
      if (start > 2) items.push('...')
      for (let i = start; i <= end; i++) items.push(i)
      if (end < total - 1) items.push('...')
      items.push(total)
      return items
    }
  },

  watch: {
    searchQuery(newQuery) {
      this.filterItems(newQuery)
    },

    currentPage(newPage) {
      this.searchQuery = ''
      // 重置过滤结果
      this.filteredProducts = [...this.products]
      if (newPage === 'plugins') {
        this.pluginPageNum = 1
        this.loadPlugins()
      } else {
        // 离开插件页时清空搜索条件，返回时展示全量列表
        this.pluginSearchQuery = ''
        this.pluginKeyword = ''
        this.pluginResultKeyword = ''
      }
      // 页面切换时滚动到顶部
      this.scrollToTop()
    }
  },

  mounted() {
    // 加载激活配置项
    this.loadConfig()
    // 加载产品列表
    this.loadProducts()
    // 加载插件列表
    this.loadPlugins()
    // 加载产品更新时间
    this.loadProductUpdateTime()
    // 加载插件更新时间
    this.loadPluginUpdateTime()
    // 加载支持的最高激活版本
    this.loadCommonVersion()
    // 加载授权历史
    this.loadLicenseHistory()
    // 设置默认过期时间
    this.setDefaultExpiryDate()

    // 加载主题设置
    Utils.loadTheme()
    

    // 监听路由变化
    this.handleHashChange = () => {
      this.currentPage = Utils.getCurrentPage()
    }

    Utils.onHashChange(this.handleHashChange)

    // 监听滚动事件
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop
      this.showBackToTop = scrollTop > 300
    }

    // 监听滚动事件
    window.addEventListener('scroll', handleScroll)

    // 保存函数引用以便清理
    this._handleScroll = handleScroll
    
    // 监听 ESC 键关闭弹窗
    this._handleKeydown = (event) => {
      if (event.key === 'Escape' || event.keyCode === 27) {
        this.closeAllModals()
      }
    }
    window.addEventListener('keydown', this._handleKeydown)

    // 将实例暴露到 window 对象
    window.app = this
  },

  beforeUnmount() {
    // 清理路由监听器
    if (this.handleHashChange) {
      Utils.removeHashChangeListener(this.handleHashChange)
    }

    // 清理滚动事件监听器
    if (this._handleScroll) {
      window.removeEventListener('scroll', this._handleScroll)
      document.removeEventListener('scroll', this._handleScroll)
    }
    
    // 清理键盘事件监听器
    if (this._handleKeydown) {
      window.removeEventListener('keydown', this._handleKeydown)
    }
  },

  methods: {
    // 关闭所有弹窗
    closeAllModals() {
      this.showConfigModal = false
      this.showLicenseModal = false
      this.showResultModal = false
      this.showPowerConfModal = false
    },
    
    // 配置相关
    loadConfig() {
      const config = StorageService.getConfig()
      if (StorageService.isConfigured()) {
        this.config = config
      } else {
        this.showConfigModal = true
      }
    },

    saveConfig() {
      // 清洗函数：替换换行符、制表符、双引号和反斜杠为空，并去除首尾空格
      const cleanText = (str) => {
        if (!str) return '';
        return String(str)
            .replace(/[\r\n\t"\\]/g, '') // 去除 \r, \n, \t, " 以及 \
            .trim();                     // 去除首尾多余空格
      };
      this.config.licenseName = cleanText(this.config.licenseName);
      this.config.assigneeName = cleanText(this.config.assigneeName);

      if (this.config.licenseName && this.config.assigneeName) {
        StorageService.saveConfig(this.config.licenseName, this.config.assigneeName)
        this.showConfigModal = false
        Utils.showNotification('配置保存成功')
        // configKey 由许可证名称与被许可人拼接而成，配置变化后重新加载授权历史
        this.loadLicenseHistory()
      }else {
        // 可选：增加未通过校验时的提示
        Utils.showNotification('授权名称与被授权人不能为空', 'warning');
      }
    },

    // 数据加载
    async loadProducts() {
      try {
        this.products = await ApiService.getProducts()
        this.filteredProducts = [...this.products]
      } catch (error) {
        console.error('加载产品列表失败:', error)
        Utils.showNotification('加载产品列表失败', 'error')
      }
    },

    // 分页加载插件（服务端分页 + 关键字搜索）
    async loadPlugins() {
      const seq = ++this.pluginRequestSeq
      const keyword = this.pluginKeyword
      this.pluginLoading = true
      try {
        const res = await ApiService.getPlugins(this.pluginPageNum, this.pluginPageSize, keyword)
        // 丢弃过期响应（如连续输入搜索词时先发后至的请求）
        if (seq !== this.pluginRequestSeq) {
          return
        }
        if (res && res.success && res.value) {
          const page = res.value
          // 页码越界（例如数据量减少）时回退到最后一页
          if (page.total > 0 && page.pages > 0 && this.pluginPageNum > page.pages) {
            this.pluginPageNum = page.pages
            this.loadPlugins()
            return
          }
          this.pluginPage = page
          this.pluginPageNum = page.pageNum || this.pluginPageNum
          this.pluginPageSize = page.pageSize || this.pluginPageSize
          this.pluginResultKeyword = keyword
          // 无搜索关键字时记录插件总数，用于展示 命中数/总数
          if (!keyword) {
            this.pluginTotal = page.total
          }
        } else {
          this.pluginPage = { list: [], total: 0, pageNum: 1, pageSize: this.pluginPageSize, pages: 0 }
          this.pluginResultKeyword = keyword
          Utils.showNotification((res && res.msg) || '加载插件列表失败', 'error')
        }
      } catch (error) {
        if (seq === this.pluginRequestSeq) {
          console.error('加载插件列表失败:', error)
          Utils.showNotification('加载插件列表失败', 'error')
        }
      } finally {
        if (seq === this.pluginRequestSeq) {
          this.pluginLoading = false
        }
      }
    },

    // 点击搜索按钮 / 输入框回车：以当前输入内容从第一页查询
    searchPlugins() {
      this.pluginKeyword = this.pluginSearchQuery.trim()
      this.pluginPageNum = 1
      this.loadPlugins()
      this.scrollToPluginListTop()
    },
    // 清除搜索条件并恢复全量列表
    clearPluginSearch() {
      this.pluginSearchQuery = ''
      if (!this.pluginKeyword) {
        return
      }
      this.pluginKeyword = ''
      this.pluginPageNum = 1
      this.loadPlugins()
      this.scrollToPluginListTop()
    },

    // 插件分页跳转
    goToPluginPage(page) {
      const totalPages = this.pluginPage.pages || 0
      if (page < 1 || page > totalPages || page === this.pluginPageNum) {
        return
      }
      this.pluginPageNum = page
      this.loadPlugins()
      this.scrollToPluginListTop()
    },
    prevPluginPage() {
      this.goToPluginPage(this.pluginPageNum - 1)
    },
    nextPluginPage() {
      this.goToPluginPage(this.pluginPageNum + 1)
    },
    // 切换每页条数
    changePluginPageSize() {
      this.pluginPageNum = 1
      this.loadPlugins()
      this.scrollToPluginListTop()
    },
    // 滚动到插件列表顶部
    scrollToPluginListTop() {
      const el = this.$refs.pluginListTop
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        this.scrollToTop()
      }
    },

    async loadPluginUpdateTime() {
      try {
        this.pluginsUpdateTime = await ApiService.getPluginUpdateTime()
        // 获取数组最后一个元素的更新时间
        if (this.pluginsUpdateTime && this.pluginsUpdateTime.length > 0) {
          const lastItem = this.pluginsUpdateTime[this.pluginsUpdateTime.length - 1]
          this.lastPluginUpdateTime = lastItem.updateTime || ''
        }
      } catch (error) {
        console.error('加载插件更新时间失败:', error)
      }
    },

    async getPluginUpdateTime() {
      await this.loadPluginUpdateTime()
      Utils.showNotification('更新时间已刷新', 'success')
    },

    async loadProductUpdateTime() {
      try {
        this.productsUpdateTime = await ApiService.getProductUpdateTime()
        // 获取数组最后一个元素的更新时间
        if (this.productsUpdateTime && this.productsUpdateTime.length > 0) {
          const lastItem = this.productsUpdateTime[this.productsUpdateTime.length - 1]
          this.lastProductUpdateTime = lastItem.updateTime || ''
        }
      } catch (error) {
        console.error('加载插件更新时间失败:', error)
      }
    },

    async getProductUpdateTime() {
      await this.loadProductUpdateTime()
      Utils.showNotification('更新时间已刷新', 'success')
    },

    async loadCommonVersion() {
      try {
        this.version = await ApiService.getCommonVersion()
      } catch (error) {
        console.error('加载版本失败:', error)
      }
    },

    // 搜索功能（产品页为本地过滤；插件页为服务端搜索，见 loadPlugins）
    filterItems(query) {
      if (this.currentPage !== 'products') {
        return
      }
      const searchTerm = query.toLowerCase().trim().replaceAll(' ', '')
      this.filteredProducts = this.products.filter((product) =>
        product.name.toLowerCase().replaceAll(' ', '').includes(searchTerm) ||
        (product.description && product.description.toLowerCase().replaceAll(' ', '').includes(searchTerm))
      )
    },

    // 选择产品/插件
    selectProduct(product) {
      this.selectedItem = product
      this.showLicenseModal = true
    },

    selectPlugin(plugin) {
      this.selectedItem = plugin
      this.showLicenseModal = true
    },

    openLink(object) {
      // 在新标签页打开链接
      if (object.link) {
        window.open(object.link, '_blank')
      }
    },

    setExpiryDate(days) {
      const date = new Date()
      date.setDate(date.getDate() + parseInt(days))
      this.licenseConfig.expiryDate = date.toISOString().split('T')[0]
    },

    // 生成激活码
    async generateLicense() {
      // configKey 由许可证名称与被许可人拼接而成（licenseName,assigneeName）
      const configKey = StorageService.buildConfigKey(this.config.licenseName, this.config.assigneeName)
      if (!configKey) {
        Utils.showNotification('请先配置许可证名称与被许可人', 'warning')
        this.showConfigModal = true
        return
      }

      this.isGenerating = true
      try {
        const result = await ApiService.generateLicense(
            configKey,
            this.selectedItem.productCode,
            this.config.licenseName,
            this.config.assigneeName,
            this.licenseConfig.expiryDate,
            this.licenseConfig.licenseType,
            this.licenseConfig.userCount,
            this.selectedItem.name
        )
        if (!result.success) {
          Utils.showNotification(result.msg, 'error')
          // 打开配置项修改弹窗
          this.showConfigModal = true
        } else {
          this.generatedLicense = result.value.activationCode
          this.showResultModal = true
        }
        this.showLicenseModal = false
      } catch (error) {
        Utils.showNotification('生成激活码失败，请重试', 'error')
      } finally {
        this.isGenerating = false
        // 更新当前显示的数据
        this.getLicenseHistoryConfigKey();
      }
    },

    async viewPowerConf() {
      try {
        this.powerConfContent = await ApiService.getPowerConf()
        this.showPowerConfModal = true
      } catch (error) {
        console.error('获取 power.conf 失败:', error)
        Utils.showNotification('获取配置文件失败', 'error')
      }
    },

    // 加载历史记录（用于记录页面）
    async loadLicenseHistory() {
      this.currentPageNum = 1; // 重置到第一页
      await this.getLicenseHistoryConfigKey();
    },
    async getLicenseHistoryConfigKey(){
      try {
        // 1. 必须加 await 等待异步网络请求返回结果
        const res = await ApiService.getLicenseHistoryConfigKey(this.currentPageNum,this.pageSize);
        if (res.success) {
          this.licenseHistoryConfigKey = res.value;
        } else {
          this.licenseHistoryConfigKey = {};
        }
      } catch (error) {
        console.error('加载历史记录失败:', error);
        this.licenseHistoryConfigKey = {};
      }
    },
    // 跳转到指定页
    goToPage(page) {
      if (page >= 1 && page <= this.licenseHistoryConfigKey.pages) {
        this.currentPageNum = page;
      }
      this.getLicenseHistoryConfigKey();
    },
    // 上一页
    prevPage() {
      if (this.currentPageNum > 1) {
        this.currentPageNum--;
      }
      this.getLicenseHistoryConfigKey();
    },
    // 下一页
    nextPage() {
      if (this.currentPageNum < this.licenseHistoryConfigKey.pages) {
        this.currentPageNum++;
      }
      this.getLicenseHistoryConfigKey();
    },

    // 插件更新时间分页
    goToPluginUpdatePage(page) {
      if (page >= 1 && page <= this.pluginUpdateTotalPages) {
        this.pluginUpdatePageNum = page;
      }
    },
    prevPluginUpdatePage() {
      if (this.pluginUpdatePageNum > 1) {
        this.pluginUpdatePageNum--;
      }
    },
    nextPluginUpdatePage() {
      if (this.pluginUpdatePageNum < this.pluginUpdateTotalPages) {
        this.pluginUpdatePageNum++;
      }
    },

    // 工具方法
    downloadAgent() {
      ApiService.downloadAgent()
    },

    copyToClipboard(text) {
      Utils.copyToClipboard(text)
    },

    setDefaultExpiryDate() {
      this.licenseConfig.expiryDate = Utils.getDefaultExpiryDate()
    },

    // 图标处理
    getIcon(item) {
      return item.icon || '/images/plugin.svg'
    },

    // 页面跳转
    navigateTo(page) {
      Utils.navigateToPage(page)
    },

    // 说明页平滑跳转到指定步骤并短暂高亮
    scrollToStep(stepId) {
      const el = document.getElementById(stepId)
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      el.classList.remove('usage-step-highlight')
      // 强制重排以支持重复点击时重新触发动画
      void el.offsetWidth
      el.classList.add('usage-step-highlight')
      clearTimeout(el._highlightTimer)
      el._highlightTimer = setTimeout(() => {
        el.classList.remove('usage-step-highlight')
      }, 1300)
    },

    // 返回顶部
    scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    },

    // 主题切换
    toggleTheme(event) {
      Utils.toggleTheme(event)
    },

    // 获取许可证类型文本
    getLicenseTypeText(value) {
      return Utils.getLicenseTypeText(value);
    },

    // 删除单条激活码记录
    async deleteLicenseRecord(codeId) {
      if (!confirm('确定要删除这条激活码记录吗？')) {
        return
      }

      try {
        // ✅ 等待删除完成
        await this.delLicenseHistory(codeId);

        // 如果当前页仅有一条数据，删除成功后跳转到上一页
        if (this.licenseHistoryConfigKey.total === 1 && this.currentPageNum > 1) {
          this.currentPageNum--;
        }

        // ✅ 删除成功后刷新数据
        await this.getLicenseHistoryConfigKey();

        Utils.showNotification('删除成功');
      } catch (error) {
        Utils.showNotification('删除失败，请重试', 'error');
      }
    },

    // 清空所有激活码记录
    clearAllLicenseRecords() {
      if (confirm('确定要清空所有激活码记录吗？此操作不可恢复。')) {
        // 删除缓存中的记录
        ApiService.delLicenseHistoryAll();
        this.licenseHistoryConfigKey = {};
        this.currentPageNum = 1;
        Utils.showNotification('已清空所有记录');
      }
    },
    async delLicenseHistory(codeId) {
      try {
        await ApiService.delLicenseHistory(codeId);
      } catch (error) {
        console.error('删除 API 调用失败:', error);
        throw error; // 抛出错误让上层处理
      }
    }
  }
}

// 启动应用
const app = createApp(App)
app.component('SponsorComponent', SponsorComponent)
app.mount('#app')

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
      licenseHistoryConfigKey: { list: [], total: 0, pageNum: 1, pageSize: 10, pages: 0 },
      generatedLicense: '',
      currentRecordTab: 'code', // 当前记录页面的 Tab: 'code' 或 'plugin'
      // 插件更新时间记录分页数据（服务端分页）
      pluginUpdatePage: { list: [], total: 0, pageNum: 1, pageSize: 10, pages: 0 },
      pluginUpdateLoading: false,
      pluginUpdateRequestSeq: 0, // 请求序号，用于丢弃过期响应
      // 插件分页数据（服务端分页）
      pluginPage: { list: [], total: 0, pageNum: 1, pageSize: 12, pages: 0 },
      pluginTotal: 0,          // 插件总数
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

    // 特殊产品：All Jetbrains's Product Or Plugin（productCode 为空）
    specialProduct() {
      return this.products.find(product => product.productCode === '') || null
    },

    // 插件分页页码按钮（页数较多时显示省略号）
    pluginPageItems() {
      return this.buildPageItems(this.pluginPage.pageNum || 1, this.pluginPage.pages || 0)
    },

    // 插件更新时间记录分页页码按钮（页数较多时显示省略号）
    pluginUpdatePageItems() {
      return this.buildPageItems(this.pluginUpdatePage.pageNum || 1, this.pluginUpdatePage.pages || 0)
    },

    // 激活码历史记录分页页码按钮（页数较多时显示省略号）
    licenseHistoryPageItems() {
      return this.buildPageItems(this.licenseHistoryConfigKey.pageNum || 1, this.licenseHistoryConfigKey.pages || 0)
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
        this.loadPlugins(1)
      } else {
        // 离开插件页时清空搜索条件，返回时展示全量列表
        this.pluginSearchQuery = ''
        this.pluginKeyword = ''
        this.pluginResultKeyword = ''
      }
      if (newPage === 'records' && this.currentRecordTab === 'plugin') {
        this.loadPluginUpdateTimePage(1)
      }
      // 页面切换时滚动到顶部
      this.scrollToTop()
    },

    currentRecordTab(newTab) {
      if (newTab === 'plugin') {
        this.loadPluginUpdateTimePage()
      }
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
    // 加载插件更新时间分页记录（用于记录页）
    this.loadPluginUpdateTimePage()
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
    async loadPlugins(pageNum = this.pluginPage.pageNum, pageSize = this.pluginPage.pageSize) {
      const seq = ++this.pluginRequestSeq
      const keyword = this.pluginKeyword
      this.pluginLoading = true
      try {
        const res = await ApiService.getPlugins(pageNum, pageSize, keyword)
        // 丢弃过期响应（如连续输入搜索词时先发后至的请求）
        if (seq !== this.pluginRequestSeq) {
          return
        }
        if (res && res.success && res.value) {
          const page = res.value
          // 页码越界（例如数据量减少）时回退到最后一页
          if (page.total > 0 && page.pages > 0 && pageNum > page.pages) {
            await this.loadPlugins(page.pages, pageSize)
            return
          }
          this.pluginPage = {
            ...page,
            pageNum: page.pageNum || pageNum,
            pageSize: page.pageSize || pageSize
          }
          this.pluginResultKeyword = keyword
        } else {
          this.pluginPage = { list: [], total: 0, pageNum: 1, pageSize, pages: 0 }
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
      this.loadPlugins(1)
      this.scrollToPluginListTop()
    },
    // 清除搜索条件并恢复全量列表
    clearPluginSearch() {
      this.pluginSearchQuery = ''
      // 清除后焦点回到输入框，便于重新输入
      this.$nextTick(() => {
        const input = this.$refs.pluginSearchInput
        if (input) {
          input.focus()
        }
      })
      if (!this.pluginKeyword) {
        return
      }
      this.pluginKeyword = ''
      this.loadPlugins(1)
      this.scrollToPluginListTop()
    },

    // 插件分页跳转
    goToPluginPage(page) {
      const totalPages = this.pluginPage.pages || 0
      if (page < 1 || page > totalPages || page === this.pluginPage.pageNum) {
        return
      }
      this.loadPlugins(page)
      this.scrollToPluginListTop()
    },
    prevPluginPage() {
      this.goToPluginPage(this.pluginPage.pageNum - 1)
    },
    nextPluginPage() {
      this.goToPluginPage(this.pluginPage.pageNum + 1)
    },
    // 切换每页条数
    changePluginPageSize() {
      this.loadPlugins(1)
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

    async getPluginUpdateTime() {
      await this.loadPluginUpdateTimePage(1)
      Utils.showNotification('更新时间已刷新', 'success')
    },

    // 分页加载插件更新时间记录（服务端分页）
    async loadPluginUpdateTimePage(pageNum = this.pluginUpdatePage.pageNum, pageSize = this.pluginUpdatePage.pageSize) {
      const seq = ++this.pluginUpdateRequestSeq
      this.pluginUpdateLoading = true
      try {
        const res = await ApiService.getPluginUpdateTimePage(pageNum, pageSize)
        if (seq !== this.pluginUpdateRequestSeq) {
          return
        }
        if (res && res.success && res.value) {
          const page = res.value
          if (page.total > 0 && page.pages > 0 && pageNum > page.pages) {
            await this.loadPluginUpdateTimePage(page.pages, pageSize)
            return
          }
          this.pluginUpdatePage = {
            ...page,
            pageNum: page.pageNum || pageNum,
            pageSize: page.pageSize || pageSize
          }
          if (this.pluginUpdatePage.pageNum === 1 && this.pluginUpdatePage.list && this.pluginUpdatePage.list.length > 0) {
            this.lastPluginUpdateTime = this.pluginUpdatePage.list[0].updateTime || ''
            this.pluginTotal  = this.pluginUpdatePage.list[0].newNum
          }
        } else {
          this.pluginUpdatePage = { list: [], total: 0, pageNum: 1, pageSize, pages: 0 }
          Utils.showNotification((res && res.msg) || '加载插件更新时间记录失败', 'error')
        }
      } catch (error) {
        if (seq === this.pluginUpdateRequestSeq) {
          console.error('加载插件更新时间记录失败:', error)
          Utils.showNotification('加载插件更新时间记录失败', 'error')
        }
      } finally {
        if (seq === this.pluginUpdateRequestSeq) {
          this.pluginUpdateLoading = false
        }
      }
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
      await this.getLicenseHistoryConfigKey(1);
    },
    async getLicenseHistoryConfigKey(pageNum = this.licenseHistoryConfigKey.pageNum, pageSize = this.licenseHistoryConfigKey.pageSize) {
      try {
        const res = await ApiService.getLicenseHistoryConfigKey(pageNum, pageSize);
        if (res && res.success && res.value) {
          const page = res.value;
          if (page.total > 0 && page.pages > 0 && pageNum > page.pages) {
            await this.getLicenseHistoryConfigKey(page.pages, pageSize);
            return;
          }
          this.licenseHistoryConfigKey = {
            ...page,
            pageNum: page.pageNum || pageNum,
            pageSize: page.pageSize || pageSize
          };
        } else {
          this.licenseHistoryConfigKey = { list: [], total: 0, pageNum: 1, pageSize, pages: 0 };
        }
      } catch (error) {
        console.error('加载历史记录失败:', error);
        this.licenseHistoryConfigKey = { list: [], total: 0, pageNum: 1, pageSize, pages: 0 };
      }
    },
    // 跳转到指定页
    goToPage(page) {
      const totalPages = this.licenseHistoryConfigKey.pages || 0;
      if (page < 1 || page > totalPages || page === this.licenseHistoryConfigKey.pageNum) {
        return;
      }
      this.getLicenseHistoryConfigKey(page);
    },
    // 上一页
    prevPage() {
      this.goToPage(this.licenseHistoryConfigKey.pageNum - 1);
    },
    // 下一页
    nextPage() {
      this.goToPage(this.licenseHistoryConfigKey.pageNum + 1);
    },

    // 插件更新时间分页（服务端分页）
    goToPluginUpdatePage(page) {
      const totalPages = this.pluginUpdatePage.pages || 0
      if (page < 1 || page > totalPages || page === this.pluginUpdatePage.pageNum) {
        return
      }
      this.loadPluginUpdateTimePage(page)
    },
    prevPluginUpdatePage() {
      this.goToPluginUpdatePage(this.pluginUpdatePage.pageNum - 1)
    },
    nextPluginUpdatePage() {
      this.goToPluginUpdatePage(this.pluginUpdatePage.pageNum + 1)
    },

    // 生成带省略号的分页页码数组
    buildPageItems(current, total) {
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
        const currentList = this.licenseHistoryConfigKey.list || [];
        const targetPage = currentList.length <= 1 && this.licenseHistoryConfigKey.pageNum > 1
          ? this.licenseHistoryConfigKey.pageNum - 1
          : this.licenseHistoryConfigKey.pageNum;

        // ✅ 删除成功后刷新数据
        await this.getLicenseHistoryConfigKey(targetPage);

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
        this.licenseHistoryConfigKey = {
          list: [],
          total: 0,
          pageNum: 1,
          pageSize: this.licenseHistoryConfigKey.pageSize,
          pages: 0
        };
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

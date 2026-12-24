// 工具函数
const Utils = {
  // 许可证类型枚举
  LicenseType: {
    PERPETUAL: { value: 'PERPETUAL', text: '永久许可证' },
    ANNUAL: { value: 'ANNUAL', text: '年度许可证' },
    MONTHLY: { value: 'MONTHLY', text: '月度许可证' }
  },

  // 根据许可证类型值获取文本
  getLicenseTypeText(value) {
    const type = Object.values(this.LicenseType).find(item => item.value === value);
    return type ? type.text : value;
  },

  // 生成UUID
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0,
        v = c == 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  },

  // 复制到剪贴板
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text)
      this.showNotification('已复制到剪贴板', 'success')
    } catch (err) {
      console.error('复制失败:', err)
      // 降级方案
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      try {
        document.execCommand('copy')
        this.showNotification('已复制到剪贴板', 'success')
      } catch (err) {
        this.showNotification('复制失败，请手动复制', 'error')
      }
      document.body.removeChild(textArea)
    }
  },

  // 显示通知
  showNotification(message, type = 'success') {
    // 移除现有通知
    const existingNotification = document.querySelector('.notification')
    if (existingNotification) {
      existingNotification.remove()
    }

    // 创建新通知
    const notification = document.createElement('div')
    notification.className = `notification ${type}`
    notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2"></i>
                <span>${message}</span>
            </div>
        `

    document.body.appendChild(notification)

    // 3秒后自动移除
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove()
      }
    }, 3000)
  },

  // 格式化文件大小
  formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  },

  // 防抖函数
  debounce(func, wait) {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  },

  // 格式化日期
  formatDate(date) {
    return new Date(date).toLocaleDateString('zh-CN')
  },

  // 验证日期格式
  isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/
    if (!regex.test(dateString)) return false
    const date = new Date(dateString)
    return date instanceof Date && !isNaN(date)
  },

  // 获取默认过期日期（一年后）
  getDefaultExpiryDate() {
    const date = new Date()
    date.setFullYear(date.getFullYear() + 1)
    return date.toISOString().split('T')[0]
  },

  // 主题切换功能
  toggleTheme(event) {
    // 检查浏览器是否支持 View Transition API
    if (!document.startViewTransition) {
      // 不支持则直接切换主题，不添加动画
      document.documentElement.classList.toggle('dark')
      this.saveTheme()
      return
    }

    // 标记正在使用View Transition，避免CSS过渡冲突
    document.documentElement.classList.add('view-transition-active')

    const transition = document.startViewTransition(() => {
      document.documentElement.classList.toggle('dark')
      this.saveTheme()
    })

    transition.ready.then(() => {
      const { clientX, clientY } = event

      const endRadius = Math.hypot(Math.max(clientX, innerWidth - clientX), Math.max(clientY, innerHeight - clientY))

      const clipPath = [`circle(0px at ${clientX}px ${clientY}px)`, `circle(${endRadius}px at ${clientX}px ${clientY}px)`]

      const isDark = document.documentElement.classList.contains('dark')

      document.documentElement.animate(
        {
          clipPath: isDark ? clipPath.reverse() : clipPath
        },
        {
          duration: 450,
          easing: 'ease-in',
          pseudoElement: isDark ? '::view-transition-old(root)' : '::view-transition-new(root)'
        }
      )
    })

    // 动画完成后移除标记类
    transition.finished.finally(() => {
      document.documentElement.classList.remove('view-transition-active')
    })
  },

  // 保存主题设置
  saveTheme() {
    const isDark = document.documentElement.classList.contains('dark')
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  },

  // 加载主题设置
  loadTheme() {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      // 如果没有保存的主题，检查系统偏好
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark) {
        document.documentElement.classList.add('dark')
      }
    }
  },

  // 获取当前主题
  getCurrentTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  },

  // 路由管理
  getCurrentPage() {
    const hash = window.location.hash.slice(1) // 移除 # 号
    const validPages = ['home', 'usage', 'products', 'plugins', 'records', 'sponsor']
    return validPages.includes(hash) ? hash : 'home'
  },

  navigateToPage(page) {
    window.location.hash = page
  },

  onHashChange(callback) {
    window.addEventListener('hashchange', callback)
  },

  removeHashChangeListener(callback) {
    window.removeEventListener('hashchange', callback)
  }
}

// API 服务
const ApiService = {
  baseURL: window.location.origin,

  async get(url) {
    try {
      const response = await fetch(`${this.baseURL}${url}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('API GET error:', error)
      throw error
    }
  },

  async getText(url) {
    try {
      const response = await fetch(`${this.baseURL}${url}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.text()
    } catch (error) {
      console.error('API GET text error:', error)
      throw error
    }
  },

  // 获取产品列表
  async getProducts() {
    return await this.get('/api/products')
  },

  // 分页获取插件列表（支持关键字搜索）
  async getPlugins(pageNumber = 1, pageSize = 12, keyword = '') {
    const params = new URLSearchParams({
      pageNumber,
      pageSize
    })
    if (keyword && keyword.trim()) {
      params.set('keyword', keyword.trim())
    }
    return await this.get(`/api/plugins?${params}`)
  },

  // 分页获取插件更新时间记录（服务端分页）
  async getPluginUpdateTimePage(pageNumber = 1, pageSize = 10) {
    const params = new URLSearchParams({
      pageNumber,
      pageSize
    })
    return await this.get(`/api/plugins/lastUpdateTime/page?${params}`)
  },

  // 获取产品更新时间
  async getProductUpdateTime() {
    return await this.get('/api/products/lastUpdateTime')
  },

  // 获取最高支持插件版本
  async getCommonVersion() {
    return await this.getText('/api/common/version')
  },

  async getPowerConf() {
    return await this.getText('/power-conf')
  },

  // 生成产品激活码
  async generateLicense(configKey,productCode, licenseeName, assigneeName, expiryDate, licenseType, userCount, activationProduct) {
    const params = new URLSearchParams({
      ...(productCode && { productCode }),
      configKey,
      licenseeName,
      assigneeName,
      expiryDate,
      licenseType,
      userCount,
      activationProduct
    })
    return await this.get(`/license-code/generate?${params}`)
  },

  // 获取授权历史(指定用户)
  getLicenseHistoryConfigKey(pageNumber,pageSize) {
    const configKey = StorageService.getConfigKey();
    // 未配置许可证信息时 configKey 为空，直接返回空结果，避免查询到全部记录
    if (!configKey) {
      return Promise.resolve({ success: false, value: null, msg: '未配置许可证信息' })
    }
    const params = new URLSearchParams({
      configKey,
      pageNumber,
      pageSize
    })
    return this.get(`/api/license/history/configKey?${params}`)
  },

  // 删除授权历史
  async delLicenseHistory(codeId) {
    const params = new URLSearchParams({
      codeId
    })
    await this.getText(`/api/license/history/del?${params}`)
  },
  // 删除授权历史
  async delLicenseHistoryAll() {
    const configKey = StorageService.getConfigKey();
    // 未配置许可证信息时不执行，避免误删全部记录
    if (!configKey) {
      return
    }
    const params = new URLSearchParams({
      configKey
    })
    await this.getText(`/api/license/history/del?${params}`)
  },

  // 下载代理工具
  downloadAgent() {
    window.open('/ja-netfilter', '_blank')
  }
}

// 存储服务
const StorageService = {
  // 保存配置
  saveConfig(licenseName, assigneeName) {
    localStorage.setItem('licenseName', licenseName)
    localStorage.setItem('assigneeName', assigneeName)
    // 清理旧版本遗留的设备指纹标识
    localStorage.removeItem('configKey')
  },
  // 根据许可证名称与被许可人生成 configKey（格式：licenseName,assigneeName）
  buildConfigKey(licenseName, assigneeName) {
    if (!licenseName || !assigneeName) {
      return ''
    }
    return `${licenseName},${assigneeName}`
  },
  // 获取配置
  getConfig() {
    return {
      licenseName: localStorage.getItem('licenseName') || '',
      assigneeName: localStorage.getItem('assigneeName') || ''
    }
  },

  // 检查是否已配置
  isConfigured() {
    const config = this.getConfig()
    return config.licenseName && config.assigneeName
  },

  // 获取并检查原始key配置（由许可证名称与被许可人拼接而成）
  getConfigKey() {
    const config = this.getConfig()
    return this.buildConfigKey(config.licenseName, config.assigneeName)
  },

  // 清除配置
  clearConfig() {
    localStorage.removeItem('licenseName')
    localStorage.removeItem('assigneeName')
  }
}

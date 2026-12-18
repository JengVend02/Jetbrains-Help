package com.zyp.help.context;

import cn.hutool.extra.spring.SpringUtil;
import com.zyp.help.context.plugin.PluginConfig;
import com.zyp.help.context.plugin.model.PluginCache;
import com.zyp.help.context.plugin.model.PluginList;
import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.plugin.service.PluginApiService;
import com.zyp.help.context.plugin.service.PluginProcessService;
import com.zyp.help.service.PluginService;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * JetBrains插件信息上下文管理器
 *
 * <p>此类负责管理JetBrains插件市场中付费插件的信息，包括插件ID、名称、产品代码、定价模式等。
 * 插件信息持久化在数据库中，每次获取均直接查询数据库，不再使用内存缓存或本地JSON文件。
 *
 * <p>主要功能：
 * <ul>
 *   <li>从JetBrains插件市场API获取插件信息并写入数据库</li>
 *   <li>定期刷新插件信息以保持最新状态</li>
 *   <li>为许可证生成提供插件产品代码</li>
 * </ul>
 *
 * @author zyp
 * @version 2.0.0
 * @since 1.0.0
 */
@Slf4j(topic = "插件上下文")
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class PluginsContextHolder {

    // ==================== 核心方法 ====================

    /**
     * 刷新插件信息（从API获取后写入数据库）
     *
     * <p>使用多线程分页方式从JetBrains插件市场获取所有插件信息。
     * 该方法会根据配置文件中的参数来控制并发数量和分页大小。
     */
    public static void refreshJsonFile() {
        PluginConfig config = PluginConfig.getInstance();

        // 检查是否启用刷新功能
        if (!config.isRefreshEnabled()) {
            log.info("插件刷新功能已禁用，跳过刷新任务");
            return;
        }

        log.info("开始多线程分页刷新插件信息...");
        log.info("刷新配置 -> 分页大小: {}, 并发线程数: {}, 超时时间: {}ms",
                config.getPageSize(), config.getThreadCount(), config.getTimeout());

        // 初始化线程池
        initExecutorService(config.getThreadCount());

        PluginService pluginService = SpringUtil.getBean(PluginService.class);

        // 启动异步刷新任务
        CompletableFuture
                // 1. 从API获取所有插件
            .supplyAsync(PluginApiService::fetchAllPlugins, PluginConfig.executorService)
                // 2. 读取数据库已有插件，过滤并更新已存在插件的评分/图标信息
            .thenApply(pluginList -> {
                List<PluginCache> existingPlugins = pluginService.listPlugins();
                List<PluginList.Plugin> filteredPlugins =
                        PluginProcessService.filterPlugins(pluginList, existingPlugins);
                // 已存在插件的评分/图标变更持久化到数据库
                pluginService.updateExistingPlugins(existingPlugins);
                return filteredPlugins;
            })
                // 3. 转换为缓存对象
            .thenApply(PluginProcessService::convertToCache)
                // 4. 保存到数据库
            .thenAccept(PluginsContextHolder::saveNewPlugins)
            .thenRun(() -> log.info("多线程刷新成功!"))
            .exceptionally(throwable -> {
                log.error("多线程刷新失败!", throwable);
                return null;
            });
    }

    /**
     * 保存新插件到数据库
     *
     * @param newPlugins 新获取的插件列表
     */
    private static void saveNewPlugins(List<PluginCache> newPlugins) {
        int addNum = (newPlugins == null) ? 0 : newPlugins.size();

        // 仅在有新插件时写入新增数据和更新时间
        if (addNum > 0) {
            PluginService pluginService = SpringUtil.getBean(PluginService.class);
            UpdateTimeCache updateTimeCache = pluginService.saveNewPlugins(newPlugins);
            log.info("插件数据已更新，当前总数: {}, 更新时间: {}",
                    updateTimeCache.getNewNum(), updateTimeCache.getUpdateTime());
        } else {
            log.info("没有新增插件，仅更新已存在插件的评分/图标等信息");
        }
    }

    /**
     * 初始化线程池
     *
     * @param threadCount 线程数量
     */
    private static void initExecutorService(int threadCount) {
        if (PluginConfig.executorService == null || PluginConfig.executorService.isShutdown()) {
            PluginConfig.executorService = Executors.newFixedThreadPool(threadCount, r -> {
                Thread thread = new Thread(r, "PluginRefresh-");
                thread.setDaemon(true);
                return thread;
            });
            log.debug("线程池已创建，线程数: {}", threadCount);
        }
    }

    /**
     * 清理资源
     */
    public static void shutdown() {
        if (PluginConfig.executorService != null && !PluginConfig.executorService.isShutdown()) {
            log.info("正在关闭插件刷新线程池...");
            PluginConfig.executorService.shutdown();
            try {
                if (!PluginConfig.executorService.awaitTermination(10, TimeUnit.SECONDS)) {
                    PluginConfig.executorService.shutdownNow();
                }
                log.info("插件刷新线程池已关闭");
            } catch (InterruptedException e) {
                PluginConfig.executorService.shutdownNow();
                Thread.currentThread().interrupt();
                log.warn("线程池关闭被中断");
            }
        }
    }
}

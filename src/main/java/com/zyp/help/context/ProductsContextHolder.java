package com.zyp.help.context;

import cn.hutool.extra.spring.SpringUtil;
import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.product.ProductConfig;
import com.zyp.help.context.product.model.ProductCache;
import com.zyp.help.context.product.service.ProductProcessService;
import com.zyp.help.context.product.service.ProductApiService;
import com.zyp.help.service.ProductService;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.concurrent.CompletableFuture;


/**
 * JetBrains产品信息上下文管理器
 *
 * <p>此类负责管理JetBrains所有IDE产品的信息，包括产品名称、产品代码和图标等。
 * 产品信息持久化在数据库中，每次获取均直接查询数据库，不再使用内存缓存。
 *
 * <p>主要功能：
 * <ul>
 *   <li>从数据库加载JetBrains产品信息</li>
 *   <li>支持产品代码到产品名称的映射</li>
 *   <li>为许可证生成提供产品代码列表</li>
 *   <li>定期从JetBrains官方API刷新产品信息并写入数据库</li>
 * </ul>
 *
 * <p>支持的产品包括：
 * <ul>
 *   <li>IntelliJ IDEA Ultimate (II)</li>
 *   <li>PhpStorm (PS)</li>
 *   <li>WebStorm (WS)</li>
 *   <li>PyCharm Professional (PY)</li>
 *   <li>RubyMine (RM)</li>
 *   <li>CLion (CL)</li>
 *   <li>DataGrip (DB)</li>
 *   <li>GoLand (GO)</li>
 *   <li>Rider (RD)</li>
 *   <li>AppCode (AC)</li>
 *   <li>以及其他JetBrains系列产品</li>
 * </ul>
 *
 * <p>数据来源：
 * 产品信息可以通过JetBrains官方API获取：
 * {@code https://data.services.jetbrains.com/products?fields=name,salesCode}
 *
 * @author zyp
 * @version 1.0.0
 * @since 1.0.0
 */

@Slf4j(topic = "产品上下文")
@NoArgsConstructor(access = AccessLevel.PRIVATE)  // 防止实例化
public class ProductsContextHolder {

    /**
     * 刷新产品信息（从API获取后写入数据库）
     */
    public static void refreshJsonFile() {
        ProductConfig config = ProductConfig.getInstance();

        // 检查是否启用刷新功能
        if (!config.isRefreshEnabled()) {
            log.info("产品刷新功能已禁用，跳过刷新任务");
            return;
        }

        log.info("开始刷新产品信息...");
        log.info("刷新配置 -> 超时时间: {}ms", config.getTimeout());

        // 1. 从API获取所有产品
        // 2. 从数据库读取已有产品并过滤
        // 3. 转换为缓存对象
        // 4. 保存到数据库
        CompletableFuture.supplyAsync(ProductApiService::fetchAllProducts)
                // 2. 过滤产品列表
                .thenApply(apiProducts -> {
                    List<ProductCache> existingProducts = SpringUtil.getBean(ProductService.class).listProducts();
                    return ProductProcessService.filterProducts(apiProducts, existingProducts);
                })
                // 3. 转换为缓存对象
                .thenApply(ProductProcessService::convertToCache)
                // 4. 保存到数据库
                .thenAccept(ProductsContextHolder::saveNewProducts)
                .thenRun(() -> log.info("产品刷新成功!"))
                .exceptionally(throwable -> {
                    log.error("产品刷新失败!", throwable);
                    return null;
                });
    }

    /**
     * 保存新产品到数据库
     * @param newProducts 新获取的产品列表
     */
    private static void saveNewProducts(List<ProductCache> newProducts) {
        if (newProducts == null || newProducts.isEmpty()) {
            log.info("没有新的产品需要保存");
            return;
        }

        ProductService productService = SpringUtil.getBean(ProductService.class);
        UpdateTimeCache updateTimeCache = productService.saveNewProducts(newProducts);

        log.info("产品数据已更新，当前总数: {}, 更新时间: {}", updateTimeCache.getNewNum(), updateTimeCache.getUpdateTime());
    }
}

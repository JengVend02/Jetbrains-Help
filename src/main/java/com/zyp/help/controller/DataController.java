package com.zyp.help.controller;

import com.zyp.help.context.CommonContextHolder;
import com.zyp.help.context.license.model.GenerateLicenseBody;
import com.zyp.help.context.plugin.model.PluginCache;
import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.product.model.ProductCache;
import com.zyp.help.request.PagedQueryRequest;
import com.zyp.help.request.licenseCode.CodeHistoryReq;
import com.zyp.help.request.licenseCode.DelCodeHistoryReq;
import com.zyp.help.request.plugin.PluginQueryReq;
import com.zyp.help.response.PageWrapper;
import com.zyp.help.response.Resp;
import com.zyp.help.service.LicenseCodeService;
import com.zyp.help.service.PluginService;
import com.zyp.help.service.ProductService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import java.util.List;

/**
 * 数据接口控制器
 *
 * <p>此控制器提供前端所需的基础数据API，包括产品列表、插件列表等。
 * 这些数据用于前端界面的动态展示和用户选择。
 *
 * <p>主要功能：
 * <ul>
 *   <li>提供JetBrains产品列表数据</li>
 *   <li>提供付费插件列表数据</li>
 *   <li>支持前端动态加载数据</li>
 *   <li>返回JSON格式的结构化数据</li>
 * </ul>
 *
 * @author zyp
 * @version 1.0.0
 * @since 1.0.0
 */
@Slf4j(topic = "数据接口")
@RestController
@RequestMapping("/api")
public class DataController {

    @Resource
    LicenseCodeService licenseCodeService;

    @Resource
    ProductService productService;

    @Resource
    PluginService pluginService;

    /**
     * 获取JetBrains产品列表
     */
    @GetMapping("/products")
    public List<ProductCache> getProducts() {
        List<ProductCache> products = productService.listProducts();
        log.debug("获取产品列表，产品数量: {}", products.size());
        return products;
    }

    /**
     * 分页获取JetBrains插件列表（支持关键字搜索）
     */
    @GetMapping("/plugins")
    public Resp<PageWrapper<PluginCache>> getPlugins(PluginQueryReq req) {
        Resp<PageWrapper<PluginCache>> resp = pluginService.queryPlugins(req);
        PageWrapper<PluginCache> page = resp.getValue();
        log.debug("分页查询插件，关键字: {}，页码: {}，每页: {}，命中: {}",
                req.getKeyword(), page.getPageNum(), page.getPageSize(), page.getTotal());
        return resp;
    }

    /**
     * 获取插件列表最后更新时间
     */
    @GetMapping("/plugins/lastUpdateTime")
    public List<UpdateTimeCache> getPluginLastUpdateTime() {
        return pluginService.listUpdateTime();
    }

    /**
     * 分页获取插件更新时间记录（按更新时间倒序）
     */
    @GetMapping("/plugins/lastUpdateTime/page")
    public Resp<PageWrapper<UpdateTimeCache>> getPluginLastUpdateTimePage(PagedQueryRequest req) {
        return pluginService.queryUpdateTimePage(req);
    }

    @GetMapping("/products/lastUpdateTime")
    public List<UpdateTimeCache> getProductLastUpdateTime() {
        return productService.listUpdateTime();
    }


    @GetMapping("/common/version")
    public String getCommonVersion() {
        return CommonContextHolder.version;
    }

    @GetMapping("/license/history/configKey")
    public Resp<PageWrapper<GenerateLicenseBody>> getLicenseHistoryConfigKey(CodeHistoryReq req) {
        return licenseCodeService.query(req);
    }

    @GetMapping("/license/history/del")
    public Resp<String> delLicenseHistory(DelCodeHistoryReq req) {
        return licenseCodeService.delete(req);
    }
}

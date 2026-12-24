package com.zyp.help.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.plugin.model.PluginCache;
import com.zyp.help.mapper.PluginMapper;
import com.zyp.help.request.PagedQueryRequest;
import com.zyp.help.request.plugin.PluginQueryReq;
import com.zyp.help.response.PageWrapper;
import com.zyp.help.response.Resp;
import com.zyp.help.service.PluginService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.List;

@Service
public class PluginServiceImpl implements PluginService {

    /** 默认每页条数 */
    private static final int DEFAULT_PAGE_SIZE = 12;

    /** 更新记录默认每页条数 */
    private static final int DEFAULT_UPDATE_TIME_PAGE_SIZE = 10;

    /** 每页最大条数，防止一次拉取过多数据 */
    private static final int MAX_PAGE_SIZE = 100;

    @Resource
    PluginMapper pluginMapper;

    @Override
    public List<PluginCache> listPlugins() {
        return pluginMapper.queryAll();
    }

    @Override
    public Resp<PageWrapper<PluginCache>> queryPlugins(PluginQueryReq req) {
        int pageNum = Math.max(req.getPageNumber(), 1);
        int pageSize = req.getPageSize() <= 0 ? DEFAULT_PAGE_SIZE : Math.min(req.getPageSize(), MAX_PAGE_SIZE);
        String keyword = req.getKeyword() == null ? null : req.getKeyword().trim();
        if (keyword != null && keyword.isEmpty()) {
            keyword = null;
        }

        PageHelper.startPage(pageNum, pageSize);
        Page<PluginCache> pages = pluginMapper.queryPage(keyword);
        return Resp.success(PageWrapper.of(pages));
    }

    @Override
    public List<UpdateTimeCache> listUpdateTime() {
        return pluginMapper.queryUpdateTime();
    }

    @Override
    public Resp<PageWrapper<UpdateTimeCache>> queryUpdateTimePage(PagedQueryRequest req) {
        int pageNum = req == null ? 1 : Math.max(req.getPageNumber(), 1);
        int pageSize = (req == null || req.getPageSize() <= 0)
                ? DEFAULT_UPDATE_TIME_PAGE_SIZE
                : Math.min(req.getPageSize(), MAX_PAGE_SIZE);

        PageHelper.startPage(pageNum, pageSize);
        Page<UpdateTimeCache> pages = pluginMapper.queryUpdateTimePage();
        return Resp.success(PageWrapper.of(pages));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UpdateTimeCache saveNewPlugins(List<PluginCache> newPlugins) {
        int oldNum = pluginMapper.count();
        int addNum = newPlugins.size();
        int baseSort = pluginMapper.maxSortOrder();

        pluginMapper.insertBatch(newPlugins, baseSort);

        UpdateTimeCache updateTimeCache = new UpdateTimeCache(oldNum, addNum);
        pluginMapper.insertUpdateTime(updateTimeCache);
        return updateTimeCache;
    }

    @Override
    public void updateExistingPlugins(List<PluginCache> plugins) {
        if (plugins == null || plugins.isEmpty()) {
            return;
        }
        pluginMapper.updateBatch(plugins);
    }
}

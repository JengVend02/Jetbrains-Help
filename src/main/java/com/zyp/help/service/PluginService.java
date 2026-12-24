package com.zyp.help.service;

import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.plugin.model.PluginCache;
import com.zyp.help.request.PagedQueryRequest;
import com.zyp.help.request.plugin.PluginQueryReq;
import com.zyp.help.response.PageWrapper;
import com.zyp.help.response.Resp;

import java.util.List;

/**
 * 插件信息服务接口
 */
public interface PluginService {

    /**
     * 查询全部插件（直接查询数据库）
     */
    List<PluginCache> listPlugins();

    /**
     * 分页查询插件，支持关键字搜索
     */
    Resp<PageWrapper<PluginCache>> queryPlugins(PluginQueryReq req);

    /**
     * 查询插件更新时间记录（直接查询数据库）
     */
    List<UpdateTimeCache> listUpdateTime();

    /**
     * 分页查询插件更新时间记录（按更新时间倒序）
     */
    Resp<PageWrapper<UpdateTimeCache>> queryUpdateTimePage(PagedQueryRequest req);

    /**
     * 保存新增插件及更新时间记录
     *
     * @param newPlugins 新增插件列表
     * @return 本次更新的更新时间记录
     */
    UpdateTimeCache saveNewPlugins(List<PluginCache> newPlugins);

    /**
     * 批量更新已存在插件的评分、图标、贝叶斯评分信息
     */
    void updateExistingPlugins(List<PluginCache> plugins);
}

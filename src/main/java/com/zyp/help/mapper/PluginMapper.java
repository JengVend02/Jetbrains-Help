package com.zyp.help.mapper;

import com.github.pagehelper.Page;
import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.plugin.model.PluginCache;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 插件信息数据访问接口
 */
public interface PluginMapper {

    /**
     * 查询全部插件
     */
    List<PluginCache> queryAll();

    /**
     * 分页查询插件（支持关键字模糊匹配插件名称、开发商名称、产品代码）
     *
     * @param keyword 搜索关键字，为空时查询全部
     */
    Page<PluginCache> queryPage(@Param("keyword") String keyword);

    /**
     * 查询插件总数
     */
    int count();

    /**
     * 查询当前最大排序值
     */
    int maxSortOrder();

    /**
     * 批量新增插件
     *
     * @param plugins  待新增插件列表
     * @param baseSort 已有最大排序值（新增插件在此基础上递增）
     */
    int insertBatch(@Param("plugins") List<PluginCache> plugins, @Param("baseSort") int baseSort);

    /**
     * 批量更新已存在插件的评分、图标、贝叶斯评分信息
     */
    int updateBatch(@Param("plugins") List<PluginCache> plugins);

    /**
     * 查询插件更新时间记录
     */
    List<UpdateTimeCache> queryUpdateTime();

    /**
     * 分页查询插件更新时间记录（按更新时间倒序）
     */
    Page<UpdateTimeCache> queryUpdateTimePage();

    /**
     * 新增插件更新时间记录
     */
    int insertUpdateTime(UpdateTimeCache updateTime);
}

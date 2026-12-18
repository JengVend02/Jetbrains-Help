package com.zyp.help.service.impl;

import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.plugin.model.PluginCache;
import com.zyp.help.mapper.PluginMapper;
import com.zyp.help.service.PluginService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.List;

@Service
public class PluginServiceImpl implements PluginService {

    @Resource
    PluginMapper pluginMapper;

    @Override
    public List<PluginCache> listPlugins() {
        return pluginMapper.queryAll();
    }

    @Override
    public List<UpdateTimeCache> listUpdateTime() {
        return pluginMapper.queryUpdateTime();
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

package com.zyp.help.request.plugin;

import com.zyp.help.request.PagedQueryRequest;
import lombok.Getter;
import lombok.Setter;

/**
 * 插件分页搜索请求
 */
@Getter
@Setter
public class PluginQueryReq extends PagedQueryRequest {

    /**
     * 搜索关键字（模糊匹配插件名称、开发商名称、产品代码）
     */
    private String keyword;
}

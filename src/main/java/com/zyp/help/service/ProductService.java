package com.zyp.help.service;

import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.product.model.ProductCache;

import java.util.List;

/**
 * 产品信息服务接口
 */
public interface ProductService {

    /**
     * 查询全部产品（直接查询数据库）
     */
    List<ProductCache> listProducts();

    /**
     * 查询产品更新时间记录（直接查询数据库）
     */
    List<UpdateTimeCache> listUpdateTime();

    /**
     * 保存新增产品及更新时间记录
     *
     * @param newProducts 新增产品列表
     * @return 本次更新的更新时间记录
     */
    UpdateTimeCache saveNewProducts(List<ProductCache> newProducts);
}

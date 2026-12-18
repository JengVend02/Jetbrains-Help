package com.zyp.help.mapper;

import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.product.model.ProductCache;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 产品信息数据访问接口
 */
public interface ProductMapper {

    /**
     * 查询全部产品
     */
    List<ProductCache> queryAll();

    /**
     * 查询产品总数
     */
    int count();

    /**
     * 查询当前最大排序值
     */
    int maxSortOrder();

    /**
     * 批量新增产品
     *
     * @param products 待新增产品列表
     * @param baseSort 已有最大排序值（新增产品在此基础上递增）
     */
    int insertBatch(@Param("products") List<ProductCache> products, @Param("baseSort") int baseSort);

    /**
     * 查询产品更新时间记录
     */
    List<UpdateTimeCache> queryUpdateTime();

    /**
     * 新增产品更新时间记录
     */
    int insertUpdateTime(UpdateTimeCache updateTime);
}

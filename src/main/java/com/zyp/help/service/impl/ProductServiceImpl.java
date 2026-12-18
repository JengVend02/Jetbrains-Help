package com.zyp.help.service.impl;

import com.zyp.help.context.common.UpdateTimeCache;
import com.zyp.help.context.product.model.ProductCache;
import com.zyp.help.mapper.ProductMapper;
import com.zyp.help.service.ProductService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {

    @Resource
    ProductMapper productMapper;

    @Override
    public List<ProductCache> listProducts() {
        return productMapper.queryAll();
    }

    @Override
    public List<UpdateTimeCache> listUpdateTime() {
        return productMapper.queryUpdateTime();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UpdateTimeCache saveNewProducts(List<ProductCache> newProducts) {
        int oldNum = productMapper.count();
        int addNum = newProducts.size();
        int baseSort = productMapper.maxSortOrder();

        productMapper.insertBatch(newProducts, baseSort);

        UpdateTimeCache updateTimeCache = new UpdateTimeCache(oldNum, addNum);
        productMapper.insertUpdateTime(updateTimeCache);
        return updateTimeCache;
    }
}

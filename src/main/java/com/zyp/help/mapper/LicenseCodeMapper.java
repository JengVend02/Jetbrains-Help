package com.zyp.help.mapper;

import com.github.pagehelper.Page;
import com.zyp.help.context.license.model.GenerateLicenseBody;
import com.zyp.help.request.licenseCode.CodeHistoryReq;
import com.zyp.help.request.licenseCode.DelCodeHistoryReq;
import org.apache.ibatis.annotations.Param;


public interface LicenseCodeMapper {
    /**
     * 查询激活码历史
     */
    Page<GenerateLicenseBody> query(@Param("req") CodeHistoryReq req);

    GenerateLicenseBody insert(@Param("req") GenerateLicenseBody req);

    int delete(@Param("req") DelCodeHistoryReq req);
}

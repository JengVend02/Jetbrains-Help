package com.zyp.help.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.zyp.help.context.license.model.GenerateLicenseBody;
import com.zyp.help.mapper.LicenseCodeMapper;
import com.zyp.help.request.licenseCode.CodeHistoryReq;
import com.zyp.help.request.licenseCode.DelCodeHistoryReq;
import com.zyp.help.response.PageWrapper;
import com.zyp.help.response.Resp;
import com.zyp.help.service.LicenseCodeService;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;

@Service
public class LicenseCodeServiceImpl implements LicenseCodeService {

    @Resource
    LicenseCodeMapper licenseCodeMapper;

    @Override
    public Resp<PageWrapper<GenerateLicenseBody>> query(CodeHistoryReq req) {
        PageHelper.startPage(req.getPageNumber(), req.getPageSize());
        Page<GenerateLicenseBody> pages = licenseCodeMapper.query(req);
        return Resp.success(PageWrapper.of(pages));
    }

    @Override
    public Resp<GenerateLicenseBody> insert(GenerateLicenseBody req) {
        GenerateLicenseBody body = licenseCodeMapper.insert(req);
        return Resp.success(body);
    }

    @Override
    public Resp<String> delete(DelCodeHistoryReq req) {
        int a = licenseCodeMapper.delete(req);
        if (a > 0) {
            return Resp.success("成功");
        }
        return Resp.failed(-1,"失败");
    }
}

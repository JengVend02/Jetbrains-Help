package com.zyp.help.service;

import com.zyp.help.context.license.model.GenerateLicenseBody;
import com.zyp.help.request.licenseCode.CodeHistoryReq;
import com.zyp.help.request.licenseCode.DelCodeHistoryReq;
import com.zyp.help.response.PageWrapper;
import com.zyp.help.response.Resp;


public interface LicenseCodeService {
    Resp<PageWrapper<GenerateLicenseBody>> query(CodeHistoryReq req);
    Resp<GenerateLicenseBody> insert(GenerateLicenseBody req);
    Resp<String> delete(DelCodeHistoryReq req);
}

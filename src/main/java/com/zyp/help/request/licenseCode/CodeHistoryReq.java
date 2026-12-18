package com.zyp.help.request.licenseCode;

import com.zyp.help.context.AgentContextHolder;
import com.zyp.help.request.PagedQueryRequest;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class CodeHistoryReq extends PagedQueryRequest {
    /** powerConfMd5 */
    private String powerConfMd5;
    /** 主键ID */
    private String codeId;
    /** 原始标识,用来标识用户 */
    private String configKey;
    /** 许可证名称（公司或组织名称） */
    private String licenseName;
    /** 被授权人名称（使用者名称） */
    private String assigneeName;
    /** 许可证类型（PERPETUAL:永久许可证,ANNUAL:年度许可证,MONTHLY:月度许可证） */
    private String licenseType;
    /** 产品代码（多个代码用逗号分隔，为空时包含所有产品） */
    private String productCode;

    public CodeHistoryReq(){
        this.powerConfMd5 = AgentContextHolder.getPowerConfContentMd5();
    }
}

package com.zyp.help.request.licenseCode;

import com.zyp.help.context.AgentContextHolder;
import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Getter
@Setter
public class DelCodeHistoryReq implements Serializable {
    /** powerConfMd5 */
    private String powerConfMd5;
    /** 主键ID */
    private String codeId;
    /** 原始标识,用来标识用户 */
    private String configKey;

    public DelCodeHistoryReq() {
        this.powerConfMd5 = AgentContextHolder.getPowerConfContentMd5();
    }
}

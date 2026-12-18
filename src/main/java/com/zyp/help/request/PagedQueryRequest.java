package com.zyp.help.request;

import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Getter
@Setter
public class PagedQueryRequest implements Serializable {
    private int pageNumber;
    private int pageSize;

    public PagedQueryRequest() {
        this.pageNumber = 1;
        this.pageSize = 10;
    }
}

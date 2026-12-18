package com.zyp.help.response;

import com.github.pagehelper.Page;

import java.io.Serializable;
import java.util.List;

/**
 * @author Heshuai
 * @date 2024-08-22 10:50:09
 */

public class PageWrapper<T> implements Serializable {

    /**
     * 总记录数
     */
    private long total;

    /**
     * 本页数据
     */
    private List<T> list;

    /**
     * 当前页码
     */
    private int pageNum;

    /**
     * 每页的数量
     */
    private int pageSize;


    /**
     * 当前页的数量
     */
    private int size;

    /**
     * 总页数
     */
    private int pages;

    /**
     * 是否第一页
     */
    private boolean isFirstPage;

    /**
     * 是否最后一页
     */
    private boolean isLastPage;

    public PageWrapper() {
    }

    public PageWrapper(List<T> list, long total, int pageNum, int pageSize) {
        this.list = list;
        this.total = total;
        this.pageNum = pageNum;
        this.pageSize = pageSize;

        isFirstPage = pageNum == 1;
        isLastPage = true;

        //  计算本页数量
        this.size = list.size();

        //  计算总页数
        if (total != 0) {
            pages = (int) (total / pageSize + ((total % pageSize == 0) ? 0 : 1));
            isLastPage = pageNum == pages;
        }
    }

    public PageWrapper(List<T> list, PageWrapper pageInfo) {
        this.list = list;
        this.total = pageInfo.getTotal();
        this.pageNum = pageInfo.getPageNum();
        this.pageSize = pageInfo.getPageSize();

        this.isFirstPage = pageInfo.isFirstPage;
        this.isLastPage = pageInfo.isLastPage;
        this.size = pageInfo.getSize();
        this.pages = pageInfo.getPages();
    }


    public static <T> PageWrapper<T> of(Page<T> pages) {
        return new PageWrapper<>(pages.getResult(), pages.getTotal(), pages.getPageNum(), pages.getPageSize());
    }

    public static <T> PageWrapper<T> of(List<T> list, long total, int pageNum, int pageSize) {
        return new PageWrapper<>(list, total, pageNum, pageSize);
    }

    public static <T> PageWrapper<T> of(List<T> list, PageWrapper pageInfo) {
        return new PageWrapper<>(list, pageInfo);
    }


    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }

    public List<T> getList() {
        return list;
    }

    public void setList(List<T> list) {
        this.list = list;
    }

    public int getPageNum() {
        return pageNum;
    }

    public void setPageNum(int pageNum) {
        this.pageNum = pageNum;
    }

    public int getPageSize() {
        return pageSize;
    }

    public void setPageSize(int pageSize) {
        this.pageSize = pageSize;
    }

    public int getSize() {
        return size;
    }

    public void setSize(int size) {
        this.size = size;
    }

    public int getPages() {
        return pages;
    }

    public void setPages(int pages) {
        this.pages = pages;
    }

    public boolean isFirstPage() {
        return isFirstPage;
    }

    public void setFirstPage(boolean firstPage) {
        isFirstPage = firstPage;
    }

    public boolean isLastPage() {
        return isLastPage;
    }

    public void setLastPage(boolean lastPage) {
        isLastPage = lastPage;
    }
}

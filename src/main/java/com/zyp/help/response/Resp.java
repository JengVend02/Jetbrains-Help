package com.zyp.help.response;

import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Setter
@Getter
public class Resp<T> implements Serializable {
    private Boolean success;
    private Integer code;
    private String msg;
    private T value;

    public static <T> Resp<T> success(T t) {
        Resp<T> resp = new Resp<>();
        resp.setCode(0);
        resp.setMsg("");
        resp.setValue(t);
        return resp;
    }

    public static <T> Resp<T> failed(Integer code, String msg) {
        Resp<T> resp = new Resp<>();
        if (code == null || code.intValue() == 0) {
            code = 0;
        }
        resp.setCode(code);
        resp.setMsg(msg);
        return resp;
    }

    public static <T> Resp<T> failed(Integer code, String msg, T t) {
        Resp<T> resp = new Resp<>();
        if (code == null || code.intValue() == 0) {
            code = 0;
        }
        resp.setCode(code);
        resp.setMsg(msg);
        resp.setValue(t);
        return resp;
    }

    public Boolean success() {
        return code == 0;
    }

    public Boolean getSuccess() {
        return code == 0;
    }

    @Override
    public String toString() {
        return "Resp{" +
                "code=" + code +
                ", msg='" + msg + '\'' +
                ", value=" + value +
                '}';
    }
}

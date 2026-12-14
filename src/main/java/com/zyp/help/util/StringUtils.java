package com.zyp.help.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.regex.Pattern;

@Slf4j(topic = "字符校验工具")
@NoArgsConstructor(access = AccessLevel.PRIVATE)  // 私有构造函数，防止实例化

public class StringUtils {
    // 允许：中文、字母、数字、下划线(_)、短横线(-)、@、点号(.)、英文逗号(,)（非空）
    private static final Pattern PATTERN = Pattern.compile("^[\\u4e00-\\u9fa5a-zA-Z0-9_.,@-]+$");

    public static boolean isValid(String input) {
        if (input == null || input.isEmpty()) {
            return false;
        }
        return PATTERN.matcher(input).matches();
    }

    public static void main(String[] args) {
        System.out.println(isValid("user@example.com")); // true
        System.out.println(isValid("张三_test-01.v2@abc")); // true
        System.out.println(isValid("test,1")); // false（包含 #）
    }
}

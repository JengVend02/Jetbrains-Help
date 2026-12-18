package com.zyp.help.config.handlers;

import org.apache.ibatis.type.BaseTypeHandler;
import org.apache.ibatis.type.JdbcType;
import org.apache.ibatis.type.MappedJdbcTypes;
import org.apache.ibatis.type.MappedTypes;

import java.sql.CallableStatement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

// 1. 指定它要处理的 Java 类型 (这里是你的 Enum)
@MappedTypes(ValueEnum.class)
// 2. 指定它要处理的 JDBC 类型（数据库字段类型）
// 数据库存储的是 String value，所以是 VARCHAR
@MappedJdbcTypes(JdbcType.VARCHAR)
public class EnumsTypeHandler<E extends Enum<E> & ValueEnum> extends BaseTypeHandler<E> {

    private Class<E> type;

    public EnumsTypeHandler() {
    }

    public EnumsTypeHandler(Class<E> type) {
        if (type == null) throw new IllegalArgumentException("Type argument cannot be null");
        this.type = type;
    }

    @Override
    public void setNonNullParameter(PreparedStatement ps, int i, E parameter, JdbcType jdbcType) throws SQLException {
        // 使用 ps.setString() 将枚举的 code 写入 PreparedStatement
        ps.setString(i, parameter.getValue());
    }

    @Override
    public E getNullableResult(ResultSet rs, String columnName) throws SQLException {
        // 使用 rs.getString() 读取数据库 String 值
        String code = rs.getString(columnName);
        if (rs.wasNull() || code == null) {
            return null;
        }
        return valueToEnum(code);
    }

    // 处理查询结果 (数据库 String 值 -> Java Enum) - 按列索引
    @Override
    public E getNullableResult(ResultSet rs, int columnIndex) throws SQLException {
        // 使用 rs.getString() 读取数据库 String 值
        String code = rs.getString(columnIndex);
        if (rs.wasNull() || code == null) {
            return null;
        }
        return valueToEnum(code);
    }

    // 处理存储过程结果 (数据库 String 值 -> Java Enum)
    @Override
    public E getNullableResult(CallableStatement cs, int columnIndex) throws SQLException {
        // 使用 cs.getString() 读取数据库 String 值
        String code = cs.getString(columnIndex);
        if (cs.wasNull() || code == null) {
            return null;
        }
        return valueToEnum(code);
    }


    // 辅助方法：根据 String code 查找枚举
    private E valueToEnum(String value) {
        // 遍历枚举常量来查找匹配的 value
        if (type != null) {
            for (E e : type.getEnumConstants()) {
                if (e.getValue().equalsIgnoreCase(value)) { // 忽略大小写进行比较
                    return e;
                }
            }
            throw new IllegalArgumentException("Unknown enum value: " + value + " for type: " + type.getName());
        }
        return null;
    }
}

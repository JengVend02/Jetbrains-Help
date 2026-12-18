package com.zyp.help.config.handlers;

import com.alibaba.fastjson2.JSON;
import com.zyp.help.context.plugin.model.PluginCache;
import org.apache.ibatis.type.BaseTypeHandler;
import org.apache.ibatis.type.JdbcType;
import org.apache.ibatis.type.MappedTypes;

import java.sql.CallableStatement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * 插件评分信息（PluginCache.RatingObject）与数据库 JSON 文本之间的类型转换器
 */
@MappedTypes(PluginCache.RatingObject.class)
public class RatingObjectTypeHandler extends BaseTypeHandler<PluginCache.RatingObject> {

    @Override
    public void setNonNullParameter(PreparedStatement ps, int i, PluginCache.RatingObject parameter, JdbcType jdbcType) throws SQLException {
        ps.setString(i, JSON.toJSONString(parameter));
    }

    @Override
    public PluginCache.RatingObject getNullableResult(ResultSet rs, String columnName) throws SQLException {
        return parse(rs.getString(columnName));
    }

    @Override
    public PluginCache.RatingObject getNullableResult(ResultSet rs, int columnIndex) throws SQLException {
        return parse(rs.getString(columnIndex));
    }

    @Override
    public PluginCache.RatingObject getNullableResult(CallableStatement cs, int columnIndex) throws SQLException {
        return parse(cs.getString(columnIndex));
    }

    private PluginCache.RatingObject parse(String json) {
        if (json == null || json.trim().isEmpty()) {
            return null;
        }
        return JSON.parseObject(json, PluginCache.RatingObject.class);
    }
}

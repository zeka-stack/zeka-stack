package dev.dong4j.zeka.admin;

import dev.dong4j.zeka.kernel.test.ZekaTest;
import dev.dong4j.zeka.starter.security.support.DynamicIgnoreUrl;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

/**
 * 装配冒烟测试: 认证 SDK 与 cubo-security 组件在业务服务的装配正确性.
 *
 * @author dong4j
 * @version 1.0.0
 * @email "mailto:dong4j@gmail.com"
 * @since 1.0.0
 */
@Slf4j
@ZekaTest
@TestPropertySource(locations = "classpath:application-junit.yml")
class DashboardAssemblyTest {

    @Resource
    private DynamicIgnoreUrl dynamicIgnoreUrl;

    @DisplayName("统一放行名单装配: 内置端点与自定义放行合并")
    @Test
    void testIgnoreUrlMerged() {
        Assertions.assertTrue(this.dynamicIgnoreUrl.getAllIgnoreUrlList().contains("/check"),
            "内置端点应在放行名单");
        Assertions.assertTrue(this.dynamicIgnoreUrl.getAllIgnoreUrlList().contains("/doc.html"),
            "内置文档端点应在放行名单");
        Assertions.assertTrue(this.dynamicIgnoreUrl.getAllIgnoreUrlList().contains("/api/public/**"),
            "自定义放行应合并进全局名单");
    }
}

package dev.dong4j.zeka.admin.dashboard.controller;

import dev.dong4j.zeka.kernel.auth.CurrentUser;
import dev.dong4j.zeka.starter.rest.ServletController;
import dev.dong4j.zeka.starter.rest.annotation.RestControllerWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * 业务样例接口: 验证统一认证接入后的受保护接口与当前用户注入.
 *
 * <p>本接口未配置放行, 由 domi-auth SDK 的 AuthInterceptor 验签保护;
 * 当前用户通过 cubo-rest 的 @CurrentUser 参数注入获取(SDK 已写入上下文).</p>
 *
 * @author dong4j
 * @version 1.0.0
 * @email "mailto:dong4j@gmail.com"
 * @since 1.0.0
 */
@Slf4j
@Tag(name = "仪表盘接口")
@RestControllerWrapper("/api/dashboard")
public class DashboardController extends ServletController {

    /**
     * 服务信息(受认证保护).
     *
     * @param currentUser 当前登录用户(拦截器注入)
     * @return 服务与用户信息
     */
    @Operation(summary = "服务信息")
    @RequestMapping("/info")
    public Map<String, Object> info(CurrentUser currentUser) {
        log.info("当前用户: {} ({})", currentUser.getUsername(), currentUser.getId());
        Map<String, Object> data = new LinkedHashMap<>(8);
        data.put("service", "felo-dashboard");
        data.put("authMode", "domi-auth(unified)");
        data.put("serverTime", LocalDateTime.now().toString());
        data.put("userId", currentUser.getId());
        data.put("username", currentUser.getUsername());
        return data;
    }

    /**
     * 公开信息(放行名单内, 无需登录).
     *
     * @return 版本信息
     */
    @Operation(summary = "公开信息(免登录)")
    @GetMapping("/public/ping")
    public Map<String, Object> ping() {
        Map<String, Object> data = new LinkedHashMap<>(4);
        data.put("service", "felo-dashboard");
        data.put("pong", true);
        return data;
    }
}

package dev.dong4j.zeka.admin;

import dev.dong4j.zeka.starter.launcher.ZekaStarter;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Zeka Admin 启动入口.
 *
 * <p>继承 {@link ZekaStarter} 使用框架统一生命周期(日志、配置、扩展点),
 * 不另建 main() 启动链. 包名 {@code dev.dong4j.zeka.admin} 落在框架默认扫描前缀
 * {@code dev.dong4j.zeka} 内, 无需额外设置 JVM 包前缀属性.</p>
 *
 * @author dong4j
 * @version 1.0.0
 * @email "mailto:dong4j@gmail.com"
 * @since 1.0.0
 */
@SpringBootApplication
public class ZekaAdminApplication extends ZekaStarter {
}

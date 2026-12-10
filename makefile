vibe-kanban:
	npx vibe-kanban

.PHONY: ai-generate ai-check ai-audit zeka-cli-build zeka-cli-test

# Keep site, Skills and offline knowledge aligned with the maintained sources.
ai-generate:
	python3 supports/zeka-cli/scripts/generate.py

ai-check:
	python3 supports/zeka-cli/scripts/generate.py --check

ai-audit:
	python3 supports/zeka-cli/scripts/audit.py

zeka-cli-build: ai-generate
	cd supports/zeka-cli && go build -trimpath -o bin/zeka ./cmd/zeka

zeka-cli-test:
	cd supports/zeka-cli && go test ./... && go vet ./...

# 当前版本由发布父 POM 决定。OUT 可指向系统临时目录以保存不同批次的报告。
OUT ?= $(CURDIR)/target/batch0
BATCH0 = python3 cubo-starter-examples/ci/batch0.py --root "$(CURDIR)" --out "$(OUT)" $(if $(VERSION),--version "$(VERSION)")

.PHONY: f01-stage f01-verify f02-parallel f03-autoconfig f04-smoke f04-red-green
f01-stage:
	$(BATCH0) stage
f01-verify:
	$(BATCH0) verify
f02-parallel:
	$(BATCH0) parallel
f03-autoconfig:
	$(BATCH0) autoconfig
f04-smoke:
	$(BATCH0) smoke
f04-red-green:
	$(BATCH0) red-green

# 批次一各目标共享 F01 候选制品，分别保存独立的工程副本和验收报告。
BATCH1 = python3 -B cubo-starter-examples/ci/batch1.py --root "$(CURDIR)" --out "$(OUT)" $(if $(VERSION),--version "$(VERSION)")
.PHONY: k01-contract k03-identity t01-launcher t02-servlet d01-mysql d02-mysql d03-dict d04-dict-cache
k01-contract:
	$(BATCH1) k01
k03-identity:
	$(BATCH1) k03
t01-launcher:
	$(BATCH1) t01
t02-servlet:
	$(BATCH1) t02
d01-mysql:
	$(BATCH1) d01
d02-mysql:
	$(BATCH1) d02
d03-dict:
	$(BATCH1) d03
d04-dict-cache:
	$(BATCH1) d04

# 消息验收按 broker 单独启动临时容器，可传入自定义 Maven settings 与仓库参数。
.PHONY: m01-rocketmq m01-kafka
m01-rocketmq:
	python3 -B cubo-starter-examples/ci/messaging.py rocketmq $(M01_MVN_ARGS)
m01-kafka:
	python3 -B cubo-starter-examples/ci/messaging.py kafka $(M01_MVN_ARGS)

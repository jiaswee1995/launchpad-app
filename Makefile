DOCKER_REPO ?= $(DOCKER_REPO)
DOCKER_IMAGE ?= $(DOCKER_IMAGE)
VERSION ?= latest

# 构建 Docker 镜像
docker-build:
	@echo "Building Docker image with tag: $(VERSION)"
	docker build -t $(DOCKER_IMAGE):$(VERSION) .

# 推送 Docker 镜像
docker-push:
	@echo "Pushing Docker image with tag: $(VERSION)"
	docker push $(DOCKER_IMAGE):$(VERSION)

# 推送 latest 标签的 Docker 镜像
docker-push-latest:
	@echo "Pushing Docker image with tag: latest"
	docker tag $(DOCKER_IMAGE):$(VERSION) $(DOCKER_IMAGE):latest
	docker push $(DOCKER_IMAGE):latest

# 构建并推送镜像
build-and-push: docker-build docker-push docker-push-latest


pwd = $(shell pwd)

local:
	go build brewctrl.go
	yarn install
	yarn run build

rpi:
	env GOOS=linux GOARCH=arm GOARM=5 go build brewctrl.go
	yarn install
	yarn run build



IMAGE ?= "mohaine/brewctrl"

# Defaults to the date and the first 8 of the git revision, e.g. 2026-12-18-48ee6992
ifndef VERSION
VERSION := $(shell date +%Y-%m-%d)-$(shell git rev-parse --short=8 HEAD)
endif


DIST_PLATFORMS ?= linux/amd64,linux/arm64,linux/arm/v7,linux/arm/v6

DOCKER_BUILD_ARGS = \
	--build-arg VERSION_HASH=$(shell git rev-parse HEAD) \
	--build-arg BUILD_TIME=$(shell date -Iseconds)

# The version shown in the UI. `make dist` builds the tag it just made; any other
# build is described from the nearest tag, e.g. 3.0-4-gf24ab64-dirty.
UI_VERSION ?= $(shell git describe --tags --always --dirty)

docker:
	docker build $(if $(PLATFORM),--platform $(PLATFORM)) $(DOCKER_BUILD_ARGS) \
		--build-arg VERSION=$(UI_VERSION) -t $(IMAGE) .

# Tags HEAD as VERSION. Fails on uncommitted changes or if the tag is already on another commit.
tag:
	@if [ -n "$$(git status --porcelain)" ]; then \
		echo "Uncommitted changes; commit them before tagging $(VERSION)."; exit 1; \
	fi
	@if git rev-parse -q --verify "refs/tags/$(VERSION)" >/dev/null; then \
		if [ "$$(git rev-parse '$(VERSION)^{commit}')" != "$$(git rev-parse HEAD)" ]; then \
			echo "Tag $(VERSION) already exists on another commit."; exit 1; \
		fi; \
		echo "Tag $(VERSION) already points at this commit."; \
	else \
		git tag -a "$(VERSION)" -m "BrewCtrl $(VERSION)"; \
		echo "Tagged $$(git rev-parse --short HEAD) as $(VERSION)."; \
	fi

dist: tag
	docker buildx build --platform $(DIST_PLATFORMS) $(DOCKER_BUILD_ARGS) \
		--build-arg VERSION=$(VERSION) \
		-t $(IMAGE):$(VERSION) -t $(IMAGE):latest \
		$(if $(PUSH),--push,--load) .
	@echo "Built $(IMAGE):$(VERSION) for $(DIST_PLATFORMS)"

.PHONY: local rpi docker tag dist clean

clean:
	rm -rf build


pwd = $(shell pwd)

local:
	go build brewctrl.go
	yarn install
	yarn run build
	
rpi:
	env GOOS=linux GOARCH=arm GOARM=5 go build brewctrl.go
	yarn install
	yarn run build


# Build the container image. Set PLATFORM to cross-build, for example
#   make docker PLATFORM=linux/arm/v7
docker:
	docker build $(if $(PLATFORM),--platform $(PLATFORM)) \
		--build-arg VERSION_HASH=$(shell git rev-parse HEAD) \
		--build-arg BUILD_TIME=$(shell date -Iseconds) \
		-t brewctrl .

clean:
	rm -rf build
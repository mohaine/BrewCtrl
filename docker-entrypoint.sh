#!/bin/sh
# The server looks for web/ and its configuration in the working directory.
# /data is that directory, and may be a fresh volume, so point it at the files
# shipped in the image before starting.
set -e

ln -sfn /opt/brewctrl/web web
if [ ! -e cfg.json ] && [ ! -e cfg.json.dist ]; then
    cp /opt/brewctrl/cfg.json.dist cfg.json.dist
fi

exec /opt/brewctrl/brewctrl "$@"

# BrewCtrl
=============

Software for automated brew mash control
-------------

# Raspberry Pi Images

Strandard Raspberry Pi images can be downloaded from here:

https://www.graessle.net/beer/brewctrl/releases/

There are two flavors:

1) headless - Brings up web server UI only.  Meant for use only remotely via other devices on network.
2) kiosk - Same as above, but also boots directly into Chromium fullscreen with UI loaded.

The above are very similar to the default Raspbian images.  For install instructions, please see:

https://www.raspberrypi.org/documentation/raspbian/


# To Develop on a Desktop Machine
    
    npm install
    npm start
    

    go get github.com/gorilla/websocket
    go run brewctrl.go --mock --port 2739

    load http://localhost:3000/ in your browser

# To Build and Run with Docker

Build an image holding the server and the web UI:

    make docker

Try it on a desktop machine with mock GPIO and sensors, then load http://localhost:8080/

    docker run --rm -p 8080:80 brewctrl --mock --port 80

Build for a Raspberry Pi from a desktop machine (use `linux/arm/v6` for a Pi Zero or Pi 1, `linux/arm64` for a 64-bit OS):

    make docker PLATFORM=linux/arm/v7

On the Pi the container needs the GPIO pins and 1-wire sensors under `/sys`, which takes `--privileged`.
The configuration is kept in `/data`, so mount a volume there to keep it between containers:

    docker run -d --restart unless-stopped --privileged -p 80:80 -v brewctrl-data:/data brewctrl

# To view GPIO states in mock mode  

    python pinwatch.py 


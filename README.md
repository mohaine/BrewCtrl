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

On the Pi the container needs the GPIO pins (`/dev/gpiochip*`) and the 1-wire sensors under `/sys`, which takes `--privileged`.
The configuration is kept in `/data`, so mount a volume there to keep it between containers:

    docker run -d --restart unless-stopped --privileged -p 80:80 -v brewctrl-data:/data brewctrl

Clients cannot discover a controller behind Docker's port mapping, because the advertisement does not leave the
container's network. Use `--network host` in place of `-p 80:80` if you want discovery.

# Finding and choosing a controller

The server advertises itself on the local network over mDNS (Bonjour/Avahi) as a `_brewctrl._tcp` service named
`BrewCtrl on <hostname>`, so a client can list controllers without knowing their addresses.

    --mdns-name "Garage brewery"    advertise under another name
    --mdns=false                    do not advertise

To check it from another machine:

    dns-sd -B _brewctrl._tcp        (macOS)
    avahi-browse -r _brewctrl._tcp  (Linux)

The web UI talks to the server it was loaded from. To point it at another controller, enter the address under
Configuration > Controller connection. The choice is kept in that browser until you choose "Use the default".

# GPIO

Pins are driven through the kernel's GPIO character device (`/dev/gpiochip*`). The `io` numbers in the configuration
are the BCM GPIO numbers. The chip carrying the header pins is found automatically; to name it yourself:

    --gpio-chip gpiochip4

The user running the server needs access to the device (the `gpio` group on Raspberry Pi OS). On a kernel without
the character device the server falls back to the deprecated `/sys/class/gpio` files.

# To view GPIO states in mock mode  

    python pinwatch.py 


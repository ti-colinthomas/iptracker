# IP Tracker – GNOME Shell Extension

IP Tracker is a lightweight GNOME Shell extension that displays the public IP address of your host system and a configurable Docker container (e.g., a NordLynx container) directly on your top bar.

It also provides visual cues if the host IP and container IP match, and allows quick configuration of the container name via a popup menu.

# Features

- Shows host public IP on the top bar.
- Shows Docker container public IP (configurable container).
- Visual alert: If the container is not started or it has the same IP as the host


# Installation

1. Clone the repository:
2. Copy the extension to your local GNOME extensions folder:
```
cp -r iptracker ~/.local/share/gnome-shell/extensions/iptracker@username
```
3. Ensure the folder name in extensions matches the UUID in the metadata file
4. Log out and log back in, and use the extensions application to enable.

import St from 'gi://St';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

class IpIndicator {
  constructor(containerName = 'qbittorrent') {
    this.containerName = containerName;

    // Create panel button
    this._indicator = new PanelMenu.Button(0.0, 'IP Indicator', false);

    this.label = new St.Label({
      text: 'Loading...',
      y_align: Clutter.ActorAlign.CENTER,
    });
    this._indicator.add_child(this.label);

    // Add popup menu
    this._menuItem = new PopupMenu.PopupMenuItem(`Container: ${this.containerName}`);
    this._menuInput = new St.Entry({
      text: this.containerName,
      can_focus: true,
      track_hover: true,
    });

    let menuBox = new St.BoxLayout({ vertical: false, style_class: 'popup-menu-item' });
    menuBox.add_child(new St.Label({ text: 'Container: ' }));
    menuBox.add_child(this._menuInput);

    this._menuItem.actor.add_child(menuBox);
    this._indicator.menu.addMenuItem(this._menuItem);

    // Listen for Enter key
    this._menuInput.connect('key-press-event', (_, event) => {
      let symbol = event.get_key_symbol();
      // Check if Enter/Return is pressed
      if (symbol === Clutter.KEY_Return || symbol === Clutter.KEY_KP_Enter) {
        let newContainer = this._menuInput.text.trim();
        if (newContainer.length > 0) {
          this.containerName = newContainer;
          this._menuItem.label.text = `Container: ${this.containerName}`;
          this._refresh();
        }
        return Clutter.EVENT_STOP; // stop further handling
      }
      return Clutter.EVENT_PROPAGATE;
    });

    // this._menuInput.connect('activate', () => {
    //   let newContainer = this._menuInput.text.trim();
    //   if (newContainer.length > 0) {
    //     this.containerName = newContainer;
    //     this._menuItem.label.text = `Container: ${this.containerName}`;
    //     this._refresh();
    //   }
    // });

    this._refresh();
    this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 60, () => {
      this._refresh();
      return GLib.SOURCE_CONTINUE;
    });
  }

  _runCommand(cmd) {
    try {
      let [ok, out, err, exit] = GLib.spawn_command_line_sync(cmd);
      if (ok && exit === 0) {
        return new TextDecoder().decode(out).trim();
      }
    } catch (e) {
      logError(e);
    }
    return null;
  }

  _refresh() {
    // Host public IP
    let hostIp = this._runCommand('curl -s https://api.ipify.org') || 'Error';

    // Docker container IP
    let dockerCmd = `docker exec ${this.containerName} curl -s https://api.ipify.org`;
    let dockerIp = this._runCommand(dockerCmd);

    if (!dockerIp) dockerIp = `Disconnected`;

    this.label.set_text(`Host: ${hostIp} | VPN: ${dockerIp}`);

    // Change background if host IP matches container IP
    if (hostIp !== 'Error' && dockerIp === hostIp) {
      this.label.set_style('background-color: red; color: white; padding: 2px 4px; border-radius: 4px;');
    } if (hostIp !== 'Error' && dockerIp === 'Disconnected') {
      this.label.set_style('background-color: orange; color: black; padding: 2px 4px; border-radius: 4px;');
    } else {
      // Reset to default style
      this.label.set_style('');
    }
  }

  destroy() {
    if (this._timer) {
      GLib.source_remove(this._timer);
      this._timer = null;
    }
    this._indicator.destroy();
  }
}

export default class IpIndicatorExtension {
  constructor() {
    this._ipIndicator = null;
  }

  enable() {
    this._ipIndicator = new IpIndicator('qbittorrent'); // default container
    Main.panel.addToStatusArea('ip-indicator', this._ipIndicator._indicator);
  }

  disable() {
    if (this._ipIndicator) {
      this._ipIndicator.destroy();
      this._ipIndicator = null;
    }
  }
}

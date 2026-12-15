# AW Cards

18 custom cards for Home Assistant in a dark theme. Every card is a wrapper around `button-card` and has a visual editor.

The preview images are rendered from the card code with example data. They are not screenshots from Home Assistant: icons, graphs and fonts differ there.

## Installation

1. In HACS install [button-card](https://github.com/custom-cards/button-card). Depending on the cards you use, also install
   [mini-graph-card](https://github.com/kalkih/mini-graph-card) (graphs),
   [card-mod](https://github.com/thomasloven/lovelace-card-mod) (graph styling) and
   [custom-brand-icons](https://github.com/elax46/custom-brand-icons) (`phu:` icons, Sonos card).
2. In HACS open the three-dot menu, choose **Custom repositories**, add `https://github.com/AndreasWilmer/HomeAssistant` with type **Dashboard**.
3. Install **AW Cards** and reload the browser.
4. Add a card to a dashboard and search for **AW**.

Step by step, including the move from button-card templates: [HACS integration guide](docs/INTEGRATION.md).

## Overview

| Group | Cards |
|---|---|
| Climate | [Climate Row](#climate-row) · [Room Glow](#room-glow) · [Room Graph](#room-graph) · [Room Pill](#room-pill) · [Thermostat](#thermostat) |
| Home | [Door Indicator](#door-indicator) · [Water Leak](#water-leak) · [Sonos Player](#sonos-player) · [Appliance](#appliance) · [Energy](#energy) |
| NAS and network | [NAS Header](#nas-header) · [NAS Metric](#nas-metric) · [NAS Disk](#nas-disk) · [NAS SSD](#nas-ssd) · [UniFi Device](#unifi-device) |
| System | [Updates](#updates) · [Action Button](#action-button) · [Status](#status) |

## Climate

### Climate Row

Compact row with temperature, humidity and either a humidity bar or a temperature gradient.

![Climate Row](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-climate-row-card.png)

```yaml
type: custom:aw-climate-row-card
name: Living Room
temp_entity: sensor.living_room_temperature
hum_entity: sensor.living_room_humidity
```

| Option | Required | Description |
|---|---|---|
| `temp_entity` | yes | Temperature sensor |
| `hum_entity` | yes | Humidity sensor |
| `name` | no | Room name |
| `icon` | no | Own icon |
| `variant` | no | `bar` (default) or `gradient` |

### Room Glow

Tile with an animated glow. Color and pulse speed follow the temperature.

![Room Glow](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-room-glow-card.png)

```yaml
type: custom:aw-room-glow-card
room_name: Living Room
temp_entity: sensor.living_room_temperature
hum_entity: sensor.living_room_humidity
```

| Option | Required | Description |
|---|---|---|
| `temp_entity` | yes | Temperature sensor |
| `hum_entity` | yes | Humidity sensor |
| `room_name` | no | Room name |
| `animation` | no | `false` for a plain tile |

### Room Graph

Large temperature value with a history graph.

![Room Graph](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-room-graph-card.png)

```yaml
type: custom:aw-room-graph-card
room_name: Living Room
temp_entity: sensor.living_room_temperature
hum_entity: sensor.living_room_humidity
```

| Option | Required | Description |
|---|---|---|
| `temp_entity` | yes | Temperature sensor |
| `hum_entity` | yes | Humidity sensor |
| `room_name` | no | Room name |
| `hum_alert` | no | Graph turns red from this humidity (55) |
| `large` | no | `true` for the tall variant |

### Room Pill

Rounded card with temperature and humidity history.

![Room Pill](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-room-pill-card.png)

```yaml
type: custom:aw-room-pill-card
room_name: Living Room
temp_entity: sensor.living_room_temperature
hum_entity: sensor.living_room_humidity
```

| Option | Required | Description |
|---|---|---|
| `temp_entity` | yes | Temperature sensor |
| `hum_entity` | yes | Humidity sensor |
| `room_name` | no | Room name |
| `hours_to_show` | no | History in hours (24) |

### Thermostat

Climate entity with off, heat and temperature buttons.

![Thermostat](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-thermostat-card.png)

```yaml
type: custom:aw-thermostat-card
entity: climate.bathroom
name: Bathroom
temp_entity: sensor.living_room_temperature
hum_entity: sensor.living_room_humidity
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Climate entity |
| `name` | no | Room name |
| `temp_entity` | no | Own temperature sensor and graph |
| `hum_entity` | no | Humidity sensor |
| `up_script` | no | Script for the up button |
| `down_script` | no | Script for the down button |
| `step` | no | Step without scripts (0.5) |

## Home

### Door Indicator

Compact pill showing whether a door is open.

![Door Indicator](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-door-indicator-card.png)

```yaml
type: custom:aw-door-indicator-card
entity: binary_sensor.front_door
name: Front door
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Binary sensor |
| `name` | no | Label |

### Water Leak

Leak state with battery level. Turns red on a leak.

![Water Leak](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-waterleak-card.png)

```yaml
type: custom:aw-waterleak-card
entity: binary_sensor.kitchen_leak
location: Kitchen
battery_entity: sensor.kitchen_leak_battery
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Leak sensor |
| `location` | no | Room name |
| `battery_entity` | no | Battery sensor in % |
| `leak_text` | no | Text on leak (`LECK`) |
| `ok_text` | no | Text when dry (`OK`) |

### Sonos Player

Title, draggable volume bar and playback controls.

![Sonos Player](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-sonos-player-card.png)

```yaml
type: custom:aw-sonos-player-card
entity: media_player.living_room
speaker_name: Living Room
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Media player |
| `speaker_name` | no | Speaker name |
| `icon` | no | Own icon (`phu:sonos-one`) |

### Appliance

Washer or dryer with status, remaining time and power graph. A switch toggles on tap.

![Appliance](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-appliance-card.png)

```yaml
type: custom:aw-appliance-card
entity: sensor.washer_state
name: Washer
state_entity: sensor.washer_state
phase_entity: sensor.washer_phase
finish_entity: sensor.washer_finish
power_entity: sensor.washer_power
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Switch or sensor |
| `name` | no | Device name |
| `icon` | no | Own icon |
| `power_entity` | no | Sensor for the graph |
| `state_entity` | no | Machine state (`run`, `pause`, `stop`) |
| `phase_entity` | no | Program phase |
| `finish_entity` | no | End time (timestamp) |

### Energy

Consumption per period with the solar share.

![Energy](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-energy-card.png)

```yaml
type: custom:aw-energy-card
entity: sensor.washer_today
pv_entity: sensor.washer_pv_today
period: day
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Energy sensor in kWh |
| `pv_entity` | no | Solar energy of the same period |
| `period` | no | `day` (default), `month`, `year` |
| `label` | no | Own label |

## NAS and network

### NAS Header

Title row for a NAS section.

![NAS Header](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-nas-header-card.png)

```yaml
type: custom:aw-nas-header-card
entity: sensor.nas_version
name: NAS
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Sensor shown on the right |
| `name` | no | Title |
| `icon` | no | Own icon |

### NAS Metric

Single value with history graph. Red above the limit.

![NAS Metric](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-nas-metric-card.png)

```yaml
type: custom:aw-nas-metric-card
entity: sensor.nas_cpu
name: CPU
icon: mdi:nas
sub_text: Utilization
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Sensor |
| `name` | no | Title |
| `icon` | no | Own icon |
| `sub_text` | no | Second line |
| `warn_above` | no | Limit (80) |

### NAS Disk

Temperature, bad sectors, model and serial of one disk.

![NAS Disk](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-nas-disk-card.png)

```yaml
type: custom:aw-nas-disk-card
label: Disk 1
temp_entity: sensor.disk_1_temperature
bad_sectors_entity: sensor.disk_1_bad_sectors
model_entity: sensor.disk_1_model
serial_entity: sensor.disk_1_serial
```

| Option | Required | Description |
|---|---|---|
| `temp_entity` | yes | Temperature sensor |
| `label` | no | Disk name |
| `bad_sectors_entity` | no | Bad sector count |
| `model_entity` | no | Model |
| `serial_entity` | no | Serial number |
| `temp_limit` | no | Red above (55) |
| `bad_limit` | no | Icon red from (1) |
| `icon` | no | Own icon |

### NAS SSD

Like NAS Disk with limits for SSDs.

![NAS SSD](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-nas-ssd-card.png)

```yaml
type: custom:aw-nas-ssd-card
label: SSD Cache
temp_entity: sensor.ssd_temperature
bad_sectors_entity: sensor.ssd_bad_sectors
model_entity: sensor.ssd_model
serial_entity: sensor.ssd_serial
```

| Option | Required | Description |
|---|---|---|
| `temp_entity` | yes | Temperature sensor |
| `label` | no | Name |
| `bad_sectors_entity` | no | Bad sector count |
| `model_entity` | no | Model |
| `serial_entity` | no | Serial number |
| `temp_limit` | no | Red above (60) |
| `bad_limit` | no | Icon red from (10) |
| `icon` | no | Own icon |

### UniFi Device

Status or uptime, CPU and update flag. Hold to restart.

![UniFi Device](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-unifi-card.png)

```yaml
type: custom:aw-unifi-card
entity: sensor.switch_state
name: Switch
icon: mdi:switch
status_entity: sensor.switch_state
cpu_entity: sensor.switch_cpu
graph_entity: sensor.switch_cpu
restart_entity: button.switch_restart
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Any sensor of the device |
| `name` | no | Device name |
| `icon` | no | Own icon |
| `status_entity` | no | Connection state |
| `uptime_entity` | no | Boot time |
| `cpu_entity` | no | CPU in % |
| `graph_entity` | no | Sensor for the graph |
| `update_entity` | no | Update available |
| `restart_entity` | no | Restart button |
| `second_row` | no | `status` or `uptime` |
| `hold_text` | no | Confirmation text |

## System

### Updates

Lists all pending `update.*` entities.

![Updates](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-updates-card.png)

```yaml
type: custom:aw-updates-card
```

### Action Button

Calls a service after a confirmation.

![Action Button](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-action-button-card.png)

```yaml
type: custom:aw-action-button-card
name: Update All
icon: mdi:update
service: input_button.press
entity: input_button.update_all
highlight_updates: true
icon_color: "#4CAF50"
```

| Option | Required | Description |
|---|---|---|
| `service` | yes | Service to call |
| `name` | no | Label |
| `entity` | no | Target of the service |
| `icon` | no | Own icon |
| `icon_color` | no | Icon color |
| `confirm_text` | no | Confirmation text |
| `highlight_updates` | no | Green while updates are pending |

### Status

State with up to two detail lines and an optional graph.

![Status](https://raw.githubusercontent.com/AndreasWilmer/HomeAssistant/main/images/cards/aw-status-card.png)

```yaml
type: custom:aw-status-card
entity: sensor.memory_usage
name: RAM
icon: mdi:home-assistant
line1_label: Used
line1_entity: sensor.memory_used
line2_label: Free
line2_entity: sensor.memory_free
warn_above: 90
graph: true
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Sensor |
| `name` | no | Title |
| `icon` | no | Own icon |
| `line1_label` | no | Label of line 1 |
| `line1_entity` | no | Sensor of line 1 |
| `line2_label` | no | Label of line 2 |
| `line2_entity` | no | Sensor of line 2 |
| `warn_above` | no | State red above |
| `graph` | no | `true` shows the history |

## Manual template

Prefer plain YAML without HACS? See [templates](templates/README.md) for the `climate_row` button-card template.

## Disclaimer

This project is not affiliated with or endorsed by any mentioned vendor. All trademarks belong to their respective owners.

## License

[MIT](LICENSE)

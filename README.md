# HomeAssistant

Custom cards and `button-card` templates for Home Assistant (dark theme).

## Requirements

- [button-card](https://github.com/custom-cards/button-card)

## Custom cards (HACS)

All cards are wrappers around `button-card`. No templates have to be copied into the dashboard.

### Installation

1. In HACS install **button-card**. Depending on the cards you use, also install
   [mini-graph-card](https://github.com/kalkih/mini-graph-card) (graphs),
   [card-mod](https://github.com/thomasloven/lovelace-card-mod) (graph styling) and
   [custom-brand-icons](https://github.com/elax46/custom-brand-icons) (`phu:` icons, Sonos card).
2. HACS, three-dot menu, **Custom repositories**: add `https://github.com/AndreasWilmer/HomeAssistant`, type **Dashboard**.
3. Install **AW Cards** and reload the browser.
4. Add a card to a dashboard and search for **AW**. Every card has a visual editor.

### Cards

| Type (`custom:...`) | Required | Optional |
|---|---|---|
| `aw-climate-row-card` | `temp_entity`, `hum_entity` | `name`, `icon`, `variant` (`bar`, `gradient`) |
| `aw-room-glow-card` | `temp_entity`, `hum_entity` | `room_name`, `animation` |
| `aw-room-graph-card` | `temp_entity`, `hum_entity` | `room_name`, `hum_alert` (55), `large` |
| `aw-room-pill-card` | `temp_entity`, `hum_entity` | `room_name`, `hours_to_show` (24) |
| `aw-thermostat-card` | `entity` (climate) | `name`, `temp_entity`, `hum_entity`, `up_script`, `down_script`, `step` (0.5) |
| `aw-door-indicator-card` | `entity` | `name` |
| `aw-waterleak-card` | `entity` | `location`, `battery_entity`, `leak_text`, `ok_text` |
| `aw-sonos-player-card` | `entity` | `speaker_name`, `icon` |
| `aw-appliance-card` | `entity` | `name`, `icon`, `power_entity`, `state_entity`, `phase_entity`, `finish_entity` |
| `aw-energy-card` | `entity` | `pv_entity`, `period` (`day`, `month`, `year`), `label` |
| `aw-nas-header-card` | `entity` | `name`, `icon` |
| `aw-nas-metric-card` | `entity` | `name`, `icon`, `sub_text`, `warn_above` (80) |
| `aw-nas-disk-card` | `temp_entity` | `label`, `bad_sectors_entity`, `model_entity`, `serial_entity`, `temp_limit` (55), `bad_limit` (1), `icon` |
| `aw-nas-ssd-card` | `temp_entity` | same as disk, `temp_limit` 60, `bad_limit` 10 |
| `aw-unifi-card` | `entity` | `name`, `icon`, `status_entity`, `uptime_entity`, `cpu_entity`, `graph_entity`, `update_entity`, `restart_entity`, `second_row` (`status`, `uptime`), `hold_text` |
| `aw-updates-card` | none | |
| `aw-action-button-card` | `service` | `name`, `entity`, `icon`, `icon_color`, `confirm_text`, `highlight_updates` |
| `aw-status-card` | `entity` | `name`, `icon`, `line1_label`, `line1_entity`, `line2_label`, `line2_entity`, `warn_above`, `graph` |

### Examples

```yaml
type: custom:aw-nas-disk-card
label: Disk 1
temp_entity: sensor.example_disk_1_temperature
bad_sectors_entity: sensor.example_disk_1_bad_sectors
model_entity: sensor.example_disk_1_model
serial_entity: sensor.example_disk_1_serial
```

```yaml
type: custom:aw-energy-card
entity: sensor.example_washer_today
pv_entity: sensor.example_washer_pv_today
period: day
```

```yaml
type: custom:aw-action-button-card
name: Update All
icon: mdi:update
service: input_button.press
entity: input_button.example_update_all
highlight_updates: true
```

## Templates
### climate_row

Compact row with room name, temperature, humidity and a humidity bar.

![climate_row in four temperature ranges](images/climate_row_states.svg)

*Illustrations with example data, not screenshots. Fonts and spacing may differ slightly in Home Assistant.*

#### Setup

1. Install **button-card** via HACS and reload the browser.
2. Open your dashboard, choose **Edit dashboard**, then the three-dot menu and **Raw configuration editor**.
3. Paste the content of [`templates/climate_row.yaml`](templates/climate_row.yaml) at the **root level**, next to `views:`.
   If you already have a `button_card_templates:` key, add only the `climate_row:` block below it. A second key with the same name silently replaces the first.
4. Add a card to a view (see below) and save.

#### Card configuration

![Which value appears where](images/climate_row_anatomy.svg)

```yaml
type: custom:button-card
template: climate_row
entity: sensor.example_temperature   # opened by "more-info" on tap
name: Living Room                    # text in the first row
variables:
  temp_entity: sensor.example_temperature
  hum_entity: sensor.example_humidity
```

| Option | Required | Description |
|---|---|---|
| `entity` | yes | Entity shown in the more-info dialog on tap |
| `name` | recommended | Room name |
| `variables.temp_entity` | yes | Temperature sensor in °C, drives the icon color |
| `variables.hum_entity` | yes | Humidity sensor in %, drives the value and the bar |
| `icon` | no | Any icon, default `mdi:thermometer` |

#### Several rooms

```yaml
type: vertical-stack
cards:
  - type: custom:button-card
    template: climate_row
    entity: sensor.living_room_temperature
    name: Living Room
    variables:
      temp_entity: sensor.living_room_temperature
      hum_entity: sensor.living_room_humidity
  - type: custom:button-card
    template: climate_row
    entity: sensor.office_temperature
    name: Office
    icon: mdi:desk
    variables:
      temp_entity: sensor.office_temperature
      hum_entity: sensor.office_humidity
```

#### Behaviour and customization

| Temperature | Icon color |
|---|---|
| below 18 °C | blue |
| 18 to below 23 °C | green |
| 23 to below 27 °C | amber |
| 27 °C and above | red |
| sensor unavailable | grey |

- To change the thresholds or colors, edit `styles.icon` in the template.
- The temperature uses a decimal comma. For a decimal point, remove `.replace('.', ',')` in `custom_fields.t`.
- Unavailable values are shown as `—`.
- Background, corner radius and height are set in `styles.card`.

## Disclaimer

This project is not affiliated with or endorsed by any mentioned vendor. All trademarks belong to their respective owners.

## License

[MIT](LICENSE)

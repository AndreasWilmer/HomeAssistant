# Integrating AW Cards with HACS

## 1. Requirements

[HACS](https://hacs.xyz) must be set up. Install these from HACS first:

| Card | Needed for |
|---|---|
| `button-card` | All cards (required) |
| `mini-graph-card` | Cards with a history graph |
| `card-mod` | Graph styling |
| `custom-brand-icons` | `phu:` icons in the Sonos card |

## 2. Install

1. HACS, three-dot menu, **Custom repositories**.
2. Repository `https://github.com/AndreasWilmer/HomeAssistant`, type **Dashboard**, **Add**.
3. Open **AW Cards** and choose **Download**.
4. Reload the browser (Ctrl+F5). In the companion app, reset the frontend cache.

HACS registers the resource `/hacsfiles/HomeAssistant/HomeAssistant.js` for you. Check it under
**Settings, Dashboards, three-dot menu, Resources**. If your resources are managed in YAML, add it yourself
with type `module`. The browser console shows `AW Cards <version> loaded` when the file was loaded.

## 3. Add cards

* **Visual editor:** edit a dashboard, **Add card**, search for **AW**.
* **YAML:** add a **Manual** card and paste an example from the [README](../README.md).

## 4. Find your entity IDs

* **Developer tools, States:** filter by room or device name.
* Sensors defined in YAML without a `unique_id` do not appear in the entity settings, but they do appear here.
* An entity that shows `unavailable` leaves the card empty. Fix the device or integration first.

## 5. Move from button-card templates

| Old template | New card | Changes |
|---|---|---|
| `climate_row` | `aw-climate-row-card` | `name`, `temp_entity`, `hum_entity` |
| `room_temp_humidity_card` | `aw-room-graph-card` | `room_name`, `temp_entity`, `hum_entity`, `hum_alert` |
| `room_temp_hum_bg_animated` | `aw-room-glow-card` | `room` to `room_name`, `temp` to `temp_entity`, `hum` to `hum_entity` |
| `door_indicator` | `aw-door-indicator-card` | `entity`, `name` |
| `sonos_player_card` | `aw-sonos-player-card` | `entity`, `speaker_name` |
| `waterleak_sensor_card` | `aw-waterleak-card` | `entity`, `location`, `battery_entity` |
| `synology_disk`, `synology_disk_ssd` | `aw-nas-disk-card`, `aw-nas-ssd-card` | `disk: 1` becomes explicit `*_entity` options |
| `synology_nas_metric` | `aw-nas-metric-card` | `entity`, `name`, `icon` |
| `synology_nas_info_customfield_icon` | `aw-nas-header-card` | `entity`, `name`, `icon` |
| `unifi_status_card` | `aw-unifi-card` | `name_text` to `name`, `update_helper_entity` to `update_entity`, `second_row_mode` to `second_row` |
| `ha_updates_overview` | `aw-updates-card` | no options |
| `ha_update_all_button` | `aw-action-button-card` | `service: input_button.press` and `entity` |

`aw-unifi-card` accepts the `update.*` entity of the UniFi integration as `update_entity`; no helper sensor is needed.

Not part of the bundle: `universal_sensor`, `universal_light`, `open_doors_list_card`, `sonos_radio_card`.

## Troubleshooting

| Symptom | Check |
|---|---|
| `Custom element doesn't exist: aw-...` | Resource registered? Browser cache cleared? |
| `Custom element doesn't exist: button-card` | Install `button-card` |
| No graph | Install `mini-graph-card`; the sensor needs history |
| Old version after an update | HACS, AW Cards, **Update information**, then reload the browser |

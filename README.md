# HomeAssistant

Custom cards and `button-card` templates for Home Assistant (dark theme).

## Requirements

- [button-card](https://github.com/custom-cards/button-card)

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

# HomeAssistant

Custom cards and `button-card` templates for Home Assistant (dark theme).

## Requirements

- [button-card](https://github.com/custom-cards/button-card)

## Templates

### climate_row

Compact row with room name, temperature, humidity and a humidity bar.
Copy the content of [`templates/climate_row.yaml`](templates/climate_row.yaml) into your dashboard YAML (root level).

```yaml
type: custom:button-card
template: climate_row
entity: sensor.example_temperature
name: Living Room
variables:
  temp_entity: sensor.example_temperature
  hum_entity: sensor.example_humidity
```

## Disclaimer

This project is not affiliated with or endorsed by any mentioned vendor. All trademarks belong to their respective owners.

## License

[MIT](LICENSE)

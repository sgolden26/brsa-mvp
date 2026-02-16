# Third-Party Data Schema

Vendors and EW systems can push signal data to a URL. The BRSA Tactical Dashboard fetches from configured URLs and normalizes the response for display.

## Expected JSON Format

Your endpoint should return a JSON array of signal objects, or an object with a `signals` or `data` array:

```json
[
  {
    "id": "optional-unique-id",
    "frequency": "2450.5 MHz",
    "signalType": "COMM",
    "strength": 78,
    "bearing": 145,
    "timestamp": 1739692800000,
    "classification": "S",
    "threatLevel": "med"
  }
]
```

## Supported Field Names (Vendor-Agnostic)

We accept flexible field names to support different vendor formats:

| Our field    | Accepted aliases                |
|-------------|----------------------------------|
| frequency   | `frequency`, `freq` (number→"X MHz") |
| signalType  | `signalType`, `type`             |
| strength    | `strength`, `signal_strength`    |
| bearing     | `bearing`                        |
| timestamp   | `timestamp` (ms)                 |
| classification | `classification` (TS/S/C/U)  |
| threatLevel | `threatLevel`, `threat_level`    |

## Required Fields

- `frequency` or `freq`
- `signalType` or `type`
- `strength` or `signal_strength`

Other fields are optional. Missing `classification` uses the source's configured level. Missing `id` is auto-generated.

## Polling

The app polls configured URLs every 5 seconds by default (configurable per source). Ensure your endpoint supports GET requests and returns valid JSON.

## CORS

For cross-origin URLs, the endpoint must allow requests from the app's origin. For internal tactical networks, same-origin deployment is typical.

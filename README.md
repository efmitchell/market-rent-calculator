# Market rent calculator

A free calculator that suggests a market rent for a home in England. A landlord or letting agent types a postcode, picks the property type and number of bedrooms, and gets a suggested monthly rent with a range and a chart.

It is made by [RentCharter](https://rentcharter.org/landlord-rent-calculator). You can put it on any website.

[See it working](https://rentcharter.org/embed/rent-estimator.html?location=E17)

## What is in this repository

| Folder | What it is |
| --- | --- |
| `dist/` | The calculator as one JavaScript file, for any website |
| `examples/` | A plain HTML page that shows the calculator |
| `wordpress/` | A WordPress plugin that adds a `[rentcharter_rent_calculator]` shortcode |
| `odoo/` | An Odoo website addon that adds a "Rent calculator" building block (branches `16.0`, `17.0` and `18.0` hold the version for each Odoo release) |

## Use it on any website

Paste this where the calculator should appear:

```html
<div data-rent-estimator data-location="E17">
  <a href="https://rentcharter.org/landlord-rent-calculator">Market rent calculator by RentCharter</a>
</div>
<script async src="https://rentcharter.org/embed/rent-estimator.js"></script>
```

The script served from rentcharter.org is always the latest version. If you would rather host the file yourself, use `dist/rent-estimator.js` from this repository.

For a fixed version from a CDN, use `https://cdn.jsdelivr.net/gh/efmitchell/market-rent-calculator@1.0.0/dist/rent-estimator.js` as the script address.

The page at [rentcharter.org/landlord-rent-calculator](https://rentcharter.org/landlord-rent-calculator) has a builder that writes this code for you with a live preview.

## Options

Each option is a `data-` attribute on the `<div>`.

| Attribute | Values | Default |
| --- | --- | --- |
| `data-location` | A postcode or postcode district to start with, such as `E17` | none |
| `data-beds` | `0` (studio) to `5` | `2` |
| `data-type` | `flat` or `house` | `flat` |
| `data-theme` | `light` or `dark` | `light` |
| `data-accent` | A colour such as `#2f6df6` | `#2f6df6` |
| `data-title` | Your own heading, or `off` to hide it | Market rent calculator |
| `data-intro` | A line of your own under the heading (160 characters) | none |
| `data-radius` | Corner radius in pixels | `12` |
| `data-width` | Widest the calculator grows, in pixels | `680` |
| `data-font` | `inherit` to use your page's typeface | its own |
| `data-border` | `off` to remove the border | on |
| `data-details` | `open` or `closed` for the optional questions | open on wide screens |
| `data-cta-text` and `data-cta-url` | A button under the result that goes to a page of yours | none |
| `data-key` | A premium licence key (see below) | none |

Set any of these to `off` to hide that part: `data-baths`, `data-furnishing`, `data-condition`, `data-current`, `data-extras`, `data-yearly`, `data-range`, `data-chart`, `data-confidence`, `data-ons`, `data-method`.

## How it works

The calculator sends the postcode, property type and number of bedrooms to `https://rentcharter.org/api/rent-comps` and shows the answer. The estimate is worked out on RentCharter's servers from advertised asking rents. The calculator sets no cookies and loads no fonts, trackers or other libraries.

The free service allows 30 lookups a minute and 300 a day from one visitor.

## Premium

A paid licence adds the range of rents the First-tier Tribunal has set for similar homes nearby. Subscribe at [rentcharter.org/landlord-rent-calculator](https://rentcharter.org/landlord-rent-calculator#premium), then add your key as `data-key`. A key works on the website it was bought for.

## Limits

- England only.
- The result is an estimate from advertised asking rents. It is not a valuation or legal advice.
- The credit link to RentCharter is part of the free calculator. Please leave it in place.

## Licence

The code in this repository is under the MIT licence (the WordPress plugin is GPL v2 or later, the Odoo addon LGPL v3, as those platforms require). The rent data and the estimate service belong to RentCharter and are covered by the [terms of use](https://rentcharter.org/terms).

## Contact

elliot@rentcharter.org

RentCharter is a trading name of RENTERDATA LTD, company number 17534251.

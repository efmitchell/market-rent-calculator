=== RentCharter Market Rent Calculator ===
Contributors: rentcharter
Tags: rent calculator, landlord, letting agent, property, rental
Requires at least: 5.8
Tested up to: 7.2
Requires PHP: 7.2
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A market rent calculator for homes in England. Visitors enter a postcode and get a suggested monthly rent, a range and a chart.

== Description ==

Add a market rent calculator to any page of your site. A landlord or tenant types a postcode, picks the property type and number of bedrooms, and sees:

* a suggested monthly rent
* a likely range
* a chart of where the figure sits
* how confident the estimate is

It suits letting agents, landlord services, property blogs and anyone who writes about renting in England.

**How to use it**

Put this shortcode on a page or post:

`[rentcharter_rent_calculator]`

Start with details already filled in:

`[rentcharter_rent_calculator location="E17" beds="3" type="house"]`

**Shortcode options**

* `location`: a postcode or postcode district to start with
* `beds`: 0 (studio) to 5
* `type`: flat or house
* `theme`: light or dark
* `accent`: a colour code such as #2f6df6
* `title`: your own heading, or off to hide it
* `intro`: a line of your own under the heading
* `radius`, `width`: corner radius and widest size, in pixels
* `font`: inherit to use your theme's typeface
* `border`: off to remove the border
* `details`: open or closed for the optional questions
* `cta_text` and `cta_url`: a button under the result that goes to a page of yours
* Set any of these to off to hide that part: `baths`, `furnishing`, `condition`, `current`, `extras`, `yearly`, `range`, `chart`, `confidence`, `ons`, `method`

**Limits**

The calculator covers England only. Its result is an estimate from advertised asking rents. It is not a valuation or legal advice.

**Optional paid service**

Everything in this plugin is free, and no part of its code is locked or limited. RentCharter also sells a subscription to extra data from its own service: the range of rents the First-tier Tribunal has set for similar homes nearby. If you have a subscription, you can enter its service key in the settings. The key unlocks nothing in the plugin. It is only passed to the rentcharter.org service, which decides what to send back.

== External services ==

This plugin relies on the RentCharter estimate service to work out the rent. The rent data is held by RentCharter and is not included in the plugin.

When a visitor enters a postcode in the calculator, their browser sends a request to `https://rentcharter.org/api/rent-comps`. The request contains the postcode or postcode district, the property type, the number of bedrooms and bathrooms, and the furnishing. If you have entered a RentCharter service key, it is sent too. As with any web request, the service also receives the visitor's IP address and the address of your site. No request is made until a postcode is entered or you set a starting postcode in the shortcode.

The calculator sets no cookies and loads no fonts, trackers or other files from elsewhere.

The service is provided by RentCharter (RENTERDATA LTD): [terms of use](https://rentcharter.org/terms), [privacy notice](https://rentcharter.org/privacy).

== Installation ==

1. Install the plugin and activate it.
2. Add the `[rentcharter_rent_calculator]` shortcode to a page or post.
3. Optional: go to Settings, then Market Rent Calculator, to choose the colours and whether to show the credit link.

== Frequently Asked Questions ==

= Is it free? =

Yes. The free calculator allows 30 lookups a minute and 300 a day from one visitor.

= Which areas does it cover? =

England. Postcodes elsewhere in the UK give no estimate.

= Where do the figures come from? =

From advertised asking rents for similar homes nearby, with official figures from the Office for National Statistics shown for comparison.

= Does it show a link to RentCharter? =

Only if you turn it on in the settings. The calculator is free, and the link is how we ask to be credited.

= Does it slow my site down? =

The calculator is one small script, loaded only on pages that use the shortcode.

== Screenshots ==

1. The calculator with a suggested rent, range and chart.
2. The settings page.

== Changelog ==

= 1.0.0 =
* First release.

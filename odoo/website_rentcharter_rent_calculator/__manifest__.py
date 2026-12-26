{
    "name": "Market Rent Calculator",
    "summary": "A market rent calculator building block for your website (England)",
    "description": """
Adds a "Rent calculator" building block to the website builder. Visitors enter
a postcode in England and see a suggested monthly rent, a range and a chart.
The estimate comes from the RentCharter service at rentcharter.org.
    """,
    "version": "17.0.1.0.0",
    "category": "Website/Website",
    "author": "RentCharter",
    "website": "https://rentcharter.org/landlord-rent-calculator",
    "support": "elliot@rentcharter.org",
    "license": "LGPL-3",
    "depends": ["website"],
    "data": [
        "views/snippets.xml",
    ],
    "assets": {
        "web.assets_frontend": [
            "website_rentcharter_rent_calculator/static/src/js/rent_estimator.js",
            "website_rentcharter_rent_calculator/static/src/js/boot.js",
        ],
    },
    "images": ["static/description/icon.png"],
    "installable": True,
    "application": False,
}

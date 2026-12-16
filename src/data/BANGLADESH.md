# HomeHero Bangladesh • December 2026

64 sample services across 13 categories and 8 cities. Preview at /services?example=1.
Each service.providerId joins providers.id in bangladesh.json. The same ID is the test Firebase UID.
The services CSV includes the provider details for review. Serve the bangladesh folder from the web root.
All WebP files are generated illustrations. No provider endorsements, ratings or job photos are implied.

The teams are fictional. Their example.test emails cannot receive mail. No passwords or active accounts are included.
For real bookings, verify provider identity, coverage, price, scope and consent, then map to their actual UID and email.
Keep sample IDs separate from MongoDB listing IDs. The preview intentionally disables booking.

## Pricing

Prices are estimates in whole taka for the listed unit. Read the description for exclusions.
Benchmarks are mainly from Dhaka. Other cities and specialist jobs are modeled estimates.
Confirm travel, supplies, spare parts and minimum charges before publication.

- [Dhaka Clean](https://dhakaclean.com/blog/cleaning-service-price-guide-dhaka) – deep cleaning, kitchen and bathroom minimums
- [Dhaka Plumbing Solutions](https://dhakaplumbingsolutions.com/plumber-service-in-dhaka-price-list/) – fittings and drainage
- [THB Facility](https://facility.thb.com.bd/) – fan, switch and light installation
- [Mohammadi Engineering](https://acservices.com.bd/services/) – AC service and installation
- [PacknShift](https://www.packnshift.com/truck-lagbe) – local moving ranges
- [BD Interior](https://bdinterior.com/low-cost-interior-design-in-bangladesh/) – painting and carpentry context
- [Shine My Garden](https://shinemygarden.com/) – garden care scope
- [Hossain Trade](https://e-hti.com/servicing) – computer maintenance scope
- [Credible BD](https://www.credible.com.bd/home-cctv-camera-installation/) – camera fitting
- [AyRojgar](https://ayrojgar.com/en/businesses/laundry-pickup-app-en) – laundry pricing context

## Recheck locally

With both repositories side by side and dependencies installed, run from home-hero-server.
The second command needs Firebase CLI and a MongoDB binary for mongodb-memory-server-core.
It creates temporary accounts with random passwords, tests sign-in, listing ownership, bookings and currency totals, then disposes of the fixtures.

```sh
node scripts/bangladesh.cjs
firebase emulators:exec --only auth --project demo-homehero-bd --config firebase.emulators.json "node scripts/bangladesh.cjs --test"
```

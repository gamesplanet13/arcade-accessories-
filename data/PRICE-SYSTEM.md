# Games Planet shared pricing

The public price and stock source is `master-products.json`. Use the inventory-admin page or update this file via the authorized GitHub connection. Never put supplier invoices, acquisition costs or margins in this public repository. New retail prices must be approved by the owner first.

For aliases, edit the canonical record identified by `aliasOf`; mirrored aliases exist only for backward compatibility. CPU/PS2/arcade setup prices derive from components and `setupPricing`. Change the component, not the derived bundle total. Product metadata (photo, variants, description) lives in `category-data.js`; add approved listings there as well as the price record. Old standalone repositories not migrated to the shared runtime still require separate integration.

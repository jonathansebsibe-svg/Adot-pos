ADOT LIYU KURT & KITFO - LAN STATION UPGRADE BUILD

WHAT IS INCLUDED
- Existing ADOT POS dashboard, menu, orders, cashier payment, reports, and admin controls are retained.
- 15 Waiter accounts maximum, 2 Cashier accounts maximum.
- One login each for Kitchen, Bar, VIP Bar, and Meat Section.
- Each waiter uses their own phone/tablet. All devices open the same cashier-PC LAN address.
- Order items route by menu category: Food -> Kitchen, Bar -> Bar, VIP Bar -> VIP Bar, Meat -> Meat Section.
- Station workflow: PENDING -> ACCEPT -> PREPARING -> READY.
- Waiter device shows a READY alert when its own order is marked READY.
- Daily waiter ranking includes all waiter accounts, including those with zero orders.
- Printing, print dialogs, and printer ticket actions have been removed from this build.

SETUP (CASHIER WINDOWS PC)
1. Install Node.js LTS from https://nodejs.org/ if it is not installed.
2. Extract this ZIP into a normal folder, for example C:\ADOT-POS.
3. Open the extracted adot_work folder. Double-click START_ADOT_SERVER.bat and keep the black window open.
4. Find the cashier PC IPv4 address: open Command Prompt and run ipconfig.
5. On every phone/tablet/PC connected to the same Wi-Fi, open http://CASHIER-PC-IP:8787.
6. On first use, create the Admin account on one device only.
7. Admin creates the 15 Waiters, Cashier(s), Kitchen, Bar, VIP Bar, and Meat Section logins in Users.
8. Give each employee their own username/password and have them log in on their own device.
9. If Windows Firewall asks, allow Node.js on Private networks.

IMPORTANT LIMITATIONS / TESTING
- Keep the cashier PC and server window running while staff are using the POS.
- Shared data is stored in adot-data.json beside server.js. Back it up regularly.
- This remains a LAN test build. Passwords are stored in the shared browser/server JSON state and are not protected by server-side authentication or HTTPS. Use only on a trusted private Wi-Fi network; do not expose the server to the public internet.
- Menu and user lists are still synchronized as whole lists. Avoid editing them simultaneously from multiple devices.
- Station progress is merged by station to reduce overwriting between different station devices, but this is not a full transactional database or audit system.
- Test with sample orders from each category and confirm that each station sees only its own category and that waiter READY alerts work on the waiter's own device before using for real sales.
- This is a LAN web app, NOT an Android APK. Android users open it in Chrome; add-to-home-screen depends on the device/browser.
- No physical printer functionality is included by design.

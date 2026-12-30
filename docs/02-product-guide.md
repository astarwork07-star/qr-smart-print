# QR SMART PRINT — Product guide

This guide describes the current cloud-only QR SMART PRINT product. It supersedes older PrintMonk desktop, payment and subscription instructions.

## 1. Shopkeeper setup

1. Open the hosted website.
2. Choose the shop dashboard and create an account with email and password.
3. Verify the email if Supabase Auth requires it.
4. Create the shop workspace and enter the shop name and available contact details.
5. Open the QR section in the dashboard.
6. Copy the customer upload link or print the A4 QR poster.
7. Set the shop to accept or pause new orders.

Each shop has its own upload URL, queue and customer documents. A shop account must only access its own data.

## 2. Customer ordering

Customers do not need an account or an installed application.

1. Scan the shop's QR code.
2. Select 1–3 PDF, JPG or PNG files. Each original file can be up to 15 MB.
3. Choose the print options shown by the shop portal: copies, black-and-white or colour, paper, orientation and single- or double-sided printing.
4. Add an optional note for the shopkeeper.
5. Choose 10, 30 or 60 minutes for document retention.
6. Submit the order.
7. Save the three-digit queue token and use the status link to track the order.

The customer collects the prints directly from the shop.

## 3. Shopkeeper order management

The dashboard shows the shop's order queue and summary counts. A shopkeeper can:

- Open or download a document through a short-lived private link.
- Mark an order as printing or done.
- Reject an order.
- Delete an order and its files.
- Filter by status and sort by newest or oldest.
- Enable or mute new-order sound alerts.
- Pause or resume customer submissions.

The shopkeeper prints manually using the printer already connected to their computer. QR SMART PRINT does not send jobs directly to a printer.

## 4. Document editor

The customer can edit uploaded documents before submitting an order. The shopkeeper can open the editor from an order in the dashboard.

Available page operations include:
- Rotate pages.
- Crop page margins.
- Reorder pages.
- Delete unwanted pages.
- Download the edited PDF.

Shopkeeper-side editing creates a downloaded copy; it does not silently overwrite the original cloud document. This editor changes pages and layout, not individual text inside an existing PDF.

## 5. File retention and privacy

- Customer files are stored in a private Supabase Storage bucket.
- Access is restricted by shop ownership and the order's secret status token.
- Download links are short-lived.
- Expired files become inaccessible and are permanently removed by the cleanup process.
- Customers should not upload documents for longer retention than they need.

## 6. Android and Windows installation

QR SMART PRINT is a Progressive Web App:
- Android: open the HTTPS website in Chrome and choose **Install app** or **Add to Home screen**.
- Windows: open the HTTPS website in Chrome or Edge and choose **Install this site as an app**.

There is no separate Android APK or Windows EXE. Both devices use the same hosted application and backend. See [Web app installation](WEB-APP-INSTALL.md).

## 7. Payments and subscriptions

QR SMART PRINT does not collect payments, generate UPI payment links, calculate print prices or offer subscription plans. Customers and shopkeepers handle printing payment directly outside the application.

## 8. Troubleshooting

- **QR page does not open:** check that the poster uses the correct shop-specific URL.
- **Upload fails:** confirm file type, file size and shop accepting-orders status.
- **Order is not visible:** refresh the dashboard and confirm the customer used this shop's QR code.
- **Document link expired:** use the dashboard to check whether the retention period has elapsed.
- **Dashboard login fails:** check email verification and the configured Supabase Auth redirect URLs.

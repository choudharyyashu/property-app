# CRITICAL CLIENT RE-VERIFICATION AUDIT
## WhatsLandlord Expo — New Client Reported Issues (1 to 8)
**Audit Date:** November 18, 2026  
**Workspace:** `D:\Kiaan\expo`  
**Audit Mode:** STRICT READ-ONLY AUDIT (Zero Source Code Modifications)  
**Status Overview:** 8 Issues Investigated | **8 Issues NOT FIXED**

---

## EXECUTIVE SUMMARY

A forensic, read-only architectural audit was conducted across the frontend screens, data models, state stores, and calculation pipelines of the WhatsLandlord Expo application. Every reported issue was traced directly to source code lines, variable declarations, component trees, and runtime data flows.

### High-Level Summary of Findings

| # | Issue Title | Module / Screen | Primary Defect Type | Audit Status |
| :---: | :--- | :--- | :--- | :---: |
| **1** | Monthly Revenue & Payment Dates | Dashboard & Invoices | Hardcoded KPI + Missing date fields in drilldown & invoice details | **NOT FIXED** |
| **2** | Monthly Collection Shows $0 | Rent & Payments (`rent.tsx`) | Local state initialized to `[]` without hydrating stored payment records | **NOT FIXED** |
| **3** | Rent Ledger Running Balance Mismatch | Ledger & Rent Modules | Dual fractured stores (`pmStore` vs `ledgerStore`) + Conflation of invoice balances with running balances | **NOT FIXED** |
| **4** | Maintenance Inflated Numbers | Maintenance (`maintenance.tsx`) | 4 Primary KPI cards render 100% hardcoded static numbers (`1,508`, `168`, `$94,080`) | **NOT FIXED** |
| **5** | Property Count Mismatch (1 vs 4) | Dashboard vs Properties | Main Dashboard `TOTAL PROPERTIES` is hardcoded as `'1'`; Properties screen lists 4 | **NOT FIXED** |
| **6** | Edit Property Creates a Duplicate | Properties (`properties.tsx`) | Edit button sets no property ID; save handler always executes `id: 'prop-' + Date.now()` create logic | **NOT FIXED** |
| **7** | Property & Unit Deletion Not Working | Properties (`properties.tsx`) | Synthetic setter invokes `pmStore.addProperty(updated[0])` instead of `pmStore.deleteProperty(id)` | **NOT FIXED** |
| **8** | KPI Cards Not Clickable (Collection & Balance) | Rent & Payments (`rent.tsx`) | Rendered as plain non-interactive `<View>` components with zero `onPress` handlers | **NOT FIXED** |

---

# PART 1 — PAYMENT, REVENUE AND RENT LEDGER

## Issue 1: Monthly Revenue and Payment Dates

### 1. Client's Exact Observation
- Main Dashboard displays Monthly Revenue of $4,000.
- Revenue details show two payments of $2,000 each.
- Invoice details do not show when those payments were received.
- Payment dates and transaction dates are missing or not visible.

### 2. Current Application Behavior
- On the Main Dashboard, the "MONTHLY REVENUE" card displays `$4,000`.
- Tapping the card opens a drilldown modal showing:
  - Item 1: "Room1 Rent Receipt • Divyansh Pal 2" — `$2,000` (Status: Cleared)
  - Item 2: "R2 Commercial Suite • Marcus Vance" — `$2,000` (Status: Cleared)
- Neither drilldown item displays a payment date, transaction date, timestamp, or reference number.
- When navigating to Invoice Details in `TenantInvoicesModule.tsx`, the details card displays `invoiceNumber`, `tenantName`, `unit`, `amountDue`, `dueDate`, and `outstandingBalance`. It completely omits `paidDate`, `paymentReceivedDate`, `paymentMethod`, and `transactionReference`.

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/(tabs)/dashboard.tsx`:
  - Lines 94–103: Hardcoded `HERO_METRICS` item (`value: '$4,000'`).
  - Lines 220–238: Static `DRILLDOWN_DETAILS.revenue` array with 2 items of `$2,000` each.
  - Lines 987–1015: Rendering of `HERO_METRICS` mapping over static array.
- `src/components/wll/TenantInvoicesModule.tsx`:
  - Lines 970–1110: `currentView === 'details'` invoice details view omitting payment date fields.
- `src/data/invoicesStore.ts`:
  - Lines 11–32: `TenantInvoice` interface lacks `paidDate`, `paymentDate`, or `paymentTransactionId`.

### 4. Relevant Function or Calculation
```typescript
// src/app/(tabs)/dashboard.tsx lines 94-103
const HERO_METRICS = [
  {
    id: 'rev',
    label: 'MONTHLY REVENUE',
    value: '$4,000',
    badge: 'Active Lease Rent',
    badgeColor: '#10B981',
    icon: 'cash-outline',
    iconColor: '#10B981',
    drilldownKey: 'revenue',
  },
  // ...
];
```
No calculation exists. It is a literal static string.

### 5. Actual Data Source
- Dashboard KPI: Hardcoded static string array in `src/app/(tabs)/dashboard.tsx`.
- Drilldown Modal: Hardcoded static dictionary in `src/app/(tabs)/dashboard.tsx`.
- Invoice Details: `invoicesStore` (`src/data/invoicesStore.ts`) in-memory state.

### 6. Expected Result According to Verified Records
- Monthly Revenue must dynamically aggregate all verified payments received in the current calendar month from the authoritative payment repository (`paymentsStore` or `pmStore`).
- Drilldown list must display each payment record with:
  - Exact Date Paid (e.g., `2026-10-31` / `Oct 31, 2026`)
  - Transaction Reference (e.g., `RCP-640837-ZTR`)
  - Payment Channel / Method (e.g., `ACH Direct`, `Wire Transfer`)
  - Allocated Invoice Number (e.g., `INV-0002`)
- Invoice Details view for paid or partially paid invoices must show:
  - `Payment Received Date` (e.g., `Received: Oct 31, 2026`)
  - `Payment Method` (e.g., `ACH Direct`)
  - `Receipt #` (e.g., `RCP-640837-ZTR`)

### 7. Root Cause
1. **Disconnected Static Mock Data:** Dashboard Monthly Revenue is a static mockup constant, disconnected from `paymentsStore` and `invoicesStore`.
2. **Missing Schema Fields:** `TenantInvoice` in `invoicesStore.ts` does not store payment timestamps or transaction foreign keys.
3. **Missing UI Labels:** `TenantInvoicesModule.tsx` details subview contains no JSX elements to render payment dates.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Inspecting `src/app/(tabs)/dashboard.tsx` line 99 confirms `value: '$4,000'` is hardcoded.
- Inspecting lines 220–238 confirms neither item in `DRILLDOWN_DETAILS.revenue` contains a `date` property.
- Inspecting `src/components/wll/TenantInvoicesModule.tsx` lines 1050–1110 confirms only `dueDate` is rendered.

### 10. Recommended Correction
1. Replace static `HERO_METRICS.value` for `'rev'` with a dynamic selector: `paymentsStore.getPayments().filter(p => p.status === 'Completed' && isCurrentMonth(p.formattedDate)).reduce((sum, p) => sum + p.amount, 0)`.
2. Add `paymentDate`, `paymentMethod`, and `receiptNumber` fields to `TenantInvoice` in `invoicesStore.ts` and `CreatedInvoiceItem` in `pmStore.ts`.
3. Add a "Payment Details" card to `TenantInvoicesModule.tsx` rendering `selectedInvoice.paymentDate` and `selectedInvoice.receiptNumber`.

---

## Issue 2: Monthly Collection Shows $0

### 1. Client's Exact Observation
- Rent & Payments Dashboard shows Monthly Collection = $0.
- Outstanding Balance = $4,000.
- Another report shows $4,000 received in payments.

### 2. Current Application Behavior
- When navigating to `(tabs)/rent` (Rent & Payments screen), the top KPI card "MONTHLY COLLECTED" displays `$0`.
- The "OUTSTANDING BALANCE" card displays `$4,000` with "2 Overdue Bills".
- Meanwhile, the Main Dashboard shows $4,000 in Monthly Revenue, and `paymentsStore` contains multiple completed payments totaling over $8,500.

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/(tabs)/rent.tsx`:
  - Line 112: `const [paymentsList, setPaymentsList] = useState<RecordedPaymentItem[]>([]);`
  - Lines 736–742:
    ```typescript
    const collectedTodayTotal = paymentsList.reduce((sum, p) => sum + p.amount, 0);
    const monthlyCollectedTotal = paymentsList.reduce((sum, p) => sum + p.amount, 0);
    ```
  - Lines 743–747:
    ```typescript
    const unpaidInvoices = invoicesList.filter((i) => i.status !== 'Paid');
    const outstandingBalanceTotal = unpaidInvoices.reduce((sum, i) => sum + i.balanceAmount, 0);
    ```
  - Lines 1608–1620: Card JSX rendering `${monthlyCollectedTotal.toLocaleString()}`.

### 4. Relevant Function or Calculation
```typescript
// src/app/(tabs)/rent.tsx line 739
const monthlyCollectedTotal = paymentsList.reduce(
  (sum, p) => sum + p.amount,
  0
);
```
Since `paymentsList` is initialized to `[]` at line 112 and never populated on mount, `[].reduce(...)` returns `0`.

### 5. Actual Data Source
- `rent.tsx` maintains an un-hydrated local React state `paymentsList = []`.
- It completely ignores `pmStore.getPayments()`, `paymentsStore.getPayments()`, and `ledgerStore.getEntries()`.

### 6. Expected Result According to Verified Records
- `monthlyCollectedTotal` must read all completed payments for the current month from `paymentsStore` (or `pmStore`).
- Verified records show:
  - If reading `INITIAL_PAYMENTS` in `paymentsStore`: $1,500 + $1,000 + $4,250 + $1,800 = $8,550 completed payments.
  - If reading `INITIAL_LEDGER_ENTRIES` in `pmStore`: 1 payment of $2,000 for Divyansh Pal 2.
  - If reconciling against the 2 cleared dashboard receipts: $2,000 + $2,000 = $4,000.
- In all scenarios, Monthly Collection must reflect actual received payments rather than `$0`.

### 7. Root Cause
- **Un-hydrated Local State:** In `src/app/(tabs)/rent.tsx`, line 112 initializes `paymentsList` as `useState([])`. No `useEffect` or store subscriber hydrates `paymentsList` from `pmStore` or `paymentsStore`.
- **Zero Date/Status Filtering:** The calculation does not filter by status (`status === 'Completed'`) or transaction date (`currentMonth`), relying entirely on an unpopulated array.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Line 112 in `src/app/(tabs)/rent.tsx` directly declares:
  `const [paymentsList, setPaymentsList] = useState<RecordedPaymentItem[]>([]);`
- Searching for `setPaymentsList` reveals it is only called on manual user action (lines 542, 1994), never during initial render.
- At runtime on screen load, `paymentsList.length === 0`, causing `monthlyCollectedTotal === 0`.

### 10. Recommended Correction
1. Connect `rent.tsx` to `paymentsStore` or `pmStore` via a unified reactive hook (e.g., `usePayments()`).
2. Hydrate `paymentsList` from the store on mount.
3. Filter by current month and completed status:
   ```typescript
   const monthlyCollectedTotal = paymentsList
     .filter(p => p.status === 'Completed' && isCurrentMonth(p.date))
     .reduce((sum, p) => sum + p.amount, 0);
   ```

---

## Issue 3: Rent Ledger Running Balance Mismatch

### 1. Client's Exact Observation
- Dashboard Outstanding Balance = $4,000.
- Rent Ledger shows $6,000 running balance.
- $4,000 is outstanding from one property and $2,000 from another.
- Credit Payment shows $4,000 received in total ($2,000 from each property).

### 2. Current Application Behavior
- Main Dashboard displays `$4,000` Outstanding Balance.
- Rent Ledger displays a running balance of `$6,000` (or divergent figures depending on which ledger screen is viewed).
- In `src/app/(tabs)/rent.tsx` (Rent Ledger tab), rows are read from `pmStore.useRentLedger()`.
- In `src/app/rent-ledger.tsx` (accessed via `/rent-ledger`), rows are read from `src/data/ledgerStore.ts`.
- The two stores contain completely different properties, tenants, debits, and credits.

### 3. Relevant Component/File Paths and Line Numbers
- `src/store/pmStore.ts`:
  - Lines 200–265: `INITIAL_TENANTS` where Divyansh Pal 2 has `balanceDue: 5000.0`, Divyansh Pal has `balanceDue: 2000.0`, and John Doe has `balanceDue: 1000.0`.
  - Lines 318–332: `INITIAL_LEDGER_ENTRIES` contains 1 single row with `charge: 2000`, `payment: 2000`, `balance: 0`.
  - Lines 855–870: `recordPayment` adds a CREDIT ledger entry and sets `balance: tenantNewBalance` (which only queries pending invoices, not cumulative ledger arithmetic).
- `src/data/ledgerStore.ts`:
  - Lines 40–165: `INITIAL_LEDGER_ENTRIES` contains 7 entries for property `Stark 007` with `totalInvoiced: 8250`, `totalPaid: 6750`, `outstanding: 1500`.
- `src/app/(tabs)/rent.tsx`:
  - Line 124: `const [ledgerList] = useRentLedger();`

### 4. Relevant Function or Calculation & Financial Reconciliation

#### Ledger Financial Reconciliation Table

| Tenant Name | Property | Initial Debt (Debit) | Rent Charge (Debit) | Payments (Credit) | Correct Running Balance | Displayed in System | Discrepancy Note |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Divyansh Pal 2** | Property 1 | $5,000.00 | $2,000.00 | $2,000.00 | **$5,000.00** | $0.00 or $5,000.00 | Initial opening debt not reconciled with ledger row |
| **Divyansh Pal** | Property 1 | $2,000.00 | $0.00 | $0.00 | **$2,000.00** | $2,000.00 | Unpaid opening balance |
| **John Doe** | Property 1 | $1,000.00 | $0.00 | $0.00 | **$1,000.00** | $1,000.00 | Unpaid invoice INV-0002 |
| **Total Portfolio** | Property 1 | **$8,000.00** | **$2,000.00** | **$2,000.00** | **$8,000.00** | **$4,000 / $6,000** | **$2,000 to $4,000 Mismatch** |

### 5. Actual Data Source
- Invoices in `rent.tsx` derive from `pmStore` (`invoices` array).
- Ledger entries in `rent.tsx` derive from `pmStore` (`ledgerEntries` array).
- Standalone `/rent-ledger` route derives from `ledgerStore.ts` (`Stark 007` dataset).

### 6. Expected Result According to Verified Records
- Every invoice must post a DEBIT entry to the ledger.
- Every payment received must post a CREDIT entry to the ledger and reduce the tenant's running balance by the exact credit amount.
- The portfolio Outstanding Balance on Dashboard ($4,000) must exactly equal:
  $$\sum \text{Ledger Debits} - \sum \text{Ledger Credits} = \text{Current Outstanding Balance}$$
- Both properties must have matching debit, credit, and running balance entries.

### 7. Root Cause
1. **Store Dualism:** The application maintains two conflicting ledger stores (`pmStore.ts` and `ledgerStore.ts`) that hold different tenant datasets and different property names.
2. **Conflated Entry Types:** In `pmStore.ts`, the initial ledger row conflates a $2,000 debit and $2,000 credit on the same line rather than recording distinct audit events.
3. **Non-Cumulative Running Balance:** Running balance in `pmStore.ts` line 865 is assigned from `getTenantPendingBalance` instead of calculating cumulative $\sum \text{Debits} - \sum \text{Credits}$.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Comparing `src/store/pmStore.ts` (lines 318–332) with `src/data/ledgerStore.ts` (lines 40–165) demonstrates two completely different ledger datasets.
- In `pmStore.ts`, line 865: `balance: tenantNewBalance` overrides ledger running balance with an invoice balance lookup.

### 10. Recommended Correction
1. Consolidate all ledger read/write operations into a single authoritative ledger engine.
2. Implement strict double-entry arithmetic: each transaction must either be a pure DEBIT (+), pure CREDIT (-), with `runningBalance = previousBalance + debit - credit`.
3. Synchronize `outstandingBalanceTotal` on the Dashboard directly with the net sum of active ledger balances.

---

# PART 2 — MAINTENANCE DATA AND DASHBOARD RECONCILIATION

## Issue 4: Maintenance Dashboard Inflated Numbers

### 1. Client's Exact Observation
Maintenance Dashboard displays:
- Total Maintenance Cost: $94,880 (or $94,080)
- Open Requests: 1,508
- Completed Work Orders This Month: 168

Actual records displayed:
- Only 4 service requests.
- Only 3 completed work orders.
- Actual completed work order costs: $0, $180, and $190 ($370 total).
- 3 violations listed ($500 fine each -> $1,500 total).

### 2. Current Application Behavior
- When navigating to `/maintenance`, the 4 primary KPI cards at the top of the "Dashboard" tab display:
  - Card 1: `OPEN REQUESTS` = `1,508` (with badge `134 Emergency`)
  - Card 2: `WORK ORDERS IN PROGRESS` = `168`
  - Card 3: `COMPLETED THIS MONTH` = `168` (with badge `Avg completion: 3.2 days`)
  - Card 4: `TOTAL MAINTENANCE COST` = `$94,080`
- Directly below these cards, the actual lists display:
  - Exactly 4 Service Tickets (#1, #2, #3, #4)
  - Exactly 3 Work Orders (#WO-1001, #WO-1002, #WO-1003)
  - Exactly 3 DOB Code Violations

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/maintenance.tsx`:
  - Lines 114–171: `INITIAL_SERVICE_TICKETS` (4 records).
  - Lines 173–217: `INITIAL_WORK_ORDERS` (3 records).
  - Lines 219–250: `INITIAL_VIOLATIONS` (3 records).
  - Lines 676–708: Hardcoded JSX KPI cards.

### 4. Relevant Function or Calculation & Discrepancy Breakdown

#### Maintenance KPI Discrepancy Breakdown Table

| KPI Metric Name | Hardcoded Value Displayed | Verified Records in State | Actual Computed Value | Exact Inflation Discrepancy |
| :--- | :---: | :--- | :---: | :---: |
| **Open Requests** | **1,508** | Tickets: #1 (Pending), #2 (Pending), #3 (Dispatched), #4 (Completed) | **3 Open** (2 Pending + 1 Dispatched) | **+1,505 false requests** |
| **Emergency Requests** | **134** | Only Ticket #1 has priority `'Emergency'` | **1 Emergency** | **+133 false emergency** |
| **Work Orders in Progress** | **168** | WO-1001 (Pending), WO-1002 (In Progress), WO-1003 (Completed) | **1 In Progress** | **+167 false work orders** |
| **Completed Work Orders** | **168** | Only WO-1003 has status `'Completed'` | **1 Completed** | **+167 false completions** |
| **Total Maintenance Cost** | **$94,080.00** | Completed WO-1003 ($195) + In-Progress WO-1002 ($180) | **$195.00** (or $375.00 total) | **+$93,705.00 inflated** |
| **Code Violation Fines** | N/A (separate) | 3 violations @ $500 each | **$1,500.00** | Not included in $94,080 |

### 5. Actual Data Source
- `tickets` state (initialized with `INITIAL_SERVICE_TICKETS`, lines 114–171).
- `workOrders` state (initialized with `INITIAL_WORK_ORDERS`, lines 173–217).
- `violations` state (initialized with `INITIAL_VIOLATIONS`, lines 219–250).
- The KPI cards **DO NOT USE** these state variables; they display static strings.

### 6. Expected Result According to Verified Records
- `OPEN REQUESTS`: Must evaluate to `tickets.filter(t => t.status !== 'Completed').length` $\rightarrow$ **3**.
- `WORK ORDERS IN PROGRESS`: Must evaluate to `workOrders.filter(w => w.status === 'In Progress').length` $\rightarrow$ **1**.
- `COMPLETED THIS MONTH`: Must evaluate to `workOrders.filter(w => w.status === 'Completed').length` $\rightarrow$ **1**.
- `TOTAL MAINTENANCE COST`: Must evaluate to $\sum \text{actualCost}$ of completed work orders $\rightarrow$ **$195.00** (or **$375.00** if including in-progress actual expenditures).
- Violation fines ($1,500) must remain distinct from work order labor and materials expenses.

### 7. Root Cause
- **Hardcoded Presentation Markup:** Lines 676–708 of `src/app/maintenance.tsx` render static dummy numbers (`1,508`, `168`, `168`, `$94,080`) that were copied from an enterprise design mockup and never wired to dynamic state aggregations.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Inspecting `src/app/maintenance.tsx`:
  - Line 679: `<Text style={[s.metricCardValue, { color: '#1765F5' }]}>1,508</Text>`
  - Line 689: `<Text style={[s.metricCardValue, { color: '#D97706' }]}>168</Text>`
  - Line 696: `<Text style={[s.metricCardValue, { color: '#059669' }]}>168</Text>`
  - Line 703: `<Text style={[s.metricCardValue, { color: '#DC2626' }]}>$94,080</Text>`
- None of these elements reference `tickets`, `workOrders`, or `violations`.

### 10. Recommended Correction
Wire all 4 cards to dynamic state reducers:
```typescript
const openRequestsCount = tickets.filter(t => t.status !== 'Completed').length;
const emergencyCount = tickets.filter(t => t.priority === 'Emergency' && t.status !== 'Completed').length;
const inProgressWoCount = workOrders.filter(w => w.status === 'In Progress').length;
const completedThisMonthCount = workOrders.filter(w => w.status === 'Completed').length;
const totalCost = workOrders
  .filter(w => w.status === 'Completed')
  .reduce((sum, w) => sum + (w.actualCost || 0), 0);
```

---

# PART 3 — MAIN DASHBOARD AND PROPERTY COUNT

## Issue 5: Property Count Mismatch

### 1. Client's Exact Observation
- Main Dashboard shows Total Properties = 1.
- Properties section displays 4 properties.

### 2. Current Application Behavior
- Main Dashboard (`/(tabs)/dashboard`) displays `TOTAL PROPERTIES: 1`.
- Properties screen (`/(tabs)/properties`) displays 4 properties (or multiple properties when edited/added).
- The dashboard count does not reflect the number of property cards displayed in the Properties screen.

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/(tabs)/dashboard.tsx`:
  - Lines 111–120:
    ```typescript
    {
      id: 'props',
      label: 'TOTAL PROPERTIES',
      value: '1',
      badge: 'Active Portfolio',
      badgeColor: '#3B82F6',
      icon: 'business-outline',
      iconColor: '#3B82F6',
      drilldownKey: 'properties',
    },
    ```
- `src/app/(tabs)/properties.tsx`:
  - Line 117: `const [propertiesList] = useProperties();`
  - Lines 568–575: Filtering `propertiesList`.
- `src/store/pmStore.ts`:
  - Lines 156–172: `INITIAL_PROPERTIES` contains 1 property (`Property 1`).
- `src/data/mockData.ts`:
  - Lines 374–550: `PROPERTIES_DATA` contains 4 properties (`prop-1` Northern Blvd, `prop-2` Harbor View, `prop-3` Queens Blvd, `prop-4` Sanford Ave).

### 4. Relevant Function or Calculation
In `src/app/(tabs)/dashboard.tsx`, there is no function or calculation. The dashboard renders `HERO_METRICS[2].value`, which is statically defined as `'1'`.

### 5. Actual Data Source
- Dashboard: Hardcoded static object in `HERO_METRICS`.
- Properties Screen: `useProperties()` from `pmStore` (`src/store/pmStore.ts`).
- Mock dataset: `PROPERTIES_DATA` in `src/data/mockData.ts` (4 properties).

### 6. Expected Result According to Verified Records
- Main Dashboard must dynamically display:
  $$\text{Total Properties} = \text{pmStore.getProperties().filter(p => p.status === 'Active').length}$$
- When 4 active properties exist in the portfolio, the Dashboard KPI must show `4`.

### 7. Root Cause
- **Static Hardcoding on Dashboard:** Main Dashboard does not subscribe to `pmStore.useProperties()`. It displays a fixed string `'1'` while the user created or duplicated records in `propertiesList`, resulting in 4 properties visible in the Properties tab.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Inspecting `src/app/(tabs)/dashboard.tsx` line 114 proves `value: '1'` is hardcoded.
- Searching for `useProperties` in `dashboard.tsx` returns zero occurrences.

### 10. Recommended Correction
1. Import `useProperties` in `src/app/(tabs)/dashboard.tsx`.
2. Compute `const [propertiesList] = useProperties(); const activePropsCount = propertiesList.filter(p => p.status === 'Active').length;`.
3. Dynamically inject `value: String(activePropsCount)` into the `TOTAL PROPERTIES` KPI card.

---

# PART 4 — PROPERTY AND UNIT CRUD

## Issue 6: Edit Property Creates a Duplicate

### 1. Client's Exact Observation
When editing an existing property and changing only its name, the application creates a new property instead of updating the existing record.

### 2. Current Application Behavior
- User taps "Edit" on an existing property card (e.g., "Property 1").
- The property form opens with pre-populated values.
- User modifies the property name (e.g., to "Property 1 Renamed") and taps "Create Property" / "Save Draft".
- Instead of updating "Property 1", the application inserts a new property record.
- Both "Property 1" AND "Property 1 Renamed" now exist simultaneously in the list.

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/(tabs)/properties.tsx`:
  - Lines 1642–1652: "Edit" button `onPress` handler.
  - Lines 454–505: `handleCreateProperty` save handler.

### 4. Relevant Function & Record ID Flow Audit

#### The Edit Button Handler (lines 1642–1652):
```typescript
<TouchableOpacity
  style={styles.modernBtnSmall}
  onPress={() => {
    setFormPropertyName(p.name);
    setFormPropertyType(p.type);
    setFormStreetAddress(p.address);
    setShowAddPropertyForm(true);
  }}
>
```
**Defect:** `p.id` is completely discarded. No state such as `editingPropertyId` is set.

#### The Save Handler (lines 454–475):
```typescript
const handleCreateProperty = (asDraft: boolean) => {
  const name = formPropertyName.trim() || 'Oakridge Heights';
  const cityState = [
    formStreetAddress.trim(),
    formCity.trim(),
    formState.trim(),
  ].filter(Boolean).join(', ');

  const newRecord: PropertyRecord = {
    id: `prop-${Date.now()}`, // ALWAYS GENERATES A NEW ID
    name,
    type: formPropertyType,
    owner: formOwner === 'Select Owner...' ? 'Owner' : formOwner,
    address: cityState || '124 Oakridge Blvd, Austin, TX',
    nycBin: formNycBin.trim() || 'N/A',
    units: parseInt(formTotalUnits, 10) || 1,
    occupancy: 100,
    revenue: '$4,000',
    status: asDraft ? 'Draft' : formStatus,
    createdDate: '2026-10-28',
  };

  // ALWAYS PREPENDS AS A NEW RECORD
  if (asDraft || formStatus === 'Draft') {
    setDraftsList((prev) => [newRecord, ...prev]);
  } else {
    setPropertiesList((prev) => [newRecord, ...prev]);
  }
```

### 5. Actual Data Source
- In-memory component state `propertiesList` in `src/app/(tabs)/properties.tsx`.

### 6. Expected Result According to Verified Records
- When tapping "Edit", the target property ID must be preserved in state (`editingPropertyId = p.id`).
- On submit, if `editingPropertyId` exists, `handleCreateProperty` must update the existing record:
  ```typescript
  pmStore.updateProperty(editingPropertyId, updatedFields);
  ```
- The original record's ID must be retained, and no duplicate record should be created.

### 7. Root Cause
1. **Missing Tracking State:** `properties.tsx` lacks an `editingPropertyId` state variable.
2. **Missing Update Branch:** `handleCreateProperty` contains no conditional branch for updating an existing record; it unconditionally instantiates `id: prop-${Date.now()}` and prepends it to the list.
3. **Missing Store Method Call:** It never dispatches an update to `pmStore`.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Line 465 in `src/app/(tabs)/properties.tsx` unconditionally generates `id: prop-${Date.now()}`.
- Lines 1642–1652 show the Edit button only populates 3 text inputs without setting any identifier.

### 10. Recommended Correction
1. Add `const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);`.
2. In the Edit button handler: `setEditingPropertyId(p.id);`.
3. In `handleCreateProperty`:
   ```typescript
   if (editingPropertyId) {
     pmStore.updateProperty(editingPropertyId, { name, type: formPropertyType, address: cityState, ... });
     setEditingPropertyId(null);
   } else {
     pmStore.addProperty(newRecord);
   }
   ```
4. Reset `editingPropertyId` on cancel or modal close.

---

## Issue 7: Property and Unit Deletion Not Working

### 1. Client's Exact Observation
- Property deletion does not work.
- Unit deletion does not work.

### 2. Current Application Behavior
- User taps "Delete" on a Property card or Unit card.
- An alert modal appears: `Delete "[Name]"` with "Cancel" and "Delete" buttons.
- User taps "Delete".
- The item appears to momentarily flash or remains on screen.
- Upon any re-render, tab change, or refresh, the deleted property or unit is still fully present.

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/(tabs)/properties.tsx`:
  - Lines 117–125: Erroneous `setPropertiesList` wrapper function.
  - Lines 126–134: Erroneous `setUnitsList` wrapper function.
  - Lines 1660–1674: Property Delete button `onPress`.
  - Lines 1762–1776: Unit Delete button `onPress`.
- `src/store/pmStore.ts`:
  - Line 462: `deleteProperty(propId: string)` (defined in store, but never called).
  - Line 467: `deleteUnit(unitId: string)` (defined in store, but never called).

### 4. Relevant Function & Record Flow Audit

#### The Erroneous Setters in `properties.tsx` (lines 117–134):
```typescript
const [propertiesList] = useProperties();
const setPropertiesList = (updater: PropertyRecord[] | ((prev: PropertyRecord[]) => PropertyRecord[])) => {
  if (typeof updater === 'function') {
    const updated = updater(pmStore.getProperties());
    if (Array.isArray(updated) && updated[0]) {
      pmStore.addProperty(updated[0]); // CRITICAL BUG: ADDS A PROPERTY INSTEAD OF DELETING!
    }
  }
};

const [unitsList] = useUnits();
const setUnitsList = (updater: UnitRecord[] | ((prev: UnitRecord[]) => UnitRecord[])) => {
  if (typeof updater === 'function') {
    const updated = updater(pmStore.getUnits());
    if (Array.isArray(updated) && updated[0]) {
      pmStore.addUnit(updated[0]); // CRITICAL BUG: ADDS A UNIT INSTEAD OF DELETING!
    }
  }
};
```

#### What Happens When User Clicks Delete:
1. User confirms deletion of `p.id`.
2. Delete handler calls `setPropertiesList((prev) => prev.filter((item) => item.id !== p.id))`.
3. `updater` runs and filters out `p.id`. The result `updated` contains all remaining properties.
4. `setPropertiesList` takes `updated[0]` (the first remaining property) and executes:
   `pmStore.addProperty(updated[0])`!
5. `pmStore.deleteProperty(p.id)` is **NEVER CALLED**.
6. The target property `p.id` was never removed from `pmStore.properties`.
7. `pmStore` notifies listeners, causing `useProperties()` to re-fetch the original list from `pmStore`.
8. The property is still present in the list!

### 5. Actual Data Source
- `pmStore` (`src/store/pmStore.ts`) in-memory and AsyncStorage repository.

### 6. Expected Result According to Verified Records
- When user confirms deletion of property `p.id`:
  - `pmStore.deleteProperty(p.id)` must be called.
  - Any units belonging to `p.name` should be handled according to cascade rules.
  - `pmStore` must remove `p.id` from `properties` and persist to storage.
- When user confirms deletion of unit `u.id`:
  - `pmStore.deleteUnit(u.id)` must be called.
  - `pmStore` must remove `u.id` from `units` and persist to storage.

### 7. Root Cause
- **Flawed Synthetic Setters:** The local wrappers `setPropertiesList` and `setUnitsList` in `src/app/(tabs)/properties.tsx` were incorrectly coded to call `pmStore.addProperty(...)` and `pmStore.addUnit(...)` whenever a functional update was passed, completely omitting calls to `deleteProperty` and `deleteUnit`.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Inspecting lines 118–133 of `src/app/(tabs)/properties.tsx` reveals:
  - Line 122: `pmStore.addProperty(updated[0]);`
  - Line 130: `pmStore.addUnit(updated[0]);`
- Neither function contains a call to `pmStore.deleteProperty` or `pmStore.deleteUnit`.

### 10. Recommended Correction
1. In `src/app/(tabs)/properties.tsx`, replace the delete handlers with direct store invocations:
   ```typescript
   // For Properties:
   onPress: () => {
     pmStore.deleteProperty(p.id);
   }

   // For Units:
   onPress: () => {
     pmStore.deleteUnit(u.id);
   }
   ```
2. Remove the defective `setPropertiesList` and `setUnitsList` wrappers.

---

# PART 5 — RENT & PAYMENTS KPI CLICK-THROUGH

## Issue 8: Outstanding Balance and Monthly Collection Cards

### 1. Client's Exact Observation
- Outstanding Balance displays $4,000 with 2 Overdue Bills.
- Clicking the Outstanding Balance card does not open details.
- Clicking Monthly Collection also does not open its details.

### 2. Current Application Behavior
- When viewing the Rent & Payments screen (`/(tabs)/rent`), tapping on "MONTHLY COLLECTED" produces no visual feedback, no navigation, and opens no modal or detail list.
- Tapping on "OUTSTANDING BALANCE" produces no visual feedback, no navigation, and opens no modal or detail list.

### 3. Relevant Component/File Paths and Line Numbers
- `src/app/(tabs)/rent.tsx`:
  - Lines 1608–1620: "MONTHLY COLLECTED" rendered as `<View style={styles.kpiCard}>`.
  - Lines 1621–1638: "OUTSTANDING BALANCE" rendered as `<View style={styles.kpiCard}>`.
  - Lines 1600–1606: Horizontal sub-menu tabs (`'Dashboard'`, `'Rent Rolls'`, `'Payments'`, `'Invoices'`, `'Rent Ledger'`).

### 4. Relevant Function & Component Hierarchy Audit
```tsx
// src/app/(tabs)/rent.tsx lines 1608-1638
{/* 2. MONTHLY COLLECTED */}
<View style={styles.kpiCard}>
  <Text style={styles.kpiLabel}>MONTHLY COLLECTED</Text>
  <Text style={[styles.kpiValue, { color: '#10B981' }]}>
    ${monthlyCollectedTotal.toLocaleString()}
  </Text>
  <Text style={styles.kpiSubGreen}>
    ↗ 92% Collection Rate
  </Text>
</View>

{/* 3. OUTSTANDING BALANCE */}
<View style={styles.kpiCard}>
  <Text style={styles.kpiLabel}>OUTSTANDING BALANCE</Text>
  <Text style={[styles.kpiValue, { color: '#EF4444' }]}>
    ${outstandingBalanceTotal.toLocaleString()}
  </Text>
  <View style={styles.overdueRowInline}>
    <Ionicons name="alert-circle-outline" size={12} color="#EF4444" />
    <Text style={styles.kpiSubRed}>
      {unpaidInvoices.length} Overdue Bills
    </Text>
  </View>
</View>
```
**Defect:** Both components are plain React Native `<View>` containers. They do not implement `TouchableOpacity`, `Pressable`, or an `onPress` prop.

### 5. Actual Data Source
- In-memory variables `monthlyCollectedTotal`, `outstandingBalanceTotal`, and `unpaidInvoices` inside `src/app/(tabs)/rent.tsx`.

### 6. Expected Result According to Verified Records
- **Tapping "MONTHLY COLLECTED":**
  - Must switch the active tab to `'Payments'` (`setActiveSubMenu('Payments')`) or open a Payments Detail Modal listing all received payment receipts.
- **Tapping "OUTSTANDING BALANCE":**
  - Must switch the active tab to `'Invoices'` (`setActiveSubMenu('Invoices')`) and set filter `invoiceStatusFilter = 'Overdue'` so the user immediately inspects the 2 overdue invoices contributing to the $4,000 balance.

### 7. Root Cause
- **Non-Interactive UI Containers:** The KPI cards were implemented as static `<View>` elements without touch event listeners or navigation callbacks.

### 8. Status
**NOT FIXED**

### 9. Evidence Supporting the Status
- Lines 1608 and 1621 in `src/app/(tabs)/rent.tsx` use bare `<View style={styles.kpiCard}>`.
- Neither card possesses an `onPress`, `onTouchEnd`, or `accessibilityRole="button"` prop.

### 10. Recommended Correction
1. Change `<View style={styles.kpiCard}>` to `<TouchableOpacity style={styles.kpiCard} activeOpacity={0.8} onPress={...}>`.
2. Connect "MONTHLY COLLECTED" click:
   ```typescript
   onPress={() => setActiveSubMenu('Payments')}
   ```
3. Connect "OUTSTANDING BALANCE" click:
   ```typescript
   onPress={() => {
     setInvoiceStatusFilter('Overdue');
     setActiveSubMenu('Invoices');
   }}
   ```

---

# CONCISE SUMMARY OF ALL 8 ISSUES

| Issue | Title | Verified Root Cause | Current Status |
| :---: | :--- | :--- | :---: |
| **1** | Monthly Revenue & Payment Dates | Hardcoded `$4,000` in `dashboard.tsx`; Drilldown and Invoice Details lack payment date & transaction reference fields | ❌ **NOT FIXED** |
| **2** | Monthly Collection Shows $0 | `rent.tsx` initializes `paymentsList` as local empty array `[]` without hydrating from `paymentsStore` or `pmStore` | ❌ **NOT FIXED** |
| **3** | Rent Ledger Balance Mismatch | Disconnected dual ledger stores (`pmStore` vs `ledgerStore`); conflation of invoice balances with running balances | ❌ **NOT FIXED** |
| **4** | Maintenance Inflated Numbers | `maintenance.tsx` renders static dummy numbers (`1,508`, `168`, `$94,080`) instead of reducing `tickets` and `workOrders` | ❌ **NOT FIXED** |
| **5** | Property Count Mismatch (1 vs 4) | Main Dashboard KPI hardcoded as `'1'`; Properties screen lists 4 properties | ❌ **NOT FIXED** |
| **6** | Edit Property Creates Duplicate | Edit button sets no property ID; save handler always generates a new timestamp ID and prepends to the list | ❌ **NOT FIXED** |
| **7** | Property/Unit Deletion Not Working | Erroneous setters in `properties.tsx` call `addProperty` / `addUnit` instead of `pmStore.deleteProperty(id)` | ❌ **NOT FIXED** |
| **8** | KPI Cards Not Clickable | `rent.tsx` renders "Monthly Collected" and "Outstanding Balance" cards as non-interactive `<View>` elements | ❌ **NOT FIXED** |

---

> [!IMPORTANT]
> **ALL 8 CLIENT REPORTED ISSUES ARE CURRENTLY UNRESOLVED (NOT FIXED) IN THE CODEBASE.**
> In strict accordance with your instructions, zero source code modifications have been made.
> Awaiting your explicit approval to proceed with implementing the exact corrections documented above.

# Admin Panel Updates

## Product Management Section Updates

### Add New Fields

* **Product Image**

  * Add image upload field for product images.
  * Support preview before saving.

* **Quantity**

  * Add quantity input field.
  * Add unit selection dropdown:

    * Gram (g)
    * Kilogram (kg)

  **Example:**

  * 500 g
  * 1 kg
  * 2 kg

* **Stock Status**

  * Replace stock input field with dropdown.

  **Options:**

  * Available
  * Not Available

---

## Dashboard Updates

### Add New Dashboard Card

Create a new statistics card:

* Delivered Orders Count

### Dashboard Cards

1. Total Orders
2. Total Products
3. Total Users
4. Delivered Orders

---

## Order Count Logic Update

### Total Orders Card

The Total Orders count should display only active/pending orders.

Exclude orders with the following statuses:

* Delivered
* Cancelled

### Delivered Orders Card

Display the total number of orders with status:

* Delivered

### Example

| Order Status | Counted In       |
| ------------ | ---------------- |
| Pending      | Total Orders     |
| Processing   | Total Orders     |
| Shipped      | Total Orders     |
| Delivered    | Delivered Orders |
| Cancelled    | Not Counted      |

### Calculation

**Total Orders**

```text
Pending + Processing + Shipped
```

**Delivered Orders**

```text
Delivered
```

**Cancelled Orders**

```text
Excluded from both cards
```

---

## Expected Result

* Product form includes Image, Quantity, Unit Selection, and Stock Status fields.
* Stock status uses a dropdown instead of a text input.
* Dashboard includes a new Delivered Orders card.
* Delivered and Cancelled orders are removed from the Total Orders count.
* Delivered orders are displayed separately in the Delivered Orders card.

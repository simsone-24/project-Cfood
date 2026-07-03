# Dashboard UI Update

## Task 1: Responsive Categories Section

### Requirement

The Categories section should dynamically adjust its grid layout based on the number of categories available.

### Expected Behavior

| Categories Count | Column Width |
| ---------------- | ------------ |
| 1 Category       | col-12       |
| 2 Categories     | col-6        |
| 3 Categories     | col-4        |
| 4 Categories     | col-3        |

### Notes

* Categories should always utilize the full row width.
* Column sizes must be calculated dynamically.
* No empty spaces should be visible in the row.
* Cards should automatically stretch to fill the available space.
* Maintain consistent spacing and alignment across all screen sizes.

---

## Task 2: Responsive Recently Viewed Section

### Requirement

The Recently Viewed section should follow the same responsive behavior as the Categories section.

### Expected Behavior

| Items Count | Column Width |
| ----------- | ------------ |
| 1 Item      | col-12       |
| 2 Items     | col-6        |
| 3 Items     | col-4        |
| 4 Items     | col-3        |

### Notes

* Recently Viewed items should always occupy the full row width.
* The layout must automatically adjust based on the number of items.
* No empty gaps or unused spaces should appear in the row.
* Cards should expand evenly to utilize available space.
* Ensure a clean, balanced, and responsive layout on desktop, tablet, and mobile devices.

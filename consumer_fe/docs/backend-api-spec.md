# Engage 360 — Backend API specification

All money is in Ghana Cedis, written like `"99.00"`. Do not use any other currency. If someone sends a currency and it is not Ghana Cedis, reject the request.

**Base URL:** `{API_BASE_URL}`

Every request needs a logged-in user, except the public lead form and the public event registration, which are marked later.

When a request works, reply with a success flag, a short message, and the details shown in the examples. A list also says which page this is, how many items are on a page, how many items there are in total, and how many pages there are.

When a request fails, reply with a failure flag, a short message, and which details were wrong. If the person is not logged in, say the session has expired. If the details are not valid, reject the request. If they are trying too often, tell them how long to wait.

Dates and times in replies use universal time. A date someone picks looks like `2026-12-20`. A time looks like `09:00`.

Each example is labeled **Payload (JSON)**, **Payload (form data)**, or **Response sample**. JSON is a normal request body. Form data is used only when a file is uploaded. A response sample is what you get back. The examples show only those details, not the wrapper around a successful reply.

Pictures and GIFs can be up to 8 MB. Videos can be up to 20 MB. Only pictures, GIFs, and videos are allowed for those uploads. A customer list is a spreadsheet and is also sent as form data.

---

# Customer management

Customer management is where the business looks after the customers it already has. This document covers two features inside it: automations, then reports. Campaigns are a separate part of the app and come later.

## Customer management — Automations

Automations are a feature of customer management. These are messages that go out on their own when a customer’s date comes up. The business writes the message once. It can send by itself, or wait until someone at the business approves it.

| Field | Allowed |
|---|---|
| `kind` | `birthday`, `welcome`, `anniversary`, `holidays` |
| `channel` | `sms`, `email`, `whatsapp` |
| `approval_option` | `auto`, `business` |
| `alert_days` | `1`, `2`, `3`, `5`, `7` |
| `sending_time` | `08:00`, `09:00`, `10:00`, `12:00`, `15:00`, `18:00` |
| `call_to_action` | `shop-now`, `claim-offer`, `learn-more`, `contact-us`, `other` |
| `offer_setup` | `offer-setup`, `attachment-only`, `message-only` |
| `offer_visual` | `image`, `video`, `gif` |
| `anniversary_years` | `1`, `2`, `3`, `5`, `10`, `15`, `20`, `25`, `every`. Only for anniversary messages. Otherwise leave it empty. `every` means every year. |

- **Birthday.** A greeting or offer on the customer’s birthday.
- **Welcome.** The first message after someone signs up. The business chooses how many days to wait.
- **Anniversary.** A message when a customer has been with the business for a chosen number of years, or every year.
- **Holidays.** A message on a holiday or festive date the business has added.

Each business has one setup for birthday, one for welcome, one for anniversary, and one for holidays. Prices are in Ghana Cedis. The discounted price cannot be higher than the original price.

### 1. Get automation settings

`GET /api/automations/birthday/settings`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |

**Response sample**

```json
{
  "kind": "birthday",
  "enabled": true,
  "approval_option": "auto",
  "alert_days": "3",
  "sending_time": "09:00",
  "anniversary_years": null,
  "channel": "sms",
  "title": "Happy Birthday!",
  "call_to_action": "claim-offer",
  "custom_cta_label": "",
  "cta_link": "https://example.com/birthday-offer",
  "message": "Happy Birthday! Enjoy your offer today. Reply STOP to opt out.",
  "offer_setup": "offer-setup",
  "description": "A limited birthday discount.",
  "offer_visual": "image",
  "voucher_code": "BDAY20",
  "offer_expiry_date": "2026-07-12",
  "price": "100.00",
  "discounted_price": "80.00",
  "banner": null,
  "attachment": null,
  "updated_at": "2026-06-12T09:00:00Z"
}
```

A banner or an attached file is either empty, or a file with its name, link, type, and size.

### 2. Save automation settings

`PUT /api/automations/birthday/settings`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |

**Payload (JSON)**

```json
{
  "enabled": true,
  "approval_option": "auto",
  "alert_days": "3",
  "sending_time": "09:00",
  "anniversary_years": null,
  "channel": "sms",
  "title": "Happy Birthday!",
  "call_to_action": "claim-offer",
  "custom_cta_label": "",
  "cta_link": "https://example.com/birthday-offer",
  "message": "Happy Birthday! Enjoy your offer today. Reply STOP to opt out.",
  "offer_setup": "offer-setup",
  "description": "A limited birthday discount.",
  "offer_visual": "image",
  "voucher_code": "BDAY20",
  "offer_expiry_date": "2026-07-12",
  "price": "100.00",
  "discounted_price": "80.00"
}
```

For an anniversary, say how many years, for example `"5"`. When the automation is turned on, the business must choose who approves it, how many days notice to give, what time to send, which channel, and the message. If the button says "other", they must type their own label, for example "Redeem gift". A link must start with http or https. If they are setting up an offer, they must give it a title.

The reply is the saved setup, in the same shape as reading it.

### 3. Upload automation media

`POST /api/automations/birthday/media`

**Payload (form data)**

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |
| `slot` | form data | `banner` | `banner`, `attachment` |
| `file` | form data | `banner.jpg` | image, GIF, or video |

The reply is the saved file: its name, a link, the file type, and the size in bytes.

### 4. Remove automation media

`DELETE /api/automations/birthday/media?slot=banner`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |
| `slot` | query | `banner` | `banner`, `attachment` |

The reply is the setup, with that picture or file removed.

### 5. List holidays

`GET /api/automations/holidays?year=2026`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `year` | query | `2026` | a four-digit year. Leave it out to use this year. |

When a business is set up, add Ghana's public holidays for them, so holiday messages already have dates.

**Response sample**

```json
[
  { "id": "h1", "name": "Christmas Day", "date": "2026-12-25", "recurring": true }
]
```

### 6. Create a holiday

`POST /api/automations/holidays`

**Payload (JSON)**

```json
{ "name": "Brand Day", "date": "2026-08-01", "recurring": true }
```

The reply is the holiday just created, including its id.

### 7. Update a holiday

`PATCH /api/automations/holidays/h1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `h1` |

**Payload (JSON)**

```json
{ "name": "Christmas Day", "date": "2026-12-25", "recurring": true }
```

The reply is the holiday after the change.

### 8. Delete a holiday

`DELETE /api/automations/holidays/h1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `h1` |

The reply confirms which holiday was removed.

### 9. List automation runs

`GET /api/automations/birthday/runs?view=upcoming&channel=sms&approval=auto&status=pending_review&within_days=7&search=sms&page=1&per_page=10`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |
| `view` | query | `upcoming` | `upcoming`, `history`. Required. |
| `channel` | query | `sms` | `sms`, `email`, `whatsapp`. More than one can be chosen. |
| `approval` | query | `auto` | `auto`, `business`. More than one can be chosen. |
| `status` | query | `pending_review` | `pending`, `pending_review`, `sent`, `failed`, `cancelled`. More than one can be chosen. |
| `within_days` | query | `7` | `7`, `14`, or `30`. Only when looking at messages that have not been sent yet. |
| `search` | query | `sms` | looks through the channel, whether it is waiting or sent, and who approves it |
| `page` | query | `1` | |
| `per_page` | query | `10` | up to 100 |

A message that will send on its own is waiting (`pending`). A message that still needs someone at the business to approve it is waiting for review (`pending_review`). The history list only includes messages that were sent or that failed.

**Response sample**

```json
[
  {
    "id": "run_88",
    "kind": "birthday",
    "view": "upcoming",
    "channel": "sms",
    "approval_option": "auto",
    "status": "pending_review",
    "scheduled_for": "2026-12-14T09:00:00Z",
    "days_until": 7,
    "sent_at": null,
    "audience_count": 42,
    "contact_preview_name": "Ama Mensah"
  }
]
```

`meta` for this sample: page 1 of 2, 10 per page, 14 messages in total.

### 10. Approve an automation run

`POST /api/automations/runs/run_88/approve`

| Param | In | Sample |
|---|---|---|
| `id` | path | `run_88` |

Nothing else needs to be sent. Approving means the message can go out at the time already chosen. This only works while it is still waiting for review. If it is not, refuse the request. The reply is that message.

### 11. Reject an automation run

`POST /api/automations/runs/run_88/reject`

| Param | In | Sample |
|---|---|---|
| `id` | path | `run_88` |

Nothing else needs to be sent. Rejecting means the message will not be sent. This only works while it is still waiting for review. If it is not, refuse the request. The reply is that message.

### 12. Get automation analytics

`GET /api/automations/birthday/analytics?range=30d`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |
| `range` | query | `30d` | `7d`, `30d`, `90d`, `ytd`. If left out, use the last 30 days. |

Rates such as open rate are percentages with one decimal place. Counts are whole numbers.

The three headline numbers depend on the kind of message. Birthday and anniversary show how many are coming up, how many fall today, and how many have already been celebrated. Welcome shows how many are waiting, how many were sent today, and how many were delivered. Holidays show how many are coming up, how many are sending today, and how many have been sent.

The overview charts are what is coming up (for welcome, what is waiting), recent activity, and how the volume grows. Engagement charts are clicks, engagement, conversions, click-through rate, and open rate. For the last 7 or 30 days, each point on a chart is a day. For 90 days or the year so far, each point is a week or a month. Volume growth is always shown by month.

**Response sample**

```json
{
  "kind": "birthday",
  "range": "30d",
  "summary": {
    "upcoming": { "count": 52000, "change_percent": 0.5, "change_label": "yesterday" },
    "today": { "count": 1400, "change_percent": 0.5, "change_label": "yesterday" },
    "celebrated": { "count": 980, "change_percent": 0.5, "change_label": "last_30_days" }
  },
  "delivery": {
    "launched": 1500,
    "pending": 120,
    "delivered": 1300,
    "failed": 80,
    "audience_reached": 1300
  },
  "engagement": {
    "clicks": 1200,
    "click_through_rate": 18.4,
    "engagement_rate": 42.0,
    "open_rate": 61.2,
    "conversion_rate": 9.5
  },
  "charts": {
    "overview": [
      {
        "id": "upcoming_trend",
        "granularity": "day",
        "labels": ["2026-12-01", "2026-12-02"],
        "series": [
          { "key": "current", "data": [12, 9] },
          { "key": "previous", "data": [8, 7] }
        ]
      }
    ],
    "engagement": [
      {
        "id": "clicks",
        "granularity": "day",
        "labels": ["2026-12-01", "2026-12-02"],
        "series": [{ "key": "clicks", "data": [80, 110] }]
      }
    ]
  }
}
```

### 13. Get automation audience

`GET /api/automations/birthday/audience?range=30d&page=1&per_page=8&search=Ama&gender=Female`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `kind` | path | `birthday` | `birthday`, `welcome`, `anniversary`, `holidays` |
| `range` | query | `30d` | `7d`, `30d`, `90d`, `ytd` |
| `page` | query | `1` | |
| `per_page` | query | `8` | up to 100 |
| `search` | query | `Ama` | name, phone, or email |
| `gender` | query | `Female` | `Female`, `Male` |

The counts at the top cover everyone who matches, not only the people on this page. The page applies to the list of people.

**Response sample**

```json
{
  "stats": { "total": 24, "male": 11, "female": 13, "collections": 3 },
  "rows": [
    {
      "contact_id": "91",
      "full_name": "Ama Mensah",
      "gender": "Female",
      "date_of_birth": "1992-04-11",
      "phone_number": "233241234567",
      "email": "ama@email.com",
      "category_name": "Retail",
      "collection_name": "Birthday Club"
    }
  ]
}
```

## Customer management — Reports

Reports are a feature of customer management, alongside automations. They are ways to look at customers. A saved report is a list of people in a chosen group, which can be opened or downloaded later. The analytics show current numbers, such as how many customers there are and how they are spread.

Saved report types:

- **New customers.** People who recently became customers.
- **Active segment.** Customers the business can still message.
- **Churn risk.** Customers who have gone quiet, or who look likely to leave.
- **Loyalty tier.** Customers marked as loyal or high value.
- **Campaign responders.** Customers who clicked or replied to a message.
- **High value.** Customers marked as high value.

The analytics cover how many customers there are, who they are, which groups they belong to, whether they can be reached, how complete their details are, where they are spread, who is staying or leaving, and how the automatic messages performed.

### 14. Get report summary

`GET /api/reports/summary?date_range=30d`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `date_range` | query | `30d` | `all`, `7d`, `30d`, `90d`, `year` |

Active reports are the ones that have finished and can be opened. Records covered is how many customers those finished reports include, added together, for the period chosen.

**Response sample**

```json
{
  "total_reports": 8,
  "active_reports": 6,
  "generated_this_month": 24,
  "records_covered": 52000
}
```

### 15. List reports

`GET /api/reports?search=New&type=new_customers&date_range=30d&page=1&per_page=20`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `search` | query | `New` | matches the report name, such as New Customers |
| `type` | query | `new_customers` | `new_customers`, `active_segment`, `churn_risk`, `loyalty_tier`, `campaign_responders`, `high_value` |
| `date_range` | query | `30d` | `all`, `7d`, `30d`, `90d`, `year` |
| `page` | query | `1` | |
| `per_page` | query | `20` | up to 100 |

A report is either still being prepared or ready to open. While it is being prepared, the customer count is 0.

**Response sample**

```json
[
  {
    "id": "rpt_1",
    "type": "new_customers",
    "type_label": "New Customers",
    "audience_count": 15000,
    "status": "ready",
    "created_at": "2026-06-12T07:00:00Z"
  }
]
```

### 16. Generate a report

`POST /api/reports`

**Payload (JSON)**

```json
{
  "type": "churn_risk",
  "category_id": "4",
  "collection_id": "12",
  "date_from": "2026-01-01",
  "date_to": "2026-06-12"
}
```

The report type is required. The other details are optional. Leave them empty when the business does not want to narrow the list.

| Type | Who is included |
|---|---|
| New customers | People marked as new, within the dates chosen |
| Active segment | People who have not opted out, and are not marked inactive |
| Churn risk | No click or reply in the last 90 days, or marked inactive |
| Loyalty tier | Marked as loyal or high value |
| Campaign responders | Clicked or replied at least once in the dates chosen |
| High value | Marked as high value |

The reply says the report has been accepted and is still being prepared, with a customer count of 0. When the list is ready, fill in how many customers it has and mark it ready. Keep the filters the business chose.

### 17. Get one report

`GET /api/reports/rpt_1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `rpt_1` |

**Response sample**

```json
{
  "id": "rpt_1",
  "type": "new_customers",
  "type_label": "New Customers",
  "audience_count": 15000,
  "status": "ready",
  "created_at": "2026-06-12T07:00:00Z",
  "filters": {
    "category_id": "4",
    "collection_id": null,
    "date_from": "2026-01-01",
    "date_to": "2026-06-12"
  }
}
```

### 18. List contacts in a report

`GET /api/reports/rpt_1/contacts?page=1&per_page=20&search=Ama&gender=Female&location=Accra`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `id` | path | `rpt_1` | |
| `page` | query | `1` | |
| `per_page` | query | `20` | up to 100 |
| `search` | query | `Ama` | name, phone, or email |
| `gender` | query | `Female` | `Female`, `Male` |
| `location` | query | `Accra` | town or city |

**Response sample**

```json
[
  {
    "id": "91",
    "full_name": "Ama Mensah",
    "gender": "Female",
    "phone_number": "233241234567",
    "email": "ama@email.com",
    "location": "Accra",
    "region": "Greater Accra",
    "customer_tag": "new_customer"
  }
]
```

### 19. Delete a report

`DELETE /api/reports/rpt_1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `rpt_1` |

The reply confirms which report was removed.

### 20. Export a report

`GET /api/reports/rpt_1/export`

| Param | In | Sample |
|---|---|---|
| `id` | path | `rpt_1` |

The reply is a spreadsheet of the same people as the contact list. If the report is still being prepared, refuse the download.

### Filters for the report charts

The next eight requests use this same address. Only the name of the chart changes. Leave out any filter the business did not set. If both a category and a group are sent, the group must sit inside that category.

`GET /api/reports/analytics?section=customer&category_id=4&collection_id=12&date_from=2026-01-01&date_to=2026-06-12&gender=Female&region=Greater%20Accra&location=Accra&age_range=25-34&customer_tag=new_customer`

| Param | Required | Sample | Allowed |
|---|---|---|---|
| `section` | yes | `customer` | the chart being asked for |
| `category_id` | no | `4` | |
| `collection_id` | no | `12` | a group inside the chosen category, when both are sent |
| `date_from` | no | `2026-01-01` | `YYYY-MM-DD` |
| `date_to` | no | `2026-06-12` | `YYYY-MM-DD` |
| `gender` | no | `Female` | `Female`, `Male` |
| `region` | no | `Greater Accra` | |
| `location` | no | `Accra` | |
| `age_range` | no | `25-34` | `18-24`, `25-34`, `35-44`, `45-54`, `55+` |
| `customer_tag` | no | `new_customer` | `new_customer`, `returning_customer`, `loyal_customer`, `high_value_customer`, `inactive_customer` |

### 21. Report analytics — customer

`GET /api/reports/analytics?section=customer&category_id=4&date_from=2026-01-01&date_to=2026-06-12`

Growth rate is a percentage.

**Response sample**

```json
{
  "section": "customer",
  "metrics": {
    "total_customers": 52000,
    "new_customers": 1400,
    "active_customers": 48000,
    "inactive_customers": 4000,
    "growth_rate": 15.2
  },
  "gender": [{ "label": "Female", "count": 30000 }],
  "age_groups": [{ "label": "25-34", "count": 18000 }],
  "trend": { "labels": ["2026-01", "2026-02"], "counts": [900, 1100] }
}
```

### 22. Report analytics — demographics

`GET /api/reports/analytics?section=demographics&category_id=4&date_from=2026-01-01&date_to=2026-06-12`

**Response sample**

```json
{
  "section": "demographics",
  "by_region": [{ "label": "Greater Accra", "count": 18000 }],
  "by_location": [{ "label": "Accra", "count": 12000 }],
  "by_gender": [{ "label": "Female", "count": 30000 }],
  "by_age_group": [{ "label": "25-34", "count": 18000 }]
}
```

### 23. Report analytics — category and segment

`GET /api/reports/analytics?section=category_segment&date_from=2026-01-01&date_to=2026-06-12`

**Response sample**

```json
{
  "section": "category_segment",
  "by_category": [{ "label": "Retail", "count": 20000 }],
  "by_collection": [{ "label": "Summer Promo List", "count": 12500 }],
  "by_segment": [{ "label": "loyal_customer", "count": 8000 }],
  "segment_growth": {
    "labels": ["2022", "2023", "2024", "2025", "2026"],
    "series": [
      { "key": "new_customer", "data": [100, 140, 180, 220, 260] },
      { "key": "returning_customer", "data": [80, 90, 110, 130, 150] },
      { "key": "loyal_customer", "data": [40, 55, 70, 90, 120] },
      { "key": "high_value_customer", "data": [10, 18, 25, 40, 55] },
      { "key": "inactive_customer", "data": [20, 22, 30, 28, 35] }
    ]
  }
}
```

### 24. Report analytics — contactability

`GET /api/reports/analytics?section=contactability&category_id=4&collection_id=12`

A customer can be reached when they have a usable phone number or email, and they have not asked not to be contacted. A phone number is usable when it has 8 to 15 digits. An email is usable when it has an @ and a dot after it.

**Response sample**

```json
{
  "section": "contactability",
  "total_contacts": 5725,
  "phone": { "valid": 4580, "invalid": 1145 },
  "email": { "valid": 4580, "invalid": 1145 },
  "campaign_ready": { "labels": ["2026-01", "2026-02"], "counts": [4000, 4300] }
}
```

### 25. Report analytics — data quality

`GET /api/reports/analytics?section=data_quality&date_from=2026-01-01&date_to=2026-06-12`

A profile is complete when it has a first name, a phone number or an email, a gender, and a region. Two profiles are duplicates when they share the same phone number or the same email, ignoring spaces and capital letters. The completion rate is a percentage.

**Response sample**

```json
{
  "section": "data_quality",
  "profiles": { "complete": 4200, "missing_fields": 1515 },
  "duplicates": { "unique": 3500, "duplicate": 725 },
  "phone": { "valid": 4580, "invalid": 1145 },
  "email": { "valid": 4200, "invalid": 1025 },
  "completion_rate": 73.5
}
```

### 26. Report analytics — distribution

`GET /api/reports/analytics?section=distribution&region=Greater%20Accra&age_range=25-34`

The new-customer trend is one number per month.

**Response sample**

```json
{
  "section": "distribution",
  "by_region": [{ "label": "Greater Accra", "count": 18000 }],
  "by_category": [{ "label": "Retail", "count": 20000 }],
  "by_gender": [{ "label": "Female", "count": 30000 }],
  "by_age_group": [{ "label": "25-34", "count": 18000 }],
  "new_customers_trend": { "labels": ["2026-01", "2026-02"], "counts": [900, 1100] }
}
```

### 27. Report analytics — churn and retention

`GET /api/reports/analytics?section=churn_retention&date_from=2026-01-01&date_to=2026-06-12`

Active customers have not opted out and are not marked inactive. At risk means they have not opened, clicked, or replied to a message in 60 days. Churned means they are marked inactive or they have opted out. The inactive count is the same as the churned count. The retention rate is the share of customers who are still active. The churn rate is the rest.

**Response sample**

```json
{
  "section": "churn_retention",
  "status": [
    { "label": "active", "count": 4500 },
    { "label": "at_risk", "count": 900 },
    { "label": "churned", "count": 600 }
  ],
  "retention_rate": 72.0,
  "churn_rate": 28.0,
  "inactive_customers": 2748
}
```

### 28. Report analytics — automations

`GET /api/reports/analytics?section=automations&date_from=2026-01-01&date_to=2026-06-12`

Rates are percentages. Include one row each for birthday, welcome, anniversary, and holidays.

**Response sample**

```json
{
  "section": "automations",
  "kinds": [
    {
      "kind": "birthday",
      "scheduled": 120,
      "sent": 980,
      "delivered": 940,
      "failed": 40,
      "open_rate": 61.2,
      "click_through_rate": 18.4,
      "conversion_rate": 9.5
    }
  ]
}
```

---

# Campaigns

Campaigns are separate from customer management. A campaign is a message the business writes and sends to a chosen group, either straight away or at a later date and time in Ghana. A test send goes only to a few test people and does not go out to everyone else. Prices are in Ghana Cedis. The app records those prices and does not take payment.

- **Promotions.** A special offer, with a headline, a message, a link or button, and an optional price, discount, voucher, and end date.
- **Advertisement.** A brand or product announcement, with a link or button.
- **Lead generation.** A message with a form for people to fill in. There is no payment link.
- **Customer engagement.** A message to stay in touch. A button and a price are optional.
- **Service alerts.** A notice about a service, with a phone number people can call. No price or voucher.
- **Events and activations.** An event with a place, a start and end, optional ticket prices, and a form to register. Signing up does not take payment.

A campaign can go out by text message, email, WhatsApp, or a phone notification. It can be a draft, scheduled for later, sending now, finished, or cancelled.

The goal of a campaign is one of: drive sales, promote a product, keep customers, announce an event, build awareness, or find new leads.

If the business does not pick a goal, use these: promotions promote a product, advertisements build awareness, lead generation finds leads, customer engagement and service alerts keep customers, and events announce the event.

The app does not take payment. A button can open a web page, call a phone number, or open WhatsApp. Prices are in Ghana Cedis.

The business either sends straight away or picks a later date and time in Ghana. Save that moment as well. For example, 20 December 2026 at 9:00 in Accra is `2026-12-20T09:00:00Z`. The chosen time must be in the future. Sending now means there is no date or time, and the message goes out as soon as they launch it.

### Details every campaign sends

**Payload (JSON)**

```json
{
  "name": "VIP Exclusive Offer",
  "category": "promotions",
  "objective": "Promote Product",
  "channel": "email",
  "headline": "VIP Members Only",
  "body": "Exclusive discounts this weekend.",
  "description": "Supporting copy under the headline.",
  "cta_label": "Claim Offer",
  "cta_type": "url",
  "cta_value": "https://shop.example.com/vip",
  "support_contact": "",
  "schedule_type": "scheduled",
  "schedule_date": "2026-12-20",
  "schedule_time": "09:00",
  "timezone": "Africa/Accra",
  "scheduled_at": "2026-12-20T09:00:00Z",
  "audience": {
    "source": "internal",
    "category_id": "4",
    "collection_id": "12",
    "external_list_id": null,
    "segment_filters": [
      { "type": "gender", "value": "Female" },
      { "type": "region", "value": "Greater Accra" },
      { "type": "location", "value": "Accra" },
      { "type": "age", "value": "25-34" }
    ],
    "reach_mode": "all",
    "preferred_reach": null
  },
  "banner": {
    "visual_type": "image",
    "file_name": "hero.jpg",
    "file_url": "https://cdn.example.com/hero.jpg",
    "mime_type": "image/jpeg"
  },
  "attachments": [
    {
      "visual_type": "image",
      "file_name": "offer.jpg",
      "file_url": "https://cdn.example.com/offer.jpg",
      "mime_type": "image/jpeg",
      "price": "100.00",
      "discounted_price": "80.00",
      "voucher_code": "VIP20",
      "promo_expiry_date": "2026-12-31"
    }
  ],
  "lead_form": null,
  "event": null
}
```

Promotions, advertisements, service alerts, and events need a button. That button is a web link, a phone number, or a WhatsApp number. A web link must be a real link. A phone or WhatsApp number is 8 to 15 digits and may start with +. Customer engagement can have a button label only. Lead generation has no button, because people fill in a form instead.

If the audience is the business's own customers, they must pick a category and a group inside it. If the audience is an uploaded list, they must say which list. They can message everyone who matches, or a smaller number they type in. That number cannot be higher than the number of valid people found when the list is checked. They can narrow the audience by gender, region, town, or age. The age groups are 18–24, 25–34, 35–44, 45–54, and 55 and over. A town belongs to a region.

**Promotions and advertisements.** The campaign needs a name, a goal, a channel, a headline, and a message. A discounted price cannot be higher than the original price.

**Customer engagement.** The same message details. A price is optional.

**Service alerts.** Needs a channel, a headline, and a message. The support contact is a phone number people can call. There is no price, voucher, or end date. If the name is left blank, use the headline. If the goal is left blank, treat it as keeping customers.

**Lead generation.** Needs a name, a goal, a channel, a headline, a message, and at least one question. A question where people pick from a list needs at least two choices. A terms question needs the terms written out.

**Payload (JSON) — the form**

```json
{
  "questions": [
    {
      "id": "q1",
      "type": "free_text",
      "question": "What is your full name?",
      "options": [],
      "placeholder": "Ama Mensah",
      "required": true
    },
    {
      "id": "q2",
      "type": "single_choice",
      "question": "What are you most interested in?",
      "options": ["Free Guide", "Live Demo", "Pricing Info"],
      "required": true
    },
    {
      "id": "q3",
      "type": "terms",
      "question": "Terms & Conditions",
      "required": true,
      "terms_text": "By submitting, you agree to be contacted.",
      "checkbox_label": "I agree to the Terms & Conditions"
    }
  ]
}
```

A question can ask people to pick more than one answer, pick one answer, type their own answer, or agree to terms.

**Events and activations.** Needs a channel and a message. The end must be after the start, and a place is required. If they say there is a website to RSVP, they must give a real link. If there is an entry fee, there must be at least one ticket with a name and a price in Ghana Cedis. Questions can also be a dropdown, yes or no, a short answer, an email, a phone number, a number, or a date. A choice question needs two options. Yes or no means the choices are Yes and No. A terms question needs the terms written out.

**Payload (JSON) — the event**

```json
{
  "start_date": "2026-12-20",
  "start_time": "18:00",
  "end_date": "2026-12-20",
  "end_time": "22:00",
  "venue": "Accra International Conference Centre",
  "has_rsvp_website": false,
  "rsvp_url": "",
  "has_entry_fee": true,
  "tickets": [
    { "id": "t1", "name": "Regular", "price": "99.00" },
    { "id": "t2", "name": "VIP", "price": "299.00" }
  ],
  "questions": [
    {
      "id": "eq1",
      "type": "short_text",
      "question": "Full name",
      "options": [],
      "placeholder": "Ama Mensah",
      "required": true
    }
  ]
}
```

### 29. List campaigns

`GET /api/campaigns?category=promotions&channel=email&status=scheduled&date_range=30d&search=VIP&page=1&per_page=20`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `category` | query | `promotions` | one of the six campaign types. Leave it out to include all six. |
| `channel` | query | `email` | `sms`, `email`, `whatsapp`, `push`. More than one can be chosen. |
| `status` | query | `scheduled` | `draft`, `scheduled`, `active`, `completed`, `cancelled`. More than one can be chosen. |
| `date_range` | query | `30d` | `all`, `7d`, `30d`, `year` |
| `search` | query | `VIP` | looks through the campaign name and the headline |
| `page` | query | `1` | |
| `per_page` | query | `20` | up to 100 |

Open rate and click rate are percentages, or empty if the campaign has not been sent yet. Audience reach is how many people will actually receive it.

**Response sample**

```json
[
  {
    "id": "cmp_1",
    "name": "VIP Exclusive Offer",
    "category": "promotions",
    "channel": "email",
    "status": "scheduled",
    "audience_reach": 9400,
    "open_rate": null,
    "click_rate": null,
    "created_at": "2026-06-08T00:00:00Z",
    "schedule_type": "scheduled",
    "schedule_date": "2026-12-20",
    "schedule_time": "09:00",
    "timezone": "Africa/Accra",
    "scheduled_at": "2026-12-20T09:00:00Z",
    "last_test_blast_at": "2026-12-18T14:30:00Z"
  }
]
```

### 30. Category counts

`GET /api/campaigns/category-counts`

**Response sample**

```json
{
  "promotions": 4,
  "advertisement": 2,
  "lead-generation": 1,
  "customer-engagement": 3,
  "service-alerts": 0,
  "events-activation": 2
}
```

### 31. Create a campaign

`POST /api/campaigns`

Send the shared details above. The reply is the new campaign, saved as a draft, with its id and the time it was created.

### 32. Get a campaign

`GET /api/campaigns/cmp_1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

The reply is the full campaign. A lead campaign includes the form. An event includes the event details. Also include the category name and the group name when the audience is the business's own customers, for example Retail and Summer Promo List. If no list was uploaded, that file name is empty.

### 33. Update a campaign

`PATCH /api/campaigns/cmp_1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

Send only the details that changed. This is allowed while the campaign is still a draft or is scheduled for later. If it is already sending or finished, refuse the change.

### 34. Delete a campaign

`DELETE /api/campaigns/cmp_1`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

Only a draft or a cancelled campaign can be deleted.

### 35. Upload campaign media

`POST /api/campaigns/cmp_1/media`

**Payload (form data)**

| Param | In | Sample | Allowed |
|---|---|---|---|
| `id` | path | `cmp_1` | |
| `slot` | form data | `attachment` | `banner`, `attachment` |
| `file` | form data | `offer.jpg` | image, GIF, or video |
| `visual_type` | form data | `image` | `image`, `video`, `gif` |
| `price` | form data | `100.00` | Ghana Cedis. Only on an extra file, not the main picture. |
| `discounted_price` | form data | `80.00` | Ghana Cedis. Only on an extra file, not the main picture. |
| `voucher_code` | form data | `VIP20` | only on an extra file, not the main picture |
| `promo_expiry_date` | form data | `2026-12-31` | only on an extra file, not the main picture |

The reply is the campaign.

### 36. Upload an external audience list

`POST /api/audiences/external-lists`

**Payload (form data)**

| Param | In | Sample | Allowed |
|---|---|---|---|
| `file` | form data | `leads.xlsx` | csv or xlsx |

The uploaded file is a spreadsheet. Each row needs a full name, or a first name and a last name, and a phone number or an email.

The list is ready to use, unless every row is unusable. Then it is invalid.

**Response sample**

```json
{
  "id": "list_9",
  "file_name": "leads.xlsx",
  "total_rows": 500,
  "valid_rows": 460,
  "invalid_rows": 40,
  "status": "ready"
}
```

### 37. Scan a campaign audience

`POST /api/campaigns/cmp_1/scan`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

Nothing else needs to be sent. Use the audience already saved on the campaign. If they chose everyone, the number who will be messaged is the estimated reach. If they chose a smaller number, use that number. A person can be left out because the phone number is not usable, the email is not usable, they appear more than once, they have opted out, or they have no contact detail. The quota numbers are how many messages the business has left on that channel. If there is no balance, return zeros.

**Response sample**

```json
{
  "customer_base": 12500,
  "estimated_reach": 1800,
  "valid_customers": 11000,
  "invalid_customers": 1500,
  "quota_total": 5000,
  "quota_used": 3200,
  "quota_left": 1800,
  "resolved_reach": 1800,
  "samples": {
    "valid": [{ "name": "Ama Mensah", "contact": "233241234567" }],
    "invalid": [{ "name": "Unknown", "contact": "invalid-number", "reason": "invalid_phone" }]
  }
}
```

### 38. Launch a campaign

`POST /api/campaigns/cmp_1/launch`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

Send now:

**Payload (JSON)**

```json
{ "schedule_type": "now" }
```

Schedule:

**Payload (JSON)**

```json
{
  "schedule_type": "scheduled",
  "schedule_date": "2026-12-20",
  "schedule_time": "09:00",
  "timezone": "Africa/Accra"
}
```

The audience must have been checked, and at least one person must be reachable. If required details for that campaign type are missing, or the chosen time is not in the future, reject the request. Sending now starts the campaign immediately. Scheduling holds it until the chosen time, then starts it, and marks it finished when the send is done. The reply is the campaign.

### 39. Change a schedule

`POST /api/campaigns/cmp_1/schedule`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

Move the date:

**Payload (JSON)**

```json
{
  "schedule_type": "scheduled",
  "schedule_date": "2026-12-21",
  "schedule_time": "10:00",
  "timezone": "Africa/Accra"
}
```

To send it straight away instead, send `{ "schedule_type": "now" }`.

This only works while the campaign is still scheduled. Otherwise refuse it. A new date and time must still be in the future. The reply is the campaign.

### 40. Cancel a campaign

`POST /api/campaigns/cmp_1/cancel`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

Nothing else needs to be sent. A campaign can be cancelled while it is scheduled or while it is sending. A cancelled schedule is not sent. A finished campaign cannot be cancelled.

### 41. Send a test blast

`POST /api/campaigns/cmp_1/test-blast`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

**Payload (JSON)**

```json
{ "recipients": ["233241234567", "233209998877"] }
```

Send it to between 1 and 5 people. Reject the request if the list is empty, has more than 5 people, repeats someone, or uses the wrong kind of contact for the channel. Text message, WhatsApp, and phone notifications use phone numbers. Email uses email addresses. A test is only allowed while the campaign is a draft or is scheduled. If it is already sending, finished, or cancelled, refuse it. A test does not launch the campaign, does not change when it will send, and does not count in the audience results. It only uses message credit for these test people. Each test is kept.

**Response sample**

```json
{
  "id": "test_14",
  "channel": "sms",
  "sent": 2,
  "failed": 0,
  "sent_at": "2026-12-18T14:30:00Z",
  "recipients": [
    { "contact": "233241234567", "status": "sent" },
    { "contact": "233209998877", "status": "sent" }
  ]
}
```

Each person was either sent the test or it failed. If it failed, say why.

### 42. List test blasts

`GET /api/campaigns/cmp_1/test-blasts?page=1&per_page=20`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |
| `page` | query | `1` |
| `per_page` | query | `20` |

Show the newest test first. Each item looks like the reply from sending a test. The campaign remembers when the latest test was sent, or nothing if none has been sent. Test sends are not included in the summary, the charts, or the money totals.

### 43. Campaign summary

`GET /api/campaigns/summary?category=promotions&date_range=30d`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `category` | query | `promotions` | one of the six campaign types. Leave it out to include all of them. |
| `date_range` | query | `30d` | `7d`, `30d`, `90d`, `year` |

The money total is the Ghana Cedis amounts on results marked as paid, for the same campaign type and the same period.

**Response sample**

```json
{
  "total": 12,
  "active": 3,
  "scheduled": 2,
  "draft": 4,
  "completed": 3,
  "audience_reach": 42000,
  "delivered": 38000,
  "failed": 900,
  "open_rate": 64.0,
  "click_rate": 22.5,
  "conversion_rate": 8.1,
  "revenue_ghs": "12450.00"
}
```

### 44. Campaign analytics

`GET /api/campaigns/cmp_1/analytics`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

How many messages were sent, reached people, are still waiting, were delivered, or failed are plain counts. Open rate, click rate, engagement rate, and conversion rate are percentages. Clicks and conversions are counts. For a lead campaign, a conversion is someone submitting the form. For an event, it is someone registering. For the others, it is a result that was written down, or a unique click on the button when nothing was written down.

**Response sample**

```json
{
  "delivery": {
    "launched": 12500,
    "reached": 1500,
    "pending": 500,
    "delivered": 14000,
    "failed": 1000
  },
  "engagement": {
    "clicks": 9000,
    "click_through_rate": 50.0,
    "engagement_rate": 90.0,
    "open_rate": 68.0,
    "conversions": 1100,
    "conversion_rate": 9.0
  },
  "category_metrics": {
    "voucher_redemptions": 40,
    "revenue_ghs": "12450.00"
  }
}
```

Extra numbers for each campaign type:

| Category | Fields |
|---|---|
| `promotions` | `voucher_redemptions`, `revenue_ghs` |
| `advertisement` | `unique_cta_clicks`, `reach` |
| `lead-generation` | `submissions`, `qualified`, `submission_rate` |
| `customer-engagement` | `replies`, `opt_outs` |
| `service-alerts` | `delivered`, `failed`, `support_calls` |
| `events-activation` | `registrations`, `checked_in`, `ticket_revenue_ghs`, `capacity`, `fill_rate` |

A lead counts as qualified when every required question was answered. Opt-outs are people who replied STOP, or who asked not to be contacted because of this send. Support calls are results someone wrote down against the alert. Capacity is the total number of tickets, or empty if there is no limit. Fill rate is the percentage of that capacity that registered. For an event, an example is 320 registrations, 280 people checked in, GH₵31,800 in ticket value, room for 400, and a fill rate of 80%.

### 45. List campaign results

`GET /api/campaigns/cmp_1/results?status=paid&date_range=30d&search=Ama&page=1&per_page=5`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `id` | path | `cmp_1` | |
| `status` | query | `paid` | `pending`, `paid`, `failed`. A lead form uses `submitted`. An event uses `registered`, `checked_in`, or `cancelled`. More than one can be chosen. |
| `date_range` | query | `30d` | `all`, `7d`, `30d`, `90d` |
| `search` | query | `Ama` | name, phone, or email |
| `page` | query | `1` | |
| `per_page` | query | `5` | up to 100 |

The amount is in Ghana Cedis. These rows are outcomes someone recorded. They are not payments taken by the app.

**Response sample**

```json
[
  {
    "id": "res_1",
    "customer_name": "Ama Mensah",
    "phone_number": "233241112233",
    "email": "ama@email.com",
    "title": "VIP Exclusive Offer",
    "quantity": 2,
    "amount": "299.00",
    "status": "paid",
    "occurred_at": "2026-08-12T07:00:00Z"
  }
]
```

A lead row also includes the answers the person gave, and the status is submitted.

An event row also includes the ticket name, the amount as the ticket price times how many tickets, the answers, and a status of registered, checked in, or cancelled.

### 46. Record a campaign result

`POST /api/campaigns/cmp_1/results`

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

**Payload (JSON)**

```json
{
  "customer_name": "Ama Mensah",
  "phone_number": "233241112233",
  "email": "ama@email.com",
  "title": "VIP Exclusive Offer",
  "quantity": 2,
  "amount": "299.00",
  "status": "paid"
}
```

The customer's name and the status are required. If a currency is sent and it is not Ghana Cedis, reject the request. The reply is the saved result.

### 47. Submit a lead form

`POST /api/public/campaigns/cmp_1/lead-submissions`

Anyone can submit this. They do not need to be logged in.

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

**Payload (JSON)**

```json
{
  "answers": [
    { "question_id": "q1", "value": "Ama Mensah" },
    { "question_id": "q3", "value": true }
  ]
}
```

Agreeing to the terms must be a yes. Check that the required questions were answered. The reply is the lead, marked as submitted.

### 48. Register for an event

`POST /api/public/campaigns/cmp_1/registrations`

Anyone can submit this. They do not need to be logged in.

| Param | In | Sample |
|---|---|---|
| `id` | path | `cmp_1` |

**Payload (JSON)**

```json
{ "ticket_id": "t1", "quantity": 1, "answers": [] }
```

Work out the amount from the ticket price times how many tickets. The reply is the registration, marked as registered.

### 49. List campaign templates

`GET /api/campaign-templates?category=promotions&search=Perfect`

| Param | In | Sample | Allowed |
|---|---|---|---|
| `category` | query | `promotions` | one of the six campaign types |
| `search` | query | `Perfect` | looks through the template name |

**Response sample**

```json
[
  {
    "id": "perfect-day-sale",
    "name": "The Perfect Day Sale",
    "category": "promotions",
    "headline": "The Perfect Day Sale",
    "body": "Exclusive discounts on your favourite products.",
    "description": "Limited time only.",
    "cta_label": "Shop Now",
    "cta_type": "url",
    "cta_value": "https://shop.example.com/perfect-day-sale",
    "channel": "email",
    "thumbnail_url": "https://cdn.example.com/templates/perfect-day.png",
    "price": "100.00",
    "discounted_price": "60.00"
  }
]
```

A lead template also includes the form. An event template also includes the registration questions.

### 50. Create a campaign from a template

`POST /api/campaigns/from-template`

**Payload (JSON)**

```json
{ "template_id": "perfect-day-sale", "category": "promotions" }
```

The reply is a new draft campaign copied from that template.

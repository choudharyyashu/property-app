# WhatsLandlord — dbdiagram.io (DBML) Schema

Copy the DBML code below and paste it directly into [https://dbdiagram.io/d](https://dbdiagram.io/d).

```dbml
Table companies {
  id varchar(36) [pk]
  name varchar(150)
  plan varchar(50)
  status varchar(30)
  created_at datetime
  updated_at datetime
}

Table company_settings {
  id varchar(36) [pk]
  company_id varchar(36) [unique, ref: - companies.id]
  late_fee_type varchar(20)
  late_fee_amount decimal(10,2)
  grace_period_days int
  mgmt_fee_pct decimal(5,2)
  created_at datetime
  updated_at datetime
}

Table users {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  email varchar(255) [unique]
  password_hash varchar(255)
  full_name varchar(150)
  phone varchar(50)
  avatar text
  role varchar(30)
  is_verified boolean
  two_factor_active boolean
  last_active_at datetime
  created_at datetime
  updated_at datetime
}

Table properties {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  owner_id varchar(36) [ref: > users.id]
  manager_id varchar(36) [ref: > users.id]
  name varchar(150)
  address varchar(255)
  city varchar(100)
  state varchar(50)
  zip varchar(20)
  type varchar(30)
  total_units int
  occupied_units int
  monthly_revenue decimal(12,2)
  image text
  status varchar(30)
  rating decimal(3,2)
  year_built int
  manager varchar(150)
  amenities json
  description text
  created_at datetime
  updated_at datetime
}

Table property_units {
  id varchar(36) [pk]
  property_id varchar(36) [ref: > properties.id]
  unit_number varchar(50)
  floor varchar(20)
  beds int
  baths decimal(3,1)
  sqft int
  rent_amount decimal(10,2)
  status varchar(30)
  created_at datetime
  updated_at datetime
}

Table tenants {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  user_id varchar(36) [unique, ref: - users.id]
  name varchar(150)
  email varchar(255)
  phone varchar(50)
  status varchar(50)
  verified boolean
  balance decimal(10,2)
  created_at datetime
  updated_at datetime
}

Table leases {
  id varchar(36) [pk]
  unit_id varchar(36) [ref: > property_units.id]
  tenant_id varchar(36) [ref: > tenants.id]
  start_date date
  end_date date
  monthly_rent decimal(10,2)
  security_deposit decimal(10,2)
  status varchar(30)
  created_at datetime
  updated_at datetime
}

Table rent_invoices {
  id varchar(36) [pk]
  lease_id varchar(36) [ref: > leases.id]
  invoice_no varchar(50) [unique]
  amount decimal(10,2)
  due_date date
  status varchar(20)
  created_at datetime
  updated_at datetime
}

Table rent_payments {
  id varchar(36) [pk]
  tenant_id varchar(36) [ref: > tenants.id]
  invoice_id varchar(36) [ref: > rent_invoices.id]
  amount decimal(10,2)
  paid_date datetime
  status varchar(20)
  method varchar(30)
  reference_no varchar(100)
  created_at datetime
  updated_at datetime
}

Table maintenance_requests {
  id varchar(36) [pk]
  property_id varchar(36) [ref: > properties.id]
  tenant_id varchar(36) [ref: > tenants.id]
  title varchar(200)
  category varchar(30)
  priority varchar(20)
  status varchar(20)
  estimated_cost decimal(10,2)
  description text
  created_at datetime
  updated_at datetime
}

Table work_orders {
  id varchar(36) [pk]
  request_id varchar(36) [ref: > maintenance_requests.id]
  assigned_user_id varchar(36) [ref: > users.id]
  instructions text
  scheduled_date datetime
  completed_date datetime
  actual_cost decimal(10,2)
  status varchar(20)
  created_at datetime
  updated_at datetime
}

Table stored_documents {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  property_id varchar(36) [ref: > properties.id]
  tenant_id varchar(36) [ref: > tenants.id]
  lease_id varchar(36) [ref: > leases.id]
  uploaded_by_user_id varchar(36) [ref: > users.id]
  name varchar(255)
  category varchar(100)
  property_name varchar(150)
  file_url text
  storage_key varchar(255)
  mime_type varchar(120)
  file_size varchar(50)
  created_at datetime
  updated_at datetime
}

Table notifications {
  id varchar(36) [pk]
  user_id varchar(36)
  title varchar(200)
  message text
  type varchar(50)
  read boolean
  action_route varchar(255)
  created_at datetime
}

Table visitor_passes {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  tenant_id varchar(36) [ref: > tenants.id]
  visitor_name varchar(150)
  visitor_phone varchar(50)
  purpose varchar(200)
  visit_date datetime
  pass_code varchar(32)
  status varchar(30)
  created_at datetime
  updated_at datetime
}

Table package_deliveries {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  tenant_id varchar(36) [ref: > tenants.id]
  carrier varchar(100)
  tracking_no varchar(120)
  description varchar(255)
  locker_code varchar(32)
  status varchar(30)
  received_at datetime
  collected_at datetime
  created_at datetime
  updated_at datetime
}

Table leads {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  property_id varchar(36) [ref: > properties.id]
  name varchar(150)
  email varchar(255)
  phone varchar(50)
  source varchar(80)
  stage varchar(50)
  status varchar(40)
  budget decimal(10,2)
  desired_move_in date
  follow_up_date datetime
  notes text
  created_at datetime
  updated_at datetime
}

Table lease_applications {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  property_id varchar(36) [ref: > properties.id]
  unit_id varchar(36)
  applicant_name varchar(150)
  applicant_email varchar(255)
  applicant_phone varchar(50)
  monthly_income decimal(10,2)
  employer_name varchar(150)
  desired_start_date date
  proposed_rent decimal(10,2)
  status varchar(40)
  review_notes text
  reviewed_at datetime
  created_at datetime
  updated_at datetime
}

Table tenant_screenings {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  application_id varchar(36) [ref: > lease_applications.id]
  tenant_id varchar(36) [ref: > tenants.id]
  applicant_name varchar(150)
  credit_score int
  background_status varchar(40)
  eviction_history boolean
  income_verified boolean
  status varchar(40)
  summary text
  completed_at datetime
  created_at datetime
  updated_at datetime
}

Table expenses {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  property_id varchar(36) [ref: > properties.id]
  unit_id varchar(36)
  work_order_id varchar(36)
  category varchar(80)
  vendor_name varchar(150)
  description varchar(255)
  amount decimal(12,2)
  paid_amount decimal(12,2)
  expense_date date
  due_date date
  payment_status varchar(30)
  payment_method varchar(50)
  is_recurring boolean
  created_at datetime
  updated_at datetime
}

Table property_inspections {
  id varchar(36) [pk]
  company_id varchar(36) [ref: > companies.id]
  property_id varchar(36) [ref: > properties.id]
  unit_id varchar(36)
  inspector_id varchar(36)
  scheduled_date datetime
  status varchar(30)
  notes text
  findings text
  created_at datetime
  updated_at datetime
}
```

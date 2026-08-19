export interface IWooOrder {
  id: number;
  parent_id: number;
  number: string;
  order_key: string;
  created_via: string;
  version: string;
  status: "processing" | "completed";
  currency: "DKK";
  date_created: string;
  date_created_gmt: string;
  date_modified: string;
  date_modified_gmt: string;
  discount_total: string;
  discount_tax: string;
  shipping_total: string;
  shipping_tax: string;
  cart_tax: string;
  total: string;
  total_tax: string;
  prices_include_tax: boolean;
  customer_id: number;
  customer_ip_address: string;
  customer_user_agent: string;
  customer_note: string;
  billing: IWooBillingData;
  shipping?: IWooAddress;
  payment_method: "stripe";
  payment_method_title: string;
  transaction_id: string;
  date_paid: string;
  date_paid_gmt: string;
  date_completed: string;
  date_completed_gmt: string;
  cart_hash: string;
  meta_data: IWooMetaData[];
  line_items: IWooLineItem[];
  tax_lines: [];
  shipping_lines: [];
  fee_lines: [];
  coupon_lines: [];
  refunds: [];
  currency_symbol: string;
  _links: {
    self: [
      {
        href: string;
      }
    ];
    collection: [
      {
        href: string;
      }
    ];
  };
}

export interface IWooAddress {
    first_name: string;
    last_name: string;
    company: string;
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
}

export interface IWooBillingData extends IWooAddress {
    email: string;
    phone: string;
}

export interface IWooLineItem {
    id: number;
    name: string;
    product_id: number;
    variation_id: number;
    quantity: number;
    tax_class: string;
    subtotal: string;
    subtotal_tax: string;
    total: string;
    total_tax: string;
    taxes: [];
    meta_data: [];
    sku: string;
    price: number;
    parent_name: null;
}

export interface IWooMetaData {
    id: number;
    key: string;
    value: string
}
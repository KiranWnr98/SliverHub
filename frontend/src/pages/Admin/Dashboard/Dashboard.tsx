
import { useEffect, useMemo, useState } from 'react';

import {
  ArrowUpRight,
  CheckCircle2,
  X,
} from 'lucide-react';

import { Link } from 'react-router-dom';

import {
  getLatestMockOrders,
  getMockOrderTotal,
  getStoredMockOrders,
  getTopBestSellingProducts,
  MOCK_ORDERS_STORAGE_KEY,
} from '../../../data/mockPortal';
import type { MockOrder } from '../../../data/mockPortal';
import AdminProductThumbnail from '../../../components/AdminProductThumbnail/AdminProductThumbnail';
import { useProductCatalog } from '../../../hooks/useProducts';

import '../../../layouts/portal.css';
import './Dashboard.css';

// =========================================
// DASHBOARD METRICS
// =========================================

const metrics = [
  {
    label: 'Total products',
    value: '128',
    change: '+8 this month',
    tone: 'silver',
  },
  {
    label: 'Total orders',
    value: '1,284',
    change: 'Demo order records',
    tone: 'blue',
  },
  {
    label: 'Total customers',
    value: '946',
    change: '+6.4% this month',
    tone: 'gold',
  },
  {
    label: 'Revenue',
    value: '₹8,42,650',
    change: 'Paid demo orders only',
    tone: 'green',
  },
];

// =========================================
// CURRENCY FORMAT
// =========================================

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const orderDate = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

// =========================================
// PRODUCT IMAGES
// =========================================



// =========================================
// ADMIN LOGIN SUCCESS STORAGE KEY
// =========================================

const ADMIN_LOGIN_SUCCESS_KEY =
  'silverhub-admin-login-success';

// =========================================
// DYNAMIC TIME GREETING
// =========================================

const getTimeGreeting = (): string => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return 'Good Morning';
  }

  if (hour >= 12 && hour < 17) {
    return 'Good Afternoon';
  }

  if (hour >= 17 && hour < 21) {
    return 'Good Evening';
  }

  return 'Good Night';
};

// =========================================
// ADMIN DASHBOARD
// =========================================

export default function AdminDashboard() {
  const [orders, setOrders] = useState<MockOrder[]>(getStoredMockOrders);
  const { products } = useProductCatalog();
  const latestOrders = useMemo(() => getLatestMockOrders(orders, 4), [orders]);
  const paidRevenue = useMemo(
    () =>
      orders.reduce((total, order) => {
        const isPaidOrder =
          order.paymentStatus === 'Paid' &&
          order.status !== 'Cancelled' &&
          order.status !== 'Returned';
        return isPaidOrder ? total + getMockOrderTotal(order) : total;
      }, 0),
    [orders],
  );
  const bestSellingProducts = useMemo(
    () => getTopBestSellingProducts(products),
    [products],
  );

  useEffect(() => {
    const refreshOrders = (event: StorageEvent) => {
      if (event.key === MOCK_ORDERS_STORAGE_KEY || event.key === null) {
        setOrders(getStoredMockOrders());
      }
    };

    window.addEventListener('storage', refreshOrders);
    return () => window.removeEventListener('storage', refreshOrders);
  }, []);

  // DYNAMIC GREETING

  const [greeting, setGreeting] = useState(getTimeGreeting);

  // LOGIN SUCCESS NOTIFICATION

  const [showLoginSuccess, setShowLoginSuccess] =
    useState(
      () =>
        sessionStorage.getItem(
          ADMIN_LOGIN_SUCCESS_KEY
        ) === 'true'
    );

  const [isToastClosing, setIsToastClosing] =
    useState(false);

  // =========================================
  // AUTOMATIC GREETING UPDATE
  // =========================================

  useEffect(() => {
    const greetingTimer = window.setInterval(() => {
      setGreeting(getTimeGreeting());
    }, 60 * 1000);

    return () => {
      window.clearInterval(greetingTimer);
    };
  }, []);

  // =========================================
  // LOGIN SUCCESS NOTIFICATION TIMER
  // =========================================

  useEffect(() => {

    if (!showLoginSuccess) return;

    sessionStorage.removeItem(
      ADMIN_LOGIN_SUCCESS_KEY
    );

    const slideTimer = window.setTimeout(() => {
      setIsToastClosing(true);
    }, 2500);

    const removeTimer = window.setTimeout(() => {
      setShowLoginSuccess(false);
      setIsToastClosing(false);
    }, 3000);

    return () => {
      window.clearTimeout(slideTimer);
      window.clearTimeout(removeTimer);
    };

  }, [showLoginSuccess]);

  // =========================================
  // MANUAL NOTIFICATION CLOSE
  // =========================================

  useEffect(() => {

    if (!isToastClosing) return;

    const closeTimer = window.setTimeout(() => {
      setShowLoginSuccess(false);
      setIsToastClosing(false);
    }, 400);

    return () => {
      window.clearTimeout(closeTimer);
    };

  }, [isToastClosing]);

  // =========================================
  // DASHBOARD UI
  // =========================================

  return (
    <div className="dashboard-page">

      {/* ADMIN LOGIN SUCCESS NOTIFICATION */}

      {showLoginSuccess && (

        <div
          className={`admin-login-success ${
            isToastClosing
              ? 'admin-toast-slide-out'
              : ''
          }`}
          role="status"
          aria-live="polite"
        >

          <div className="admin-success-icon">
            <CheckCircle2
              size={25}
              strokeWidth={1.8}
            />
          </div>

          <div className="admin-success-content">

            <strong>
              Admin Login Successful!
            </strong>

            <span>
              Welcome back to SilverHub Admin Dashboard.
            </span>

          </div>

          <button
            type="button"
            className="admin-success-close"
            onClick={() => setIsToastClosing(true)}
            aria-label="Close notification"
          >
            <X size={18} />
          </button>

        </div>

      )}

      {/* DASHBOARD HERO */}

      <section className="dashboard-hero">

        <div className="dashboard-hero-content">

          <span className="dashboard-hero-eyebrow">
            SILVERHUB ADMIN
          </span>

          <h1>
            {greeting}, Admin
          </h1>


        </div>

      </section>

      {/* DASHBOARD METRIC CARDS */}

      <section
        className="metrics-grid"
        aria-label="Store summary"
      >

        {metrics.map(
          ({
            label,
            value,
            change,
            tone,
          }) => (

            <article
              className={`metric-card premium-metric ${tone}`}
              key={label}
            >

              <p>{label}</p>

              <strong>
                {label === 'Total orders'
                  ? orders.length.toLocaleString()
                  : label === 'Revenue'
                    ? currency.format(paidRevenue)
                    : value}
              </strong>

              <span className="metric-change">

                <ArrowUpRight size={15} />

                {change}

              </span>

            </article>
          )
        )}

      </section>

      {/* DASHBOARD PANELS */}

      <div className="dashboard-panels">

        {/* RECENT ORDERS */}

        <section className="dashboard-panel orders-panel">

          <div className="panel-heading">

            <div>

              <h2>
                Recent orders
              </h2>

              <p>
                Your latest customer purchases.
              </p>

            </div>

            <Link to="/admin/orders">

              All orders

              <ArrowUpRight size={16} />

            </Link>

          </div>

          <div className="table-scroll">

            <table>

              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {latestOrders.map((order) => (

                  <tr key={order.id}>

                    <td className="order-id">
                      {order.id}
                    </td>

                    <td>
                      {order.customer}
                    </td>

                    <td>
                      {orderDate.format(new Date(order.date))}
                    </td>

                    <td>
                      {currency.format(getMockOrderTotal(order))}
                    </td>

                    <td>

                      <span
                        className={`status-pill status-${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>

                    </td>

                  </tr>

                ))}
                {latestOrders.length === 0 && (
                  <tr>
                    <td colSpan={5}>No demo orders are available.</td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* BEST SELLING PRODUCTS */}

        <section className="dashboard-panel bestsellers-panel">

          <div className="panel-heading">

            <div>
              <h2>Best-selling pieces</h2>
              <p>DEMO DATA · Illustrative pieces sold, not actual sales records.</p>
            </div>

            <Link
              to="/admin/products#best-selling-products"
              aria-label="View all products"
              title="View all products"
            >
              <ArrowUpRight size={19} />
            </Link>

          </div>

          <div className="bestsellers-list">

            {bestSellingProducts.length > 0 ? (
              bestSellingProducts.map(({ product, sku, sold }, index) => (

                <div
                  className="bestseller-row premium-bestseller"
                  key={product.id}
                >

                  <span className="bestseller-index">
                    0{index + 1}
                  </span>

                  <div className="bestseller-image">
                    <AdminProductThumbnail product={product} />
                  </div>
                  <span className="bestseller-details">

                    <strong>
                      {product.name}
                    </strong>

                    <small>
                      {product.category}
                    </small>
                    <small>
                      SKU {sku}
                    </small>

                  </span>

                  <span className="bestseller-sold">

                    {sold.toLocaleString()}

                    <small>
                      demo pieces sold
                    </small>

                  </span>

                </div>
              ))
            ) : (
              <p className="bestseller-empty">
                No eligible catalogue products with demo sales data are available.
              </p>
            )}

          </div>

        </section>

      </div>

    </div>
  );
}

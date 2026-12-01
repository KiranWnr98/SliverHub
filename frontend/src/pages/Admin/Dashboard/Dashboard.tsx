
import { useEffect, useState } from 'react';

import {
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  X,
} from 'lucide-react';

import { Link } from 'react-router-dom';

import {
  mockBestSellers,
  mockOrders,
} from '../../../data/mockPortal';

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
    change: '+12.8% this month',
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
    change: '+9.2% this month',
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

// =========================================
// PRODUCT IMAGES
// =========================================

const productImages = [
  '/images/royal-silver-necklace.png',
  '/images/traditional-jhumkas.png',
  '/images/elegant-silver-ring.png',
];

// =========================================
// ADMIN LOGIN SUCCESS STORAGE KEY
// =========================================

const ADMIN_LOGIN_SUCCESS_KEY =
  'silverhub-admin-login-success';

// =========================================
// ADMIN DASHBOARD
// =========================================

export default function AdminDashboard() {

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
            Good morning, Admin
          </h1>

          <p>
            Here’s what’s happening at SilverHub today.
          </p>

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

              <strong>{value}</strong>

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

                {mockOrders.map((order) => (

                  <tr key={order.id}>

                    <td className="order-id">
                      {order.id}
                    </td>

                    <td>
                      {order.customer}
                    </td>

                    <td>
                      {order.date}
                    </td>

                    <td>
                      {currency.format(order.amount)}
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

              </tbody>

            </table>

          </div>

        </section>

        {/* BEST SELLING PRODUCTS */}

        <section className="dashboard-panel bestsellers-panel">

          <div className="panel-heading">

            <div>

              <h2>
                Best-selling pieces
              </h2>

              <p>
                Popular across the collection.
              </p>

            </div>

            <ArrowDownRight size={19} />

          </div>

          <div className="bestsellers-list">

            {mockBestSellers.map(
              (product, index) => (

                <div
                  className="bestseller-row premium-bestseller"
                  key={product.name}
                >

                  <span className="bestseller-index">
                    0{index + 1}
                  </span>

                  <div className="bestseller-image">

                    <img
                      src={
                        productImages[
                          index % productImages.length
                        ]
                      }
                      alt={product.name}
                    />

                  </div>

                  <span className="bestseller-details">

                    <strong>
                      {product.name}
                    </strong>

                    <small>
                      {product.category}
                    </small>

                  </span>

                  <span className="bestseller-sold">

                    {product.sold}

                    <small>
                      sold
                    </small>

                  </span>

                </div>

              )
            )}

          </div>

        </section>

      </div>

      {/* DASHBOARD DISCLAIMER */}

      <p className="dashboard-disclaimer">

        Dashboard figures are illustrative mock data
        for this frontend prototype.

      </p>

    </div>
  );
}
